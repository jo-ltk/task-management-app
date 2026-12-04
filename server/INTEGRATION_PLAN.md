# Frontend integration plan

How to replace the mock data in `client/` with the real API. No UI or design changes are
needed: every component reads data through `useApp()` (`client/src/context/app-context.ts`),
so the work is almost all inside `AppProvider.tsx` plus a small API layer.

## 1. API client (`client/src/api/`)

- Extend `client.ts` with `apiRequest<T>(method, path, body?)` that:
  - adds `Authorization: Bearer <token>` when a token is stored,
  - unwraps `{ data }`, returns `undefined` for `204`,
  - throws an `ApiError { status, message, details }` built from `{ error, details }`,
  - on `401` clears the session and sends the user to `/login`.
- Add small modules: `auth.ts`, `users.ts`, `projects.ts`, `tasks.ts` (one function per endpoint
  in `server/API.md`).

## 2. Types (`client/src/types/`)

Current types already match. Optional additions (non-breaking):

- `Task`: `position`, `createdById`, `updatedAt`
- `User`, `Project`: `updatedAt`, `createdById`
- `ProjectMember` type for `GET /projects/:id/members`

Dates are now full ISO strings instead of `YYYY-MM-DD`; check `lib/format.ts` handles both.

## 3. Session (`AppProvider.tsx`)

| Today | Replace with |
| ----- | ------------ |
| `login(email, remember)` finds a mock user, no password | `POST /auth/login` with email **and password**. Store the token in `localStorage` (remember) or `sessionStorage`, like `SESSION_KEY` today. `login` becomes async. |
| `currentUser` from stored user id | On load, if a token exists call `GET /auth/me`. |
| `logout()` | `POST /auth/logout`, then clear storage. |
| `switchRole(role)` (demo feature) | Remove, or hide. The backend does not allow changing your own role. |

`LoginPage` needs to send the password and await the result. Error messages from the API
(`Invalid email or password`, `This account has been deactivated`) can be shown as is.

## 4. Data loading

- After login: `GET /projects`, then `GET /tasks` (all accessible tasks; the board already
  filters client side) and, for admins, `GET /users`.
- Non-admin users cannot call `GET /users` (`403`). For them build the `users` list from
  `GET /projects/:id/members` of each project (member objects have the same fields as `User`).
- Replace the fake `isLoading` timer with the real request state.
- Sort tasks by `position` inside each status column (the API already returns them sorted).

## 5. Mutations

| Context function | Endpoint |
| ---------------- | -------- |
| `addTask(values)` | `POST /tasks` |
| `updateTask(id, values)` | `PATCH /tasks/:id` (send only changed fields) |
| `deleteTask(id)` | `DELETE /tasks/:id` |
| `moveTask(activeId, overId)` | Keep the local `arrayMove` for instant feedback, then compute the new `status` and index of the task inside its column and call `PATCH /tasks/:id/move { status, position }`. On error, refetch the project's tasks. |
| `addProject` / `updateProject` / `deleteProject` | `POST` / `PATCH` / `DELETE /projects/...` |
| `addMember` / `removeMember` | `POST /projects/:id/members`, `DELETE /projects/:id/members/:userId` |
| `addUser(values)` | `POST /users` — **the form needs a password field** |
| `updateUser(id, values)` | `PATCH /users/:id` for name/email, plus `PATCH /users/:id/role` when the role changed |
| `toggleUserActive(id)` | `PATCH /users/:id/status { isActive: !current }` |

Show API errors (`403`, `400` details) with the existing alert/toast components.

## 6. Permissions in the UI

The backend is the source of truth. Things the frontend currently allows that the API will
reject for normal users:

- `lib/permissions.ts` says users can "Manage projects" (create/edit projects, add or remove
  members). The API makes these **admin only**, as required by the backend spec. Update the
  matrix text and hide those buttons for non-admins (or decide to relax the API rule).
- Editing tasks: only the creator, the assignee, or an admin. Deleting: creator or admin.
  Hide or disable the edit/delete actions in `TaskActionsMenu` accordingly to avoid `403`s.

## 7. Real-time (Socket.IO)

1. `npm install socket.io-client` in `client/`.
2. Add `/socket.io` to the Vite proxy (`ws: true`) next to `/api`.
3. After login, `io({ auth: { token } })`; disconnect on logout.
4. Handlers in `AppProvider`:
   - `task:created` → add if missing; `task:updated` / `task:assigned` / `task:status_changed`
     → replace by id; `task:deleted` → remove.
   - `task:reordered` → update `status`/`position` of the listed tasks, then re-sort.
   - `project:member_added` → update `memberIds`; if `member.id` is the current user, fetch
     `GET /projects/:id` and its tasks.
   - `project:member_removed` → update `memberIds`; if it is the current user, drop the project
     and its tasks.
   - `task:*` events can also feed `notify(...)` for the notifications menu.
5. `connect_error` with `Unauthorized` → log out.

Ignore events caused by the user's own request if the state already matches (compare by id
and `updatedAt`).

## 8. Order of work

1. API client + login/me/logout (and the password field on the login page).
2. Read-only data loading (projects, tasks, users/members).
3. Task mutations and drag-and-drop move.
4. Project and user admin screens.
5. Socket.IO live updates and notifications.
6. Remove `client/src/data/mock-*.ts` once nothing imports them.

Notifications (`mock-notifications.ts`) have no backend; keep them client-side, built from
socket events.
