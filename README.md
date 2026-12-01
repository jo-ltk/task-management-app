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

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

The API runs on `http://localhost:5000` by default.

| Variable     | Description                     | Default                 |
| ------------ | ------------------------------- | ----------------------- |
| `PORT`       | Port the API listens on         | `5000`                  |
| `NODE_ENV`   | Runtime environment             | `development`           |
| `CLIENT_URL` | Origin allowed by CORS          | `http://localhost:5173` |

Scripts: `npm run dev` (watch mode), `npm run build` (compile to `dist/`), `npm start` (run compiled build).

### Frontend

```bash
cd client
npm install
npm run dev
```

The app runs on `http://localhost:5173`. Requests to `/api` are proxied to the backend
(override the target with `API_PROXY_TARGET` in `client/.env`).

## API

| Method | Endpoint      | Description            |
| ------ | ------------- | ---------------------- |
| GET    | `/api/health` | Service health check   |

Example response:

```json
{ "status": "ok", "environment": "development", "uptime": 12.3, "timestamp": "2026-12-01T10:00:00.000Z" }
```

Unknown routes return `404` with `{ "error": "Route not found: ..." }`; unexpected errors return `500`.

### Testing with Postman

Import `postman/task-management.postman_collection.json` into Postman and run **Health check**.
