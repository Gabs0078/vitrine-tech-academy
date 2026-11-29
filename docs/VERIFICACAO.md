# Verificação da Vitrine Mobile

## Reproduzir

Execute os comandos na raiz do projeto, com Node.js 22 e Docker Compose.

```bash
docker compose up --build -d --wait
docker compose ps
docker compose exec -T api npm run db:check
node scripts/smoke-compose.mjs
```

O roteiro automatizado cria uma conta e um produto de verificação com nomes
únicos. A conta permanece no banco de demonstração. O roteiro exclui o produto
e verifica a remoção da imagem e da chave. As credenciais de demonstração
constam no README.

A opção `--resiliencia` também para e religa Redis e recria a API preservando os
volumes. Use-a no ambiente local reservado à demonstração.

```bash
node scripts/smoke-compose.mjs --resiliencia
docker compose logs --no-color api
```

Para inspecionar manualmente, escolha um id retornado por `GET /products`.
Após duas consultas a `GET /products/<id>`, o log da API exibe `miss` e `hit`
se a chave estava vazia. Consulte `TTL vitrine:produto:<id>` no
`redis-cli`. Use o token de login ADMIN para editar com `PUT /products/<id>`.
A chave deve desaparecer antes da leitura seguinte, e os logs de publicação
e consumo terão o mesmo id, ação e horário.

## Resultados observados

Validação de 28/11/2026 em Linux x86_64, com Docker Engine 29.9.1, Compose
5.6.0, Node.js 24 na API, Node.js 22 no aplicativo e Android 15 no emulador
Pixel 7.

| Fluxo | Resultado |
| --- | --- |
| Compose e SQLite | API, Redis e Nginx iniciados. Migrations aplicadas, seed inicial e leitura do catálogo pela porta 8080. |
| Auth e controle de acesso | Cadastro 201, e-mail repetido 409, login válido, senha incorreta 401, sessão JWT, escrita sem token 401 e perfil USER bloqueado com 403. |
| CRUD e imagens | Criação, pesquisa, detalhe, edição, upload PNG, download dos mesmos bytes e exclusão. Recriação da API preservou o produto e a imagem. |
| Redis | Miss → hit com TTL de 60 s, chave removida no PUT, nova leitura miss com estoque atualizado. Publicação e consumo do mesmo evento. |
| Falha de Redis | Edição e consulta com Redis parado. Conexão, cache e assinatura recuperados com Redis iniciado novamente. |
| Contrato e verificações | OpenAPI validado. Verificações do aplicativo com lint, TypeScript e Jest. Build nativo Android debug. |

A [saída do terminal](evidencias/compose.txt) registra o teste com volumes novos
e porta 18080, usada para isolar o teste da demonstração Android na porta 8080.
Os horários do Redis e do Nginx aparecem em UTC nos logs.

## Aplicativo no emulador

| Etapa | Captura |
| --- | --- |
| Catálogo com dados do SQLite | [Tela inicial](evidencias/01-catalogo.png) |
| Busca por Mouse | [Resultado filtrado](evidencias/02-busca.png) |
| Detalhe de Mouse Gamer | [Detalhe](evidencias/03-detalhes.png) |
| Login administrativo | [Conta ADMIN](evidencias/04-conta-admin.png) |
| Edição de estoque de Monitor 24 polegadas de 3 para 4 | [Lista administrativa após gravar](evidencias/05-edicao-admin.png) |

Os status HTTP das requisições Android aparecem no [log do proxy](evidencias/android-nginx.txt).
A API confirmou o estoque atualizado, que voltou ao valor de demonstração após
o teste. A reabertura do aplicativo também validou a sessão pelo endpoint
`/auth/me`. Criação, exclusão,
cadastro de conta e upload de imagem foram testados pelo cliente HTTP
automatizado. O seletor de imagens nativo, iOS, aparelho físico, implantação
pública e disponibilidade mensal seguem sem validação.

O `npm audit` do aplicativo terminou com 0 avisos na instalação limpa.
A auditoria da API ainda indica três entradas de severidade alta na cadeia de
dependências do Prisma CLI, ligadas ao mesmo aviso de `effect`. A correção
automática sugeriu voltar para Prisma 6, uma mudança incompatível com a
configuração do Prisma 7 adotada no projeto.
