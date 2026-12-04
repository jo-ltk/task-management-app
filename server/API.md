# Task Management API

Base URL: `http://localhost:5000/api`

## Conventions

- JSON bodies. Unknown fields in request bodies are rejected (`400`).
- Authentication: `Authorization: Bearer <token>` (from `POST /auth/login`).
- Success: `{ "data": ... }`. `DELETE` and logout return `204` with no body.
- Errors: `{ "error": "message", "details"?: [{ "path": "field", "message": "..." }] }`
- Ids are UUIDs. Dates are ISO 8601 strings.

| Status | Meaning |
| ------ | ------- |
| 400 | Validation failed, malformed JSON, or a rule was broken (e.g. assignee not a member) |
| 401 | Missing, invalid or expired token |
| 403 | Logged in, but not allowed (admin-only route, or not the task creator/assignee) |
| 404 | Not found, **or** a project/task the user is not allowed to see |
| 409 | Duplicate (email already used, user already a member) |
| 500 | Unexpected error (no internal details in production) |

## Roles and permissions

| Action | Admin | User |
| ------ | :---: | :--: |
| Manage users and roles | yes | no |
| Create, edit, delete projects; manage members | yes | no |
| See projects | all | only projects they are a member of |
| See tasks, create tasks | all projects | member projects |
| Edit task (title, description, priority, assignee) | yes | tasks they created or are assigned to |
| Change status / move / reorder tasks | yes | any task in member projects |
| Delete task | yes | tasks they created |

Tasks can only be assigned to **active members** of the task's project.

## Data shapes

```ts
type Role = 'admin' | 'user'
type TaskStatus = 'todo' | 'in-progress' | 'completed'
type TaskPriority = 'low' | 'medium' | 'high'

interface User { id; name; email; role: Role; isActive: boolean; createdAt; updatedAt }
interface Project { id; name; description; memberIds: string[]; createdById: string | null; createdAt; updatedAt }
interface ProjectMember { id /* user id */; name; email; role: Role; isActive: boolean; joinedAt }
interface Task {
  id; title; description; status: TaskStatus; priority: TaskPriority; dueDate: string | null
  assigneeId: string | null; projectId; createdById: string | null
  position: number // zero-based order inside its status column
  createdAt; updatedAt
}
interface TaskPosition { id; status: TaskStatus; position: number }
```

These match `client/src/types` (plus a few extra fields).

---

## Auth

### `POST /auth/login` (public)

```json
{ "email": "joel@example.com", "password": "secret123" }
```

`200` → `{ "data": { "token": "<jwt>", "user": User } }`
`401` wrong email or password (same message for both) · `403` account deactivated.

### `GET /auth/me` (auth)

`200` → `{ "data": User }`

### `PATCH /auth/me` (auth)

```json
{ "name": "Joel Thomas", "email": "joel@example.com" }
```

Both optional, at least one required. `200` → `{ "data": User }` · `409` email already used.
Role, status and password cannot be changed here (`400`); an admin does that through `/users`.

### `POST /auth/logout` (auth)

`204`. Invalidates **every** token of the user (all devices) and closes their sockets.

Tokens are JWTs (HS256, lifetime `JWT_EXPIRES_IN`, default 1 day). Each request re-checks
the user in the database, so deactivation, role changes, password changes and logout take
effect immediately. After a role change the user must log in again.

## Users (admin only)

| Method | Path | Body | Response |
| ------ | ---- | ---- | -------- |
| GET | `/users` | | `User[]` |
| GET | `/users/:id` | | `User` |
| POST | `/users` | `{ name, email, password, role? = "user" }` | `201 User` |
| PATCH | `/users/:id` | `{ name?, email?, password? }` | `User` |
| PATCH | `/users/:id/role` | `{ role }` | `User` |
| PATCH | `/users/:id/status` | `{ isActive }` | `User` |
| DELETE | `/users/:id` | | `204` |

Rules: password 8–72 characters. Emails are stored lowercase and must be unique (`409`).
`PATCH /users/:id` cannot change role or status (`400` on unknown fields).
An admin cannot change their own role, deactivate or delete themselves (`400`), and the
last active admin cannot be removed. Role change, deactivation and password change sign the
user out. Deleting a user keeps their tasks and projects, with the reference set to `null`.

## Projects

