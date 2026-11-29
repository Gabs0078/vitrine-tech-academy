# Arquitetura da Vitrine Mobile

## C4 · Contexto

```mermaid
flowchart LR
  visitante["Visitante e usuário · Pessoa"] -->|Pesquisa, consulta, cadastro e login| vitrine["Vitrine Mobile · Sistema"]
  admin["Administrador · Pessoa"] -->|Gerencia produtos e imagens| vitrine
```

A Vitrine oferece consulta pública e administração autenticada de produtos.
O escopo funciona localmente e termina no catálogo.

## C4 · Contêineres

```mermaid
flowchart LR
  pessoa["Visitante, usuário ou administrador"] --> app
  subgraph vitrine["Vitrine Mobile"]
    app["Aplicativo · React Native"] -->|"HTTP · JSON e multipart"| proxy["Proxy · Nginx"]
    proxy -->|"HTTP · rede do Compose"| api["API · Express e TypeScript"]
    api -->|"Prisma · leituras e gravações"| sqlite[("SQLite · volume db_data")]
    api -->|"Cache-aside e Pub/Sub"| redis[("Redis · cache em memória")]
    api -->|"Grava e serve imagens"| imagens[("Arquivos · volume images_data")]
  end
```

O Compose orquestra Nginx, API e Redis. O app é executado no emulador ou no
aparelho. O SQLite abre o arquivo no processo da API. A assinatura de eventos
usa uma conexão Redis dedicada dentro da API, enquanto outra conexão executa
leituras, invalidações e publicações. O proxy resolve o endereço da API via DNS
interno do Docker para acompanhar recriações do contêiner.

## Decisões de arquitetura

| ADR | Contexto e decisão | Consequências |
| --- | --- | --- |
| 001 · API monolítica modular · aceita | A escala acadêmica e a execução individual favorecem uma aplicação Express com módulos de Catálogo e Identidade. As rotas delegam a controladores e serviços, com DTOs validados em Zod. | Uma implantação e transações locais reduzem custo operacional. Os módulos compartilham o processo e a instância SQLite. |
| 002 · SQLite e Prisma · aceita | O catálogo e as contas precisam de relações, unicidade e armazenamento persistente. SQLite reaproveita as migrations da base e funciona em um volume local. | Um processo pode operar e demonstrar o sistema sem servidor de banco. Escritas disputam o mesmo arquivo. Para operar várias réplicas, reavaliar a adoção de um banco servidor. |
| 003 · Redis e Nginx no Compose · aceita | Redis acelera consultas individuais repetidas e demonstra eventos. Nginx centraliza o acesso do app e dos clientes HTTP. | Redis é descartável. Alterações invalidam a chave depois da gravação no SQLite e publicam identificador, ação e horário. A entrega do Pub/Sub é volátil e não tem reprocessamento. |

## DDD · mapa de contextos

```mermaid
flowchart LR
  identidade["Identidade · subdomínio de suporte<br/>Usuário, senha e papel"] -->|"Identidade e autorização ADMIN via JWT e middleware"| catalogo["Catálogo · subdomínio principal<br/>Produtos, busca e imagens"]
```

- **Catálogo.** `Produto` é a entidade e raiz do agregado. Preço em centavos,
  estoque, categoria e referência de imagem integram o estado do produto.
  Preço e categoria são objetos de valor conceituais, representados por
  primitivos validados em Zod. O identificador do autor referencia Identidade.
- **Identidade.** `Usuário` é a entidade que reúne e-mail único, hash de senha
  e papel. A API usa JWT no acesso autenticado e consulta o papel no banco.
- A API HTTP e os DTOs estão em [OpenAPI](openapi.json).

## Cenários de qualidade

| Estímulo e ambiente | Resposta esperada | Medida |
| --- | --- | --- |
| Consultas de um produto existente durante a demonstração local | Responder pelo SQLite na primeira consulta e por Redis durante o TTL. | p95 ≤ 500 ms via Nginx e TTL entre 1 e 60 segundos. |
| Redis interrompido durante uma leitura ou edição | Continuar a leitura e a edição pelo SQLite. Retomar cache e assinatura quando Redis voltar. | HTTP 200 na API durante a interrupção. Chave e assinante presentes após a recuperação. |
| Contêiner da API recriado com os volumes existentes | Reabrir o arquivo SQLite e voltar a servir a imagem do produto. | Produto e bytes da imagem preservados. |

**SLIs e SLOs propostos.** Latência p95 medida na borda para
`GET /products/{id}`. A meta local é ≤ 500 ms. Para implantação monitorada, a
meta de disponibilidade é 99% em 30 dias, medida como a fração de sondagens HTTP
de catálogo que retornam 200 dentro de 2 s. Uma execução local não demonstra
uma janela mensal.

## Resiliência e observabilidade

- Cache-aside no detalhe por id. A lista e a busca consultam SQLite. As mutações
  invalidam `vitrine:produto:<id>`. A API evita que uma leitura concorrente
  anterior à mutação repovoe a chave nessa mesma instância.
- A API pode iniciar enquanto Redis conecta. O cliente reconecta com
  backoff, conexão com timeout de 1,5 s e comandos de cache/publicação limitados
  a 500 ms. Operações usam SQLite quando Redis falha. Se uma invalidação falhar
  e Redis continuar com os dados em memória, uma entrada antiga pode durar até
  o TTL. Eventos publicados durante indisponibilidade podem ser perdidos.
- Verificar `docker compose logs api` para acertos, faltas e invalidação de
  cache, publicação, consumo e falhas. O plano para hospedagem é coletar
  latência, volume e erros por rota, taxa de cache hit, falhas do Redis e
  espaço livre do volume SQLite. Evitar senhas, tokens e dados privados nos logs.

## CI/CD e operação

A [pipeline](../.github/workflows/ci.yml) instala e verifica o código mobile,
constrói a imagem da API, aplica migrations, checa o SQLite e executa o smoke
test via Nginx. O job de deploy é um esqueleto desabilitado.

A estratégia prevista é implantação simples de uma instância. Antes de atualizar,
parar escritas e fazer backup dos volumes de SQLite e de imagens. Validar
`/health`, listagem e autenticação depois de subir a imagem nova. Se uma
migration mudar o formato do banco, manter o backup compatível com a imagem
anterior para permitir rollback.

**Runbook.** Em caso de falha, consultar `docker compose ps` e
`docker compose logs --tail=100 nginx api redis`. Se houver 502/504, verificar
prontidão da API, migrations e volumes. Se somente Redis falhar, verificar
`docker compose exec -T redis redis-cli ping`, recuperar o serviço e confirmar
a assinatura com `PUBSUB NUMSUB vitrine:produtos`. Se houver corrupção ou erro
após atualização, preservar os volumes para diagnóstico e restaurar backup
compatível antes de voltar à versão anterior.

Referências de implementação.
[Prisma ORM 7](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference) ·
[node-redis](https://redis.io/docs/latest/develop/clients/nodejs/produsage/) ·
[Resolução DNS de upstream no Nginx](https://nginx.org/en/docs/http/ngx_http_upstream_module.html)
