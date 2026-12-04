# Task Management

A task management application built with React (Vite + TypeScript) and a Node.js / Express / TypeScript API.

## Project structure

```
client/   React + Vite + TypeScript frontend
server/   Express + TypeScript backend
postman/  Postman collection for testing the API
```

## Requirements

- Node.js 20+
- npm

## Getting started

### Backend

Express + TypeScript + PostgreSQL (Prisma ORM) + Socket.IO.

```bash
cd server
cp .env.example .env      # fill in DATABASE_URL, DIRECT_URL, JWT_SECRET, SEED_ADMIN_*
npm install               # also generates the Prisma client
npm run db:migrate        # apply migrations
npm run db:seed           # create the first admin (and demo data if SEED_DEMO_DATA=true)
npm run dev
```

The API runs on `http://localhost:5000` by default.

| Variable | Description | Default |
| -------- | ----------- | ------- |
| `PORT` | Port the API listens on | `5000` |
| `NODE_ENV` | Runtime environment | `development` |
| `CLIENT_URL` | Allowed CORS origins (comma separated) | `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL connection used by the app | required |
| `DIRECT_URL` | Direct/session connection used for migrations | `DATABASE_URL` |
| `TEST_DATABASE_URL`, `TEST_DIRECT_URL` | Test database, must use a separate schema (`?schema=test`) | required for tests |
| `JWT_SECRET` | Token signing secret, at least 32 characters | required |
| `JWT_EXPIRES_IN` | Token lifetime | `1d` |
| `BCRYPT_ROUNDS` | Password hashing cost | `12` |
| `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | First admin account for `db:seed` | |
| `SEED_DEMO_DATA`, `SEED_DEMO_PASSWORD` | Optional demo data matching the frontend mocks | `false` |

Scripts:

| Script | Description |
| ------ | ----------- |
| `npm run dev` | Watch mode |
| `npm run build` / `npm start` | Compile to `dist/` and run it |
| `npm run typecheck` | TypeScript check (source, tests, seed) |
| `npm run lint` | oxlint |
| `npm test` | Vitest + Supertest + Socket.IO tests against the test schema |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run db:migrate:dev` | Create a new migration after changing `prisma/schema.prisma` |
| `npm run db:status` / `npm run db:check` | Migration status / check the database matches the schema |
| `npm run db:seed` | Seed the first admin |

Server structure (`server/src`): `routes/` → `controllers/` (parse input) → `services/`
(business rules and permissions) → Prisma (`lib/prisma.ts`). Also `middleware/` (auth, errors),
`validation/` (zod schemas), `socket/` (Socket.IO), `types/`, `utils/`.

### Frontend

```bash
cd client
npm install
npm run dev
```

The app runs on `http://localhost:5173`. Requests to `/api` are proxied to the backend
(override the target with `API_PROXY_TARGET` in `client/.env`).

## API

Full reference, including permissions and Socket.IO events: [`server/API.md`](server/API.md).
Plan for connecting the frontend: [`server/INTEGRATION_PLAN.md`](server/INTEGRATION_PLAN.md).

### Testing with Postman

Import `postman/task-management.postman_collection.json` into Postman and run **Health check**.
