# AI-assisted assignment prompts

This record includes only prompts found in the available development conversation history for the assignment's AI-permitted areas. It does not reconstruct missing prompts.

## Authentication

**Feature:** Login account selection UI

**Actual prompt found in the chat history:**

> noo like when i click the **Admin**Mira .....i should add the username and pass

**What is verifiable:** The current `LoginPanel` has Admin and User account buttons that fill the email field. The exact relationship between this request and the current implementation cannot be established from the available history. The prompt does not establish authorship of the backend authentication implementation.

**Related file:** `client/src/pages/LoginPage.tsx` (current related UI; causal attribution is unverified).

## User management

**Actual prompt:** Unavailable in the available development history.

**AI-assisted output and affected files:** Cannot be attributed to an original prompt from available evidence. Current implementation is in `server/src/routes/users.ts`, `server/src/controllers/user.controller.ts`, `server/src/services/user.service.ts`, and `client/src/pages/UsersPage.tsx`.

## Role management

**Actual prompt:** Unavailable in the available development history.

**AI-assisted output and affected files:** Cannot be attributed to an original prompt from available evidence. Current implementation is in `server/src/middleware/auth.ts`, `server/src/routes/users.ts`, `server/src/services/user.service.ts`, and `client/src/pages/RolesPage.tsx`.

## RBAC and permission middleware

**Actual prompt:** Unavailable in the available development history.

**AI-assisted output and affected files:** Cannot be attributed to an original prompt from available evidence. Current implementation is in `server/src/middleware/auth.ts`, `server/src/services/access.service.ts`, and the protected route/service files.

## History boundary

The original assignment document was not present in the repository. The requirement list and restriction text were available in the conversation history and user instructions. No prompt for task/project database design, task CRUD, assignment, status handling, ordering, drag-and-drop, or Socket.IO is recorded here as permitted work.
