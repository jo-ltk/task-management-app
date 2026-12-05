# Task Management App

## Project overview

A project and task management app for teams. Administrators manage users, projects, and project membership. Project members create and manage tasks on an ordered Kanban board, with updates shared in real time.

## Features

- Email and password login, profile management, and logout
- Admin and User roles with server-side role and project permission checks
- Project creation and management, including member management (Admin)
- Task creation, editing, assignment, status and priority changes, and deletion
- Task statuses: Pending, In Progress and Completed (the API stores them as `todo`, `in-progress` and `completed`)
- Task search, filtering, and sorting
- Drag-and-drop task movement and ordering, saved to PostgreSQL
- Real-time task and project membership events with Socket.IO
- Responsive layouts in the frontend, including mobile task cards and a horizontally scrollable Kanban board

## Technology stack

- Frontend: React 19, TypeScript, Vite, React Router, Tailwind CSS, Radix UI, dnd-kit, Socket.IO client
- Backend: Node.js, Express 5, TypeScript, Zod, Socket.IO
- Data: PostgreSQL, Prisma ORM and migrations
- Authentication: JSON Web Tokens and bcryptjs
- Checks: oxlint, TypeScript, Vitest, Supertest

## Project structure

```text
client/          React frontend, Vite configuration, and frontend dependencies
server/          Express API, Prisma schema/migrations/seed, and backend tests
postman/         Postman API collection
design-reference/Static design reference
README.md        Setup and project documentation
AI_PROMPTS.md    Record of the AI prompts used and where AI was used
```

Backend routes call controllers for HTTP input/output and services for business logic and permissions. The frontend keeps shared session and app state in `client/src/context/AppProvider.tsx`. Pages live in `client/src/pages`, and the sign-in form is `client/src/components/landing/LoginPanel.tsx`, opened from the landing page.

## Prerequisites

- Node.js 22 or newer and npm
- PostgreSQL database
- Git

## Installation and setup

Clone the repository:

```bash
git clone https://github.com/jo-ltk/task-management-app.git
cd task-management-app
```

