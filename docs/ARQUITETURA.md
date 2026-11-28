# Arquitetura — Vitrine Mobile

Sistema individual para catálogo, busca e administração de produtos. A versão é um protótipo local, não um sistema de vendas ou pagamentos.

## C4 — Nível 1: contexto

```mermaid
flowchart LR
  U[Visitante ou administrador] -->|consulta e gerencia| S[Vitrine Mobile]
```

## C4 — Nível 2: containers

```mermaid
flowchart TB
  A[Aplicativo React Native] -->|HTTP| N[Nginx]
  N -->|proxy| API[API Express]
  API --> DB[(SQLite)]
  API --> R[(Redis)]
  API --> F[Arquivos de imagens]
```

Aplicativo e Nginx são caminhos de acesso distintos; no desenvolvimento anterior o aplicativo usa a porta 3333 diretamente. Com Compose, atualizar API_BASE_URL para a porta 8080. O banco e imagens são volumes persistentes. O processo de assinatura de eventos é parte da API, não um serviço separado.

## ADRs

**001 — Monólito modular**. Mantemos uma API Express organizada em rotas, controladores, serviços e validações. Menor custo de desenvolvimento e operação; módulos não escalam de forma independente. Microserviços seriam complexidade desnecessária para um projeto individual pequeno.

**002 — SQLite**. Banco relacional local com Prisma, migrations e seed já implementados. É simples para avaliação e não requer servidor adicional. Não atende bem múltiplas instâncias simultâneas; produção com crescimento demandaria banco servidor e migração planejada.

**003 — Redis e Nginx**. Redis centraliza cache e eventos; Nginx encaminha HTTP para a API. Pub/Sub é volátil e não garante reentrega, portanto não é adequado para operações financeiras. O cache tem TTL de 60 s e invalidação nas mutações; sob concorrência e falha de Redis pode haver informação desatualizada, especialmente estoque. Não utilizar esta consulta como fonte única para reservar estoque.

## DDD

Domínio: catálogo de produtos. Subdomínios: catálogo (principal), identidade/autorização (apoio). Contextos delimitados: **Catálogo** gerencia produtos, imagens e pesquisas; **Identidade** mantém usuário, credenciais e papéis. Mapa: Identidade fornece a identidade do administrador para Catálogo via middleware JWT; ambos estão no mesmo monólito.

No contexto Catálogo: entidade e raiz do agregado `Produto` (id, nome, descrição, preço em centavos, estoque, categoria e imagem). `Preço` (valor em centavos) e `Categoria` são candidatos a objetos de valor, atualmente representados como campos primitivos validados, não classes implementadas. O serviço concentra operações e o Prisma acessa o banco. `Usuário` é entidade de Identidade. Essa modelagem é uma interpretação acadêmica do código existente.

## Cenários de qualidade e observabilidade

Metas propostas, não medidas: 95% das consultas de produto em até 500 ms no ambiente local; 99% de disponibilidade mensal se houver hospedagem monitorada. SLI: proporção de requisições bem-sucedidas e latência p95; SLOs: metas acima. Ainda não há coleta automatizada de métricas nem medições que comprovem essas metas.

Logs existentes: inicialização, falhas, cache hit/miss, publicação e recebimento. Em uma versão futura medir HTTP por rota/status, latência p95 e erros Redis, sem registrar senhas, tokens ou dados privados. No protótipo Redis tem timeout de conexão e o cache falha de forma aberta, permitindo acesso ao SQLite; não há circuit breaker nem retries implementados. Testar indisponibilidade de Redis antes de afirmar funcionamento nesse cenário.

## Entrega e runbook

O workflow contém instalação, geração Prisma, migration, typecheck, build e checagem de banco. Etapa de deploy está desabilitada: não há servidor configurado. Estratégia proposta: implantação simples após CI, com backup dos volumes SQLite/imagens e rollback para imagem anterior. Ao detectar falha: verificar `docker compose ps` e `docker compose logs api redis nginx`; conferir recursos, variáveis e integridade dos volumes; restaurar backup ou versão anterior após identificar o problema. Nunca apagar volumes como primeira medida.
