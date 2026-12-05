# Task Management App

A full-stack task management application built with React, TypeScript, Node.js and PostgreSQL.

## Tech Stack

- Frontend: React, TypeScript
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Real-time: Socket.IO

## Features

- User authentication
- Admin and User roles
- Project and member management
- Task creation, editing and deletion
- Task assignment and status management
- Drag-and-drop task ordering
- Real-time notifications
- Role-based access control
- Responsive UI

## Local Setup

1. Clone the repository

```bash
git clone https://github.com/jo-ltk/task-management-app.git
cd task-management-app
```

2. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

3. Configure environment variables

Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then fill in the values.

4. Database setup

```bash
cd server
npx prisma migrate deploy
npx prisma generate
```

5. Start the application

```bash
cd server && npm run dev
cd client && npm run dev
```

## Demo

Live Application: https://task-management-app-production-9d4be756.up.railway.app

Demo login credentials are provided separately.

## AI Assistance

AI assistance was used for authentication, user management, role management and RBAC, and also for parts of the task features, deployment and later clean-up.

See AI_PROMPTS.md for details.