Configure the backend first. Create `server/.env` from `server/.env.example`; fill in the database connection values, a random JWT secret of at least 32 characters, and the initial administrator details. See [Environment variables](#environment-variables).

```bash
cd server
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

The API listens on `http://localhost:5000` by default. Keep it running. In a second terminal, install and start the frontend:

```bash
cd client
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/socket.io` to `http://localhost:5000` by default. Set `API_PROXY_TARGET` in `client/.env` if the backend is at a different address. For a separately hosted frontend, configure `VITE_API_URL` to the backend API base URL, including `/api`.

## Environment variables

Copy the tracked example files and replace placeholders locally. Never commit `.env` files or real credentials.

### Backend (`server/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | API port; defaults to `5000` |
| `NODE_ENV` | Runtime environment |
| `CLIENT_URL` | Comma-separated allowed frontend origins; defaults to `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL connection used by the application |
| `DIRECT_URL` | PostgreSQL connection used by Prisma migrations; falls back to `DATABASE_URL` |
| `TEST_DATABASE_URL` | Isolated PostgreSQL test connection; use a separate `test` schema |
| `TEST_DIRECT_URL` | Direct connection for the isolated test schema |
| `JWT_SECRET` | Random signing secret of at least 32 characters |
| `JWT_EXPIRES_IN` | Token lifetime; defaults to `1d` |
| `BCRYPT_ROUNDS` | Password hashing cost; defaults to `12` |
| `SEED_ADMIN_NAME` | Initial administrator display name |
| `SEED_ADMIN_EMAIL` | Initial administrator email |
| `SEED_ADMIN_PASSWORD` | Initial administrator password (at least 8 characters) |
| `SEED_DEMO_DATA` | Set to `true` to add the demo users, projects, and tasks when seeding |
| `SEED_DEMO_PASSWORD` | Password for demo accounts when demo data is enabled |

For a Supabase PostgreSQL database, the example file describes the pooler connection formats expected by this Prisma setup. Use your provider's current connection details without placing them in source files.

### Frontend (`client/.env`)

| Variable | Purpose |
| --- | --- |
| `API_PROXY_TARGET` | Backend origin for the Vite development proxy; defaults to `http://localhost:5000` |
| `VITE_API_URL` | Optional API base URL for a separately served frontend; defaults to `/api` |
| `VITE_DEMO_PASSWORD` | Optional build-time password filled in when a demo account is picked on the sign-in screen. It is bundled into the public client, so use only a throwaway demo password |

## Database setup

Create a PostgreSQL database and set `DATABASE_URL` and, when needed, `DIRECT_URL` in `server/.env`. Apply the checked-in migrations and create the first admin:

```bash
cd server
npm run db:migrate
npm run db:seed
```

`npm run db:migrate` runs `prisma migrate deploy`. `npm run db:seed` requires `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`; the seed script has no default admin credentials. Demo data is optional and is only seeded when `SEED_DEMO_DATA=true` and `SEED_DEMO_PASSWORD` is configured. For schema checks, use `npm run db:status` and `npm run db:check`.

## Demo login

No credentials are written in this repository. The first admin is created from the values you configure in `server/.env`. Optional demo accounts are created only when demo seeding is enabled. The sign-in screen has Admin and User demo buttons that fill the demo email, and also the password when `VITE_DEMO_PASSWORD` was set at build time.

## API documentation

The API is mounted under `/api`; its complete endpoint, request, response, and permission reference is in [server/API.md](server/API.md). Routes include:

- `POST /auth/login`, `GET /auth/me`, `PATCH /auth/me`, `POST /auth/logout`
- `/users`: list, create, read, update, role/status changes, and delete (Admin)
- `/projects`: list/read, create/update/delete (Admin for mutations), and project member operations
- `/tasks`: list/read/create/update, assignment, priority/status changes, move/reorder, and delete
- `GET /health`: public health information

## Real-time events

Socket.IO clients authenticate with the same JWT as the API. The server emits `task:created`, `task:updated`, `task:deleted`, `task:assigned`, `task:status_changed`, `task:reordered`, `project:member_added`, and `project:member_removed`. Payloads and room behavior are documented in [server/API.md](server/API.md#socketio). Clients do not send application events.

## Roles and permissions

- **Admin:** manage users and roles, create and manage projects and members, and access all projects and tasks.
- **User:** access projects they belong to; create tasks in those projects; edit tasks they created or are assigned to; change task status and order in member projects; delete tasks they created.

The API enforces permissions on the server. Task assignment is limited to active project members. See the detailed matrix in [server/API.md](server/API.md#roles-and-permissions).

## Responsive design

The frontend includes responsive layout breakpoints, mobile task cards, mobile navigation, and a horizontally scrollable Kanban board. This describes the implementation; no device-by-device visual test results are recorded here.

## Testing and checks

Run these commands from the relevant directory:

| Check | Command | Result |
| --- | --- | --- |
| Frontend TypeScript and production build | `cd client && npm run build` | Passed; Vite reports a large-chunk warning |
| Frontend lint | `cd client && npm run lint` | Passed with 5 React warnings, no errors |
| Backend TypeScript | `cd server && npm run typecheck` | Passed |
| Backend lint | `cd server && npm run lint` | Passed |
| Backend production build | `cd server && npm run build` | Passed |
| Backend tests | `cd server && npm test` | Passed, 77/77, on a fresh local PostgreSQL database |
| Migrations on a fresh database | `cd server && npm run db:migrate` | Passed |
| Schema validation | `cd server && npm run db:check` | Passed; no schema difference detected |

The frontend has no test script in its package manifest. Backend tests use Vitest, Supertest, and Socket.IO tests. Configure `TEST_DATABASE_URL` and `TEST_DIRECT_URL` to an isolated test schema before running them; the setup clears that schema.

## Deployment

The app runs as one Railway service: Express serves the API, Socket.IO and the built React app. Live URL: https://task-management-app-production-9d4be756.up.railway.app

`railway.json` sets the build (`npm run build` at the repo root), runs `npm run db:migrate` before each deploy, starts the server with `npm start` and health-checks `/api/health`. Railway deploys every push to `main`. Database and secret values are set as Railway variables, never in the repo.

## Author

Joel Thomas / [jo-ltk](https://github.com/jo-ltk)
