# Vitrine Mobile · Projeto Tech Academy

Aplicativo individual de catálogo de produtos. Visitantes consultam e pesquisam
o catálogo. Usuários podem criar conta e entrar. Administradores podem cadastrar,
editar e excluir produtos e suas imagens.

O aplicativo React Native acessa uma API Express por Nginx. O Prisma gerencia o
SQLite, e o Redis guarda detalhes de produtos por até 60 segundos e distribui
eventos de alteração via Pub/Sub.

## Executar a API com Docker Compose

Com Docker em execução e o plugin Compose v2 ou posterior, rode os comandos na raiz do projeto.

```bash
docker compose up --build -d --wait
curl http://localhost:8080/health
curl http://localhost:8080/products
```

O proxy publica a porta 8080 no loopback por padrão. A API aplica as migrations
na inicialização e instala os dados de demonstração na primeira inicialização do
volume. SQLite e imagens persistem em volumes distintos.

| Perfil de demonstração | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@vitrine.com` | `Admin@123` |
| Usuário | `user@vitrine.com` | `User@123` |

O Compose usa um segredo JWT de demonstração. Para substituí-lo no ambiente de
desenvolvimento, defina `JWT_SECRET` com pelo menos 32 caracteres no ambiente ou
no `.env` da raiz. Use as credenciais acima somente na demonstração local.

## Executar o Android

O projeto requer Node.js 22, JDK 17, Android SDK 37, Build Tools 37.0.0,
NDK 27.1.12297006 e um emulador Android iniciado. O teste de interface usou um
Pixel 7 virtual com Android 15 (API 35).

```bash
npm ci
npm start
```

Com o Metro em execução, use outro terminal na raiz do projeto.

```bash
npm run android
```

O app no emulador Android usa `http://10.0.2.2:8080` para acessar o Nginx do host.
Se o Metro não for encontrado, execute `adb reverse tcp:8081 tcp:8081` e reabra o
app. Para teste em aparelho físico na mesma rede, use o IP local do host como
`VITRINE_BIND_IP` no Compose e em `API_BASE_URL` no arquivo
`src/services/api.ts`, mantendo a porta 8080.

## Verificar

```bash
npm run verify
docker compose exec -T api npm run db:check
node scripts/smoke-compose.mjs
```

Confira o [roteiro e os resultados](docs/VERIFICACAO.md), a
[arquitetura](docs/ARQUITETURA.md), a [gestão individual](docs/GESTAO.md), o
[material de avaliação](docs/AVALIACAO.md) e a [especificação OpenAPI](docs/openapi.json).

`docker compose down` encerra a execução local preservando os volumes.
`docker compose down -v` também apaga o banco e as imagens do projeto Compose.

## Rodar a API fora do Compose

Para desenvolver a API diretamente, use Node.js 22.12 ou posterior da série 22,
ou Node.js 24. A porta direta é 3333. Para usar esse modo pelo app, ajuste a
porta de `API_BASE_URL` em `src/services/api.ts`.

```bash
cd api
npm ci
cp .env.example .env
npm run prisma:generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Defina um segredo JWT local no `.env`. Sem `REDIS_URL`, as consultas vão direto
ao SQLite.