| Method | Path | Access | Body | Response |
| ------ | ---- | ------ | ---- | -------- |
| GET | `/projects` | auth | | `Project[]` (admin: all, user: own) |
| GET | `/projects/:id` | admin or member | | `Project` |
| POST | `/projects` | admin | `{ name, description? }` | `201 Project` (creator becomes a member) |
| PATCH | `/projects/:id` | admin | `{ name?, description? }` | `Project` |
| DELETE | `/projects/:id` | admin | | `204` (deletes its tasks too) |
| GET | `/projects/:id/members` | admin or member | | `ProjectMember[]` |
| POST | `/projects/:id/members` | admin | `{ userId }` | `201 ProjectMember` |
| DELETE | `/projects/:id/members/:userId` | admin | | `204` |

Inactive users cannot be added (`400`). Removing a member unassigns their tasks in that project.

## Tasks

| Method | Path | Access | Body | Response |
| ------ | ---- | ------ | ---- | -------- |
| GET | `/tasks` | auth | query filters below | `Task[]` |
| GET | `/tasks/:id` | admin or member | | `Task` |
| POST | `/tasks` | admin or member | `{ title, projectId, description?, status?, priority?, assigneeId?, dueDate? }` | `201 Task` |
| PATCH | `/tasks/:id` | editor | `{ title?, description?, status?, priority?, assigneeId?, dueDate? }` | `Task` |
| PATCH | `/tasks/:id/assign` | editor | `{ assigneeId: string \| null }` | `Task` |
| PATCH | `/tasks/:id/priority` | editor | `{ priority }` | `Task` |
| PATCH | `/tasks/:id/status` | admin or member | `{ status }` | `Task` |
| PATCH | `/tasks/:id/move` | admin or member | `{ status, position }` | `{ task: Task, positions: TaskPosition[] }` |
| DELETE | `/tasks/:id` | admin or creator | | `204` |

"editor" = admin, task creator or task assignee.

Defaults on create: `status: "todo"`, `priority: "medium"`, `assigneeId: null`, `description: ""`, `dueDate: null`. Due dates use `YYYY-MM-DD`; send `null` to clear one.
New tasks go to the end of their column.

**Filters** for `GET /tasks` (all optional, combined with AND):

| Query | Example | Notes |
| ----- | ------- | ----- |
| `projectId` | `?projectId=<uuid>` | `404` if not accessible |
| `status` | `?status=in-progress` | |
| `priority` | `?priority=high` | |
| `assigneeId` | `?assigneeId=<uuid>` or `?assigneeId=unassigned` | |
| `search` | `?search=login` | case-insensitive, title and description |

Results are sorted by project, status column, then position.

### Ordering

Each task has a zero-based `position` inside its `(project, status)` column. Positions are
always `0..n-1` with no gaps or duplicates (enforced by a unique index and transactions that
lock the project row).

- **Drag and drop**: `PATCH /tasks/:id/move` with `{ status, position }` puts the task at that
  index in the target column (same column = reorder, other column = move). Positions past the
  end are clamped. The response lists every task whose position or status changed.
- **Status change** (`/status` or `status` in `PATCH /tasks/:id`): the task goes to the end of
  the new column.
- **Delete**: the column closes the gap.

---

## Socket.IO

Connect to the API origin with the JWT:

```ts
import { io } from 'socket.io-client'
const socket = io('http://localhost:5000', { auth: { token } })
socket.on('connect_error', (err) => { /* err.message === 'Unauthorized' → log in again */ })
```

The server checks the token like a REST request and puts the socket in rooms automatically:
one per member project (admins receive events for all projects). Rooms update when members
are added or removed. The client does not send any events.

Sockets are disconnected on logout, deactivation, role change, password change, deletion and
token expiry.

| Event | Payload | When |
| ----- | ------- | ---- |
| `task:created` | `{ task: Task }` | Task created |
| `task:updated` | `{ task: Task }` | Any change to a task (fields, status, assignee, move) |
| `task:deleted` | `{ taskId, projectId }` | Task deleted |
| `task:assigned` | `{ task: Task, previousAssigneeId: string \| null }` | Assignee changed (also on create with assignee and when a removed member's tasks are unassigned) |
| `task:status_changed` | `{ task: Task, previousStatus: TaskStatus }` | Task moved to another column |
| `task:reordered` | `{ projectId, tasks: TaskPosition[] }` | Positions changed (move, status change, delete) |
| `project:member_added` | `{ projectId, member: ProjectMember }` | Member added (the new member receives it too) |
| `project:member_removed` | `{ projectId, userId }` | Member removed (the removed user receives it too) |

Tip: `task:updated` is enough to keep task state in sync; the specific events are useful for
notifications. Apply `task:reordered` positions to keep column order in sync.

## Health

`GET /health` (public) → `{ status, environment, uptime, timestamp }` (not wrapped in `data`,
kept as before because the frontend already uses this shape).
