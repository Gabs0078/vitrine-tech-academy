# Gestão individual · Projeto Tech Academy

Gabriel de Godoy Nery Theodoro é o responsável pelo trabalho individual. O
prazo informado é 30/11/2026 às 23h59 (Brasília). O trabalho parte da Vitrine
Mobile no commit `4965530`.

## Cynefin e abordagem

O trabalho se enquadra no domínio **complicado**. Os requisitos e os componentes
são conhecidos, mas a causa de falhas entre aplicativo, proxy, cache e banco
exige diagnóstico. Por exemplo, uma atualização aparentemente perdida pode
vir da interface, da invalidação Redis ou da reexecução do seed. A resposta é
analisar cada camada, isolar a causa e validar de ponta a ponta.

A abordagem é **ágil com Kanban individual**. A fila prioriza requisitos de
maior peso na rubrica e o caminho crítico da demonstração. As etapas são
**A fazer → Em execução → Em verificação → Concluído**. Uma tarefa de
implementação por vez ajuda a encerrar o ciclo de teste antes de ampliar o
escopo. A rubrica define os critérios de aceite, e cada incremento vincula
evidência à história correspondente.

## Backlog priorizado

| Prioridade | Tipo e item | Critérios de aceite | Evidência |
| --- | --- | --- | --- |
| 1 | História · Como avaliador, quero iniciar o ambiente com um comando para reproduzir o catálogo. | Compose sobe Redis, API e Nginx. A porta 8080 retorna saúde e catálogo com dados SQLite. | Smoke e logs do Compose. |
| 2 | História · Como visitante, quero consultar detalhes repetidos com pouco atraso. | A primeira leitura consulta SQLite, a seguinte usa Redis, a chave tem TTL de 60 s e o PUT a remove. | Log miss/hit, `TTL` e `EXISTS`. |
| 3 | História · Como mantenedor, quero acompanhar alterações de produto. | O mesmo evento de edição aparece na publicação e no consumo de Redis Pub/Sub. | Logs com o mesmo id e ação. |
| 4 | Bug · Edições feitas em produtos de demonstração poderiam ser sobrescritas no reinício. | O seed inicial executa uma vez por volume. Produto de teste e imagem persistem após recriar a API. | Entrypoint e smoke de persistência. |
| 5 | Bug · O app da base usava a porta direta da API. | O app lista e consulta produtos pela porta do Nginx e permite autenticação no emulador. | Capturas Android e log HTTP do Nginx. |
| 6 | Tarefa · Verificar contrato, arquitetura e operação. | Diagramas C4, Context Map, ADRs, SLI/SLO, OpenAPI, pipeline e runbook correspondem ao projeto. | Documentação e CI. |
| 7 | Bug · O smoke test assumia que a assinatura e o cache reconectavam juntos. | Checar a volta dos dois clientes dentro de uma espera limitada. | Correção da verificação em `v1.0.1`. |
| 8 | Tarefa · Registrar o fluxo de trabalho no Jira. | Issues de história, tarefa e bug no projeto correto, com responsável, estado real e evidências. | Aguardando conexão Atlassian. O backlog local serve como referência, sem comprovar uso no Jira. |

## Versões e acompanhamento

- `v0.2.0` identifica o commit de integração `bea57e4`, o marco parcial recebido.
  O tag é aplicado retrospectivamente para tornar essa base rastreável.
- `v1.0.0` identifica a primeira versão integrada para avaliação, com correções
  e resultados de verificação.
- `v1.0.1` corrige a sincronização da verificação de reconexão na CI.
- O Git registra as mudanças. O [roteiro de verificação](VERIFICACAO.md) registra
  como repetir os testes e quais resultados foram observados.
