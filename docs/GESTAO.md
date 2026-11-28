# Gestão do projeto

Projeto individual. Responsável por análise, implementação, testes e documentação: Gabriel de Godoy Nery Theodoro. A entrega reutiliza uma base acadêmica existente.

## Cynefin e abordagem

Classificação proposta: **complicado**, porque os requisitos são conhecidos, mas conectar serviços e diagnosticar falhas demanda análise técnica. Partes do projeto podem tornar-se complexas se surgirem problemas imprevisíveis; reavaliar caso necessário. Abordagem: Kanban individual, com trabalho limitado e entrega incremental. Não há cerimônias de equipe nem sprints fictícias.

## Backlog priorizado

| Prioridade | História / tarefa | Critérios de aceite |
|---|---|---|
| 1 | Como visitante, consultar um produto para conhecer seus dados | GET por id retorna produto ou 404; dados persistem no banco. |
| 2 | Como visitante, obter consultas repetidas de modo eficiente | Segunda consulta usa Redis; TTL definido; edição remove chave. |
| 3 | Como responsável, observar mudanças de produtos | Criar ou alterar produto publica evento e um assinante registra recebimento. |
| 4 | Como avaliador, iniciar os componentes de forma reproduzível | Compose inicia Redis, API e Nginx e dados persistem em volumes. |
| 5 | Como avaliador, compreender arquitetura e API | C4, DDD, ADRs e OpenAPI correspondem ao código. |
| 6 | Como responsável, acompanhar progresso | Registrar tarefas, responsáveis e estados em Jira. |
| 7 | Como administrador, proteger alterações | Login e papel ADMIN exigidos para operações administrativas. |

Versão base identificada: commit 4965530, anterior à adaptação. Versão de entrega: 1.0.0 proposta para o pacote. Jira e releases remotos ainda precisam ser criados e comprovados com capturas ou link; este documento não prova uso do Jira. Criar issues apenas com estados que reflitam o andamento real. Não inventar bugs ou ciclos anteriores.
