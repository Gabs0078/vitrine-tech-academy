# Roteiro de verificação

Requer Docker com plugin Compose. Na raiz execute `docker compose up --build -d` e confira `docker compose ps` e `docker compose logs -f api`. Teste `curl http://localhost:8080/health` e `curl http://localhost:8080/products`. Os dados iniciais vêm do seed. Consulte duas vezes `/products/1`; procure logs `miss` e `hit`. Para demonstrar invalidação, obtenha um token pelo endpoint POST /auth/login com as credenciais de demonstração do README, atualize um produto com PUT /products/1 e consulte novamente. Verifique `evento publicado`, `evento recebido` e novo miss. Produtos do seed podem ter ids diferentes; verifique a listagem primeiro. Use dados e token reais da sua execução; nunca apresente logs inventados.

A aplicação móvel original usa porta 3333. Com Compose via Nginx, ajuste `API_BASE_URL` em `src/services/api.ts` para `http://10.0.2.2:8080` no emulador Android, reinstale/recarregue o aplicativo e teste. Em aparelho físico use o IP da máquina acessível na rede.

As credenciais de seed e JWT do Compose são exclusivamente para demonstração local. Não use na internet. `docker compose down` para os serviços sem excluir os volumes; `docker compose down -v` apaga os dados.
