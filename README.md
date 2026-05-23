# Teste Técnico Momesso

Aplicação full stack para gerenciamento de empresas, usuários e máquinas, dividida em:

- `backend`: API em NestJS com TypeORM, PostgreSQL, JWT e RLS.
- `frontend`: SPA em Angular standalone com autenticação JWT e CRUDs.

## Tecnologias utilizadas

### Back-end

- NestJS
- TypeORM
- PostgreSQL
- JWT
- bcrypt
- class-validator / class-transformer

### Front-end

- Angular
- Angular Router
- Angular HttpClient
- Reactive Forms

## Estrutura

```text
.
├── backend
│   ├── database
│   └── src
└── frontend
    └── src
```

## Requisitos

- Node.js 20+ recomendado
- npm
- PostgreSQL 14+ recomendado

## Configuração do back-end

1. Copie o arquivo de exemplo:

```bash
cd backend
cp .env.example .env
```

2. Preencha o `.env`:

```env
PORT=3000
JWT_SECRET=change-me
JWT_EXPIRES_IN=1d
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=momesso
```

3. Instale as dependências:

```bash
npm install
```

4. Execute as migrations:

```bash
npm run migration:run
```

5. Inicie a API:

```bash
npm run start:dev
```

### Seed opcional

Existe um seed SQL opcional em `backend/database/seed.sql` para criar uma empresa e um usuário administrador inicial.

Exemplo:

```bash
psql -U postgres -d momesso -f backend/database/seed.sql
```

Credenciais do seed:

- e-mail: `admin@momesso.com`
- senha: `admin123`

## Configuração do front-end

1. Instale as dependências:

```bash
cd frontend
npm install
```

2. Ajuste a URL da API em `frontend/src/environments/environment.ts` se necessário:

```ts
export const environment = {
  apiUrl: 'http://localhost:3000',
};
```

3. Inicie o front-end:

```bash
npm start
```

4. Acesse:

```text
http://localhost:4200
```

## Comandos úteis

### Back-end

```bash
npm run start:dev
npm run build
npm run migration:run
npm run migration:revert
npm run migration:show
```

### Front-end

```bash
npm start
npm run build
```

## Autenticação

- Endpoint de login: `POST /auth/login`
- O login retorna `accessToken` JWT e o usuário autenticado
- As rotas protegidas exigem `Authorization: Bearer <token>`
- O front-end persiste token e dados do usuário no `localStorage`

## CRUDs implementados

### Companies

- `POST /companies`
- `GET /companies`
- `GET /companies/:id`
- `PATCH /companies/:id`
- `DELETE /companies/:id`

### Users

- `POST /users`
- `GET /users`
- `GET /users/:id`
- `PATCH /users/:id`
- `DELETE /users/:id`

### Machines

- `POST /machines`
- `GET /machines`
- `GET /machines/:id`
- `PATCH /machines/:id`
- `DELETE /machines/:id`

## Roles

- `USER`
  - visualiza apenas a própria empresa
  - visualiza apenas usuários da própria empresa
  - visualiza apenas máquinas da própria empresa
- `ADMIN`
  - visualiza todos os registros do sistema

No front-end, operações de empresa ficam disponíveis para `ADMIN`. Para usuários e máquinas, o escopo é sempre respeitado pelo back-end.

## RLS / Policies

O controle principal de leitura e escopo foi implementado com PostgreSQL Row Level Security.

### O que foi aplicado

- `ENABLE ROW LEVEL SECURITY` nas tabelas `company`, `user` e `machine`
- `FORCE ROW LEVEL SECURITY` nas três tabelas
- policies separadas para `SELECT`, `INSERT`, `UPDATE` e `DELETE`
- função `authenticate_user(text)` com `SECURITY DEFINER` para permitir login mesmo com `FORCE RLS`

### Como o NestJS conversa com o RLS

- Cada requisição autenticada executa as operações do serviço em transação própria
- Antes de consultar o banco, a API define:
  - `app.current_user_id`
  - `app.current_user_role`
  - `app.current_company_id`
- As policies usam essas variáveis para limitar os dados visíveis

O SQL de referência das policies está em `backend/database/init-rls.sql`, e a aplicação real é feita pelas migrations em `backend/src/database/migrations`.

## Validações e segurança

- validação de e-mail
- validação de campos obrigatórios
- hash de senha com bcrypt
- senha não é retornada nas respostas da API
- rotas protegidas com guard JWT
- variáveis de ambiente para configuração sensível

## Verificação executada

- `backend`: `npm run build`
- `frontend`: `npm run build`
