# Vitrine Mobile

Aplicação de catálogo desenvolvida com React Native, Express, Prisma e SQLite.
O catálogo público permite pesquisar e consultar produtos. Usuários podem criar
uma conta e autenticar-se; administradores também podem cadastrar, editar,
excluir e enviar imagens para os produtos.

## Funcionalidades

- catálogo e pesquisa consumindo a API;
- detalhes dos produtos e imagens;
- cadastro, login e sessão persistente com JWT;
- autorização por papéis `USER` e `ADMIN`;
- CRUD administrativo de produtos;
- upload JPG, PNG ou WEBP com Multer;
- limite de 5 MB e nomes de arquivo gerados com UUID;
- banco SQLite, migrations e seed idempotente;
- validação com Zod e tratamento centralizado de erros.

## Requisitos

- Node.js 22 (`.node-version` incluído);
- JDK e Android SDK configurados;
- emulador Android em execução.

## Configuração da API

```bash
cd api
npm install
cp .env.example .env
npm run prisma:generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

A API será disponibilizada em `http://localhost:3333`. O servidor deve continuar
aberto enquanto o aplicativo estiver sendo utilizado.

As credenciais criadas pelo seed são:

- administrador: `admin@vitrine.com` / `Admin@123`;
- usuário: `user@vitrine.com` / `User@123`.

O arquivo `.env` não é versionado. Defina nele uma `JWT_SECRET` aleatória com
pelo menos 32 caracteres.

## Configuração do aplicativo

Na raiz do projeto:

```bash
npm install
npm start -- --reset-cache
```

Em outro terminal:

```bash
npm run android
```

No emulador Android, o aplicativo acessa a máquina host por
`http://10.0.2.2:3333`. Para usar um aparelho físico, altere `API_BASE_URL` em
`src/services/api.ts` para o endereço IP local do computador.

## Verificação automática

Aplicativo:

```bash
npm run verify
```

API:

```bash
cd api
npm run verify
```

## Endpoints principais

| Método | Endpoint | Acesso |
| --- | --- | --- |
| `GET` | `/health` | Público |
| `POST` | `/auth/register` | Público |
| `POST` | `/auth/login` | Público |
| `GET` | `/auth/me` | Autenticado |
| `GET` | `/products` | Público |
| `GET` | `/products/:id` | Público |
| `POST` | `/products` | Administrador |
| `PUT` | `/products/:id` | Administrador |
| `DELETE` | `/products/:id` | Administrador |
| `POST` | `/products/:id/image` | Administrador |

No endpoint de imagem, envie `multipart/form-data` com o campo `image`.

## Estrutura

```text
src/
  components/
  contexts/
  navigation/
  screens/
  services/
  theme/
  types/
api/
  prisma/
  src/controllers/
  src/middlewares/
  src/routes/
  src/services/
  uploads/products/
```

## Adaptação Projeto Tech Academy

A API agora oferece cache de produtos por id via Redis, TTL de 60 segundos, invalidação e eventos Pub/Sub. Para demonstração, execute `docker compose up --build -d` na raiz e acesse a API pelo proxy em `http://localhost:8080`. O aplicativo Android precisa apontar para a porta 8080 ao utilizar o Compose. `docs/VERIFICACAO.md` contém um roteiro, `docs/ARQUITETURA.md` as decisões e limitações, `docs/GESTAO.md` o backlog e `docs/openapi.json` descreve os endpoints. As credenciais de seed e o segredo padrão do Compose são apenas para demonstração local. O deploy automático não está configurado.
