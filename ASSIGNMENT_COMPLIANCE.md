# Assignment compliance report

## Evidence and limits

- The repository contains no standalone copy of the original assignment. The required feature list was recovered from the available project conversation history; the AI-use restrictions are the ones supplied by the user for this review.
- Source code and tests establish that features exist, not that they were hand-coded. Authorship is marked unverified unless the development history supports a claim.
- Available Codex conversation history includes a request to refactor the entire backend. The existing `586d567` refactor commit changed `server/src/services/task.service.ts`, `server/src/services/task-order.ts`, `server/src/services/project.service.ts`, and `client/src/pages/TasksPage.tsx` (among other files). This is evidence of AI-assisted work touching assignment areas reserved for manual coding. The history does not preserve a reliable prompt-to-line mapping.
- No repo-level skill or agent instruction files (`AGENTS.md`, `.github` agent instructions, `.cursor`, `.claude`, or `skills/`) were found. None were removed. The required `joel-git-workflow` skill was not available in configured skill locations.

## Requirement checklist

| Requirement | AI permitted or hand-coded | Status | Evidence |
| --- | --- | --- | --- |
| Authentication: login, session, password hashing, token validation | AI permitted | Implemented; tests exist; verification blocked | `server/src/services/auth.service.ts`, `server/src/routes/auth.ts`, `server/tests/auth.test.ts`. `npm test` stopped during Prisma test-schema migration, before tests ran. Original implementation prompt unavailable; login UI prompt is recorded in [AI_PROMPTS.md](AI_PROMPTS.md). |
| User management | AI permitted | Implemented; tests exist; verification blocked | `server/src/routes/users.ts`, `server/src/services/user.service.ts`, `client/src/pages/UsersPage.tsx`, `server/tests/users.test.ts`. Test suite did not start. Original prompt unavailable. |
| Admin/User roles | AI permitted | Implemented; tests exist; verification blocked | `server/src/middleware/auth.ts`, `server/src/services/user.service.ts`, `client/src/pages/RolesPage.tsx`, role cases in user tests. Original prompt unavailable. |
| RBAC and permission middleware | AI permitted | Implemented; tests exist; verification blocked | `server/src/middleware/auth.ts`, `server/src/services/access.service.ts`, protected routes, auth/project/task/user tests. Original prompt unavailable. |
| Project/task database design and migrations | Hand-coded required | Implemented; manual authorship unverified | `server/prisma/schema.prisma`, `server/prisma/migrations/`. `npm run db:status` and `npm run db:check` passed against the configured database. No assignment-specific authorship evidence was found. |
| Project membership and project API | Hand-coded required | Implemented; manual authorship unverified | `server/src/routes/projects.ts`, `server/src/services/project.service.ts`, `server/tests/projects.test.ts`. The refactor commit touched `project.service.ts`; suite did not start. |
| Task belongs to a project; task fields and task list display (name, status, assignee, created date) | Hand-coded required | Implemented; manual authorship cannot be claimed; UI behavior unverified | Relationship is in `server/prisma/schema.prisma`; display is in `client/src/components/tasks/TaskCard.tsx` and `TaskListTable.tsx`. Frontend build passed; no frontend test script. |
| Task create, edit, and delete APIs | Hand-coded required | Implemented; manual authorship cannot be claimed; tests unverified | `server/src/routes/tasks.ts`, `server/src/controllers/task.controller.ts`, `server/src/services/task.service.ts`, `server/tests/tasks.test.ts`. The AI-assisted backend refactor touched `task.service.ts`; tests did not start. |
| Task assignment | Hand-coded required | Implemented; manual authorship cannot be claimed; tests unverified | Assignment validation/updates are in `server/src/services/task.service.ts`; task tests exist. That service was changed in the AI-assisted refactor; tests did not start. |
| Task status handling | Hand-coded required | Implemented; manual authorship cannot be claimed; tests unverified | Status routes and logic are in `server/src/routes/tasks.ts` and `server/src/services/task.service.ts`; task tests exist. The service was changed in the AI-assisted refactor; tests did not start. |
| Task ordering and persisted reordering | Hand-coded required | Implemented; manual authorship cannot be claimed; tests unverified | `server/src/services/task-order.ts`, task move route/service, Prisma position constraint, `server/tests/ordering.test.ts`. The ordering service was changed in the AI-assisted refactor; tests did not start. |
| Main task-list UI | Hand-coded required | Implemented; manual authorship cannot be claimed; no frontend test script | `client/src/pages/TasksPage.tsx`, `client/src/components/tasks/TaskListTable.tsx`, `client/src/components/tasks/KanbanBoard.tsx`. `TasksPage.tsx` was changed in the AI-assisted refactor. Frontend production build passed. |
| Drag-and-drop functionality | Hand-coded required | Implemented; manual authorship cannot be claimed; browser behavior unverified | `client/src/components/tasks/KanbanBoard.tsx`, `client/src/context/AppProvider.tsx`, `server/src/services/task-order.ts`. The refactor changed client task state and server ordering files. No frontend/browser test script exists. |
| Socket.IO event transport and client state synchronization | Hand-coded required | Implemented; manual authorship unverified; tests unverified | `server/src/socket/events.ts`, `server/src/socket/index.ts`, socket handlers in `client/src/context/AppProvider.tsx`, `server/tests/socket.test.ts`. Test suite did not start; available history does not establish original authorship. |
| User-visible notifications when tasks are assigned, updated, completed, or reordered | Hand-coded required | Partially implemented; notifications for general updates, completion, and reordering are missing | Client calls `notify()` for new tasks and when the current user is newly assigned. `task:updated`, `task:status_changed`, and `task:reordered` listeners update task state but do not create visible notifications in `client/src/context/AppProvider.tsx`. Backend event definitions are in `server/src/socket/events.ts`. No tests ran. |

## Verification results

- Frontend `npm run build`: passed; Vite emitted a large-chunk warning.
- Frontend `npm run lint`: completed with React lint warnings.
- Backend `npm run typecheck`, `npm run lint`, and `npm run build`: passed.
- Backend `npm test`: failed during global setup when Prisma could not apply migrations to the configured isolated `test` schema. No tests ran.
- `npm run db:status`: passed; configured database reported migrations up to date.
- `npm run db:check`: passed; no schema difference detected.
- The frontend package has no test script. There is no browser-level integration test command in its manifest.

## Compliance conclusion

The app implements most listed functionality, but full assignment compliance cannot be claimed. The specified notifications for general task updates, completion, and reordering are not implemented in the client. Available development history also shows AI-assisted refactoring in files responsible for manually required task CRUD, ordering, and task-list behavior. Those requirements therefore have a documented AI-assistance concern. Other manual-only items, including initial schema authorship and Socket.IO implementation, remain unverified because source presence is not proof of manual work. The blocked backend test run also leaves runtime behavior unverified.

Do not describe these manual-only requirements as verified hand-coded work in an interview submission. Resolve the assignment concern only with accurate development-history evidence and the required manual review/reimplementation process; do not alter authorship claims to fit the restriction.

## Security finding

A fixed demo-password fallback was found in the committed history (`ef7946c`) and has been removed from the current `LoginPage.tsx`; demo account buttons now fill only the email. The old value remains retrievable from Git history, so this working-tree edit does not remove the historical exposure. If demo accounts were seeded with that value, rotate their passwords. Removing a committed value from repository history would require a separately approved history rewrite and coordinated push; no history was rewritten here.
