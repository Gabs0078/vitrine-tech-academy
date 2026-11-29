# Material de avaliação · Vitrine Mobile

**Gabriel de Godoy Nery Theodoro · Trabalho individual**

**Projeto Tech Academy** · prazo informado de 30/11/2026 às 23h59 (Brasília).

Código e ZIP na [versão de avaliação](https://github.com/Gabs0078/vitrine-tech-academy/releases/tag/v1.0.1).
O repositório está público durante o período de avaliação. O ZIP da versão
leva o código e as evidências para avaliação offline. A página de apresentação
está em https://gabs0078.github.io/vitrine-tech-academy/; a demonstração da
API e do aplicativo é local, usando Docker Compose e Android.

## Demonstração curta

1. Subir o Compose seguindo o [README](../README.md) e abrir /health e /products
   pelo Nginx na porta 8080.
2. Abrir o app no emulador, pesquisar Mouse, abrir o detalhe e entrar com a
   conta administrativa do README.
3. Rodar `node scripts/smoke-compose.mjs`. Mostrar o TTL e os registros
   miss → hit → invalidação → miss. Mostrar a linha publicada e a recebida
   com o mesmo id e ação.
4. Abrir a arquitetura, o backlog e as versões. Usar o roteiro de verificação
   para demonstrar as recuperações de Redis e da API quando houver tempo.

## Onde localizar os critérios da rubrica 08

| Disciplina · critério | Material |
| --- | --- |
| Arquitetura · C4, ADRs e cenários de qualidade | [Arquitetura](ARQUITETURA.md) |
| Arquitetura · DDD e mapa de contextos | [Domínios, contextos e agregado](ARQUITETURA.md#ddd--mapa-de-contextos) |
| Arquitetura · API e dados | [OpenAPI](openapi.json) e ADR 002 para SQLite |
| Arquitetura · SLI, SLO, resiliência e observabilidade | [Cenários e operação](ARQUITETURA.md#cenários-de-qualidade) |
| Arquitetura · CI/CD, deploy e runbook | [Pipeline](../.github/workflows/ci.yml) e [Runbook](ARQUITETURA.md#cicd-e-operação) |
| Back-end · cache, invalidação e mensageria Redis | [Evidência real](evidencias/compose.txt) e [smoke test](../scripts/smoke-compose.mjs) |
| Back-end · Docker Compose e proxy reverso | [Compose](../docker-compose.yml) e [configuração Nginx](../nginx.conf) |
| Back-end · módulos, DTOs, erros e logs | [API](../api/src) e [contrato OpenAPI](openapi.json) |
| Tech Forge · Cynefin e abordagem | [Justificativa e Kanban individual](GESTAO.md#cynefin-e-abordagem) |
| Tech Forge · histórias, critérios e versões | [Backlog priorizado e versões](GESTAO.md#backlog-priorizado) |
| Tech Forge · fluxo no Jira | Pendente de acesso ao workspace. O backlog local registra histórias, tarefas e bugs reais. |

[Resultados e limites dos testes](VERIFICACAO.md).
