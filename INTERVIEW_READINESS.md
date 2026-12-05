# Code audit, refactor checklist, and interview guide

## Audit summary

The initial audit reviewed the client and server source trees, app entry points, route registrations, controllers, services, middleware, validation schemas, API wrappers, types, tests, Prisma schema and migrations, seed script, package manifests, Vite and TypeScript configuration, API documentation, Postman collection, and README. The follow-up refactor changed 10 source files. The file-by-file checklist below covers 123 TypeScript, TSX, Prisma, SQL, and migration-lock files.

The subsequent cleanup rechecked the current repository (the Git worktree was clean at the start), including all tracked project files outside generated dependencies and build output. It removed one confirmed dead frontend placeholder component. No packages, routes, database objects, migrations, API contracts, assets, or user-facing behavior were removed. The earlier refactor summary above is historical; the checklist row and latest results below include the current cleanup.

The refactor simplified shared task state and filtering, responsive breakpoint state, task ordering, and project updates, and fixed due-date updates in the task edit flow. The remaining UI components, screens, styles, hooks, API modules, validation, and backend handlers were left intact where their implementation was already direct or where complexity protects a real behavior. All declared dependencies remain in use. No API endpoint, database field, migration, or file was removed. At the time of that audit, no security defect requiring a change had been confirmed. A later submission review found a fixed demo-password fallback in the login UI; it has been removed from the current source, but remains visible in the existing Git history. See [ASSIGNMENT_COMPLIANCE.md](ASSIGNMENT_COMPLIANCE.md).

Existing user edits were present before this audit in `client/src/pages/LandingPage.tsx`, `server/src/services/access.service.ts`, `server/src/services/auth.service.ts`, and `server/src/services/task.service.ts`. They were preserved.

### Verification

- Client `npm run build`: passed (TypeScript build and Vite production bundle).
- Client `npm run lint`: completed with warnings. Warnings concern Fast Refresh exports in UI primitives, synchronous effect state updates in the mobile hook, scroll reveal, and landing page, plus a render-time date read and landing page effects.
- Server `npm run typecheck`: passed.
- Server `npm run lint`: passed.
- Server `npm run build`: passed; Prisma Client generated and TypeScript compiled.
- Server `npm run db:check`: passed; no difference between the database schema and Prisma schema.
- Server `npm test`: could not start. Vitest's global setup failed while running `prisma migrate deploy` against the configured isolated `test` schema, before any tests ran. No reset command was run.

### Files changed or removed

Removed `client/src/components/auth/ForgotPasswordDialog.tsx` after confirming it had no import, route, or runtime references and only presented a “coming soon” placeholder. `INTERVIEW_READINESS.md` was updated. No dependencies, API endpoints, database tables, columns, or migration history were changed.

### Security and design review

- Authentication is applied to protected Express routers. Admin user management and project mutations are guarded by role middleware.
- Project membership and task ownership checks live in backend services, so they do not depend on client-side visibility rules. Inaccessible projects are reported as not found.
- Passwords are hashed, JWTs are checked against the current user and token version, and DTO serializers omit password hashes and token versions.
- Helmet, CORS, request size limits, schema validation, and centralized error handling are present.
- Task moves use transactions and a unique position constraint. Migrations were retained, and the schema check found no drift.
- UI styles and layout were not modified during this audit. The pre-existing landing layout edit remains as found.

## 15 interview topics to understand

### 1. Application routes â€” `client/src/App.tsx`

**What and why:** Maps browser URLs to the landing, dashboard, task, project, profile, and admin screens. Central routing keeps navigation consistent.

**How it works:** `BrowserRouter` contains nested `Routes`; `AppLayout` provides the signed-in shell, and `AdminRoute` protects user and role screens. Unknown paths redirect to `/`.

**If it fails:** A route may show the wrong page or redirect incorrectly. Check the route path, nesting, and guard.

**Interviewer may ask:** How do nested routes work? Where should authorization be enforced besides the frontend?

### 2. Shared application state â€” `client/src/context/AppProvider.tsx` and `client/src/context/app-context.ts`

**What and why:** Holds the signed-in user, projects, tasks, users, notifications, filters, and actions shared across pages.

**How it works:** The provider owns React state and API calls; `useApp` reads the typed context. Pages call named actions rather than issuing requests independently.

**If it fails:** The provider catches errors into an action message or lets a form handle the rejected promise. A missing provider is an explicit error from `useApp`.

**Interviewer may ask:** Why is this state shared? What state could stay local to a page?

### 3. Session restore and expiry â€” `AppProvider.tsx`, `client/src/api/client.ts`

**What and why:** Keeps a user signed in across navigation and clears invalid sessions.

**How it works:** A stored token triggers `GET /auth/me` on startup. The API client adds the bearer token; on a protected 401 it calls the registered handler, which clears local user and app data.

**If it fails:** A failed session check removes the token and shows the logged-out app. Network failures are reported by the API client.

**Interviewer may ask:** Where is the token stored? Why does the server still validate it on every request?

### 4. API request wrapper â€” `client/src/api/client.ts`

**What and why:** Avoids repeating fetch setup and response/error handling in every API module.

**How it works:** `apiRequest` adds JSON and authorization headers when needed, sends the request, handles `204`, unwraps `data`, and raises `ApiError` for failures.

**If it fails:** Network errors become a connection message; HTTP errors preserve status and validation details for the UI.

**Interviewer may ask:** Why check 204 separately? What does the generic response type guaranteeâ€”and what does it not guarantee at runtime?

### 5. Landing page effects â€” `client/src/pages/LandingPage.tsx`

**What and why:** Supports the sign-in dialog URL flag, section hash scrolling, responsive dialog layout, scroll progress, and animated feature cards.

**How it works:** Effects subscribe to browser events or observers and return cleanup functions. State controls the dialog, menu, and animation progress.

**If it fails:** A missing browser API or event can affect an enhancement; login itself remains tied to the app auth flow. Lint reports effect-state and render-time date warnings here.

**Interviewer may ask:** Which effects synchronize with browser APIs? How would you avoid unnecessary state updates without changing the page?

### 6. Task filters and sorting â€” `client/src/lib/task-filters.ts`

**What and why:** Gives the task list one reusable place to apply project, assignee, priority, status, search, and sort choices.

**How it works:** It filters into a new array and sorts that result when the selected sort is not board position.

**If it fails:** Tasks may be omitted or ordered incorrectly; each filter compares a task field to the selected option.

**Interviewer may ask:** Why filter before sorting? Why does the function avoid sorting the original list?

### 7. Drag-and-drop ordering â€” `AppProvider.tsx`, `server/src/services/task-order.ts`

**What and why:** Preserves task order when cards move within or between board columns.

**How it works:** The client previews the move, computes a zero-based position, and saves via `PATCH /tasks/:id/move`. The server locks the project row, updates affected positions in a transaction, then returns changed positions.

**If it fails:** The client reports the error and reloads that project's tasks to restore server truth. Database uniqueness prevents duplicate column positions.

**Interviewer may ask:** Why use a transaction? Why temporarily move rows to negative positions before assigning final positions?

### 8. Socket updates â€” `client/src/context/AppProvider.tsx`, `server/src/socket/index.ts`

**What and why:** Keeps project and task views current when another user changes the board.

**How it works:** The client connects with its token and listens for task and membership events. The server authenticates the socket and joins it to user, admin, and project rooms.

**If it fails:** Connection errors are handled; a server disconnect triggers a session check. The REST API remains the source for reloads.

**Interviewer may ask:** How are socket permissions tied to REST permissions? Why must the effect disconnect its socket during cleanup?

### 9. Express middleware order â€” `server/src/app.ts`

**What and why:** Configures common security, request parsing, routes, not-found handling, and errors.

**How it works:** Helmet and CORS run first, JSON parsing precedes routes, and the not-found and error handlers come after routes so they can handle unmatched paths and thrown errors.

**If it fails:** Incorrect order can leave a route without parsed JSON or allow an error to escape the shared handler.

**Interviewer may ask:** Why must error middleware be registered after routes? What does `express.json` do?

### 10. Authentication and role middleware â€” `server/src/middleware/auth.ts`

**What and why:** Identifies the caller and blocks routes that need a specific role.

**How it works:** It reads a bearer token, asks the auth service to validate it against the database, attaches the user to the request, and `requireRole` checks the role.

**If it fails:** Missing or invalid tokens return 401; authenticated callers without a required role receive 403.

**Interviewer may ask:** What is the difference between authentication and authorization? Why does the server check roles even if the frontend hides admin pages?

### 11. Input validation â€” `server/src/validation/` and controllers

**What and why:** Rejects malformed or unexpected input before business logic or database operations.

**How it works:** Controllers parse route params, query strings, and bodies with Zod schemas. Invalid data becomes a consistent 400 response through error middleware.

**If it fails:** The request stops before the service runs; clients receive field-level details where available.

**Interviewer may ask:** Why validate on the server if forms validate in the browser? What does rejecting unknown fields prevent?

### 12. Service and controller responsibilities â€” `server/src/controllers/` and `server/src/services/`

**What and why:** Controllers translate HTTP input/output, while services contain reusable business rules and database operations.

**How it works:** A route applies middleware, calls a controller, and the controller parses input then calls a service. Services check access and use Prisma.

**If it fails:** Errors bubble to centralized middleware; business errors use `HttpError` helpers for clear status codes.

**Interviewer may ask:** Why not put all logic in route handlers? Which checks belong in a service rather than the UI?

### 13. Project and task access â€” `server/src/services/access.service.ts`, `task.service.ts`

**What and why:** Prevents users from reading or changing records outside their permissions.

**How it works:** Admins can access all projects; regular users need membership. Task edit and delete rights also check creator or assignee ownership. Hidden projects use 404 to avoid revealing their existence.

**If it fails:** Access checks reject with 403 or 404 before returning protected data; tests cover member, outsider, creator, and assignee cases.

**Interviewer may ask:** Why is client-side route protection insufficient? Why return 404 for an inaccessible project?

### 14. Passwords and token invalidation â€” `server/src/services/auth.service.ts`, `server/src/utils/jwt.ts`

**What and why:** Protects passwords and lets logout or account changes invalidate existing sessions.

**How it works:** bcrypt hashes passwords. JWTs use HS256 and include a user id and token version; each request checks the user and compares the version. Logout or security-sensitive changes increment that version.

**If it fails:** Invalid, expired, inactive, or outdated tokens are rejected as unauthorized. Unknown-email logins compare against a dummy hash to reduce timing differences.

**Interviewer may ask:** Why never store plaintext passwords? What does token versioning provide that signature validation alone does not?

### 15. Prisma schema, serializers, and migrations â€” `server/prisma/schema.prisma`, `server/src/utils/serializers.ts`

**What and why:** Describes relational data and creates safe API response shapes.

**How it works:** Prisma models users, projects, project membership, and tasks with foreign keys and deletion behavior. Serializers map database fields and enum names to DTOs while omitting sensitive user fields. Migrations record schema changes over time.

**If it fails:** Foreign-key and unique constraints reject invalid writes; centralized error handling maps common Prisma errors. Migrations must be applied before using a changed schema.

**Interviewer may ask:** What does a many-to-many join model represent? Why use a serializer? Why keep migration history?

## File-by-file simplification checklist

Scope: every TypeScript/TSX file under `client/src`, every TypeScript file under `server/src` (excluding generated Prisma client code), and the Prisma schema, migrations, seed, and server tests. Function names below are extracted from declarations; framework callbacks and JSX handlers are covered by each file responsibility. `SIMPLIFIED` means implementation changed for clarity or a behavior issue was fixed. `ALREADY SIMPLE` means reviewed and left intact because further change would not improve clarity or would risk behavior, UI, or safeguards.

| Status | File | Main responsibility | Declared functions (where present) |
|---|---|---|---|
| ALREADY SIMPLE | `client/src/api/auth.ts` | Frontend auth API requests and response types | `login`, `getMe`, `updateMe`, `logout` |
| ALREADY SIMPLE | `client/src/api/client.ts` | Frontend client API requests and response types | `errorMessage`, `getToken`, `setToken`, `setUnauthorizedHandler`, `json` |
| ALREADY SIMPLE | `client/src/api/projects.ts` | Frontend projects API requests and response types | `listProjects`, `getProject`, `createProject`, `updateProject`, `deleteProject`, `listMembers`, `addMember`, `removeMember` |
| ALREADY SIMPLE | `client/src/api/tasks.ts` | Frontend tasks API requests and response types | `listTasks`, `createTask`, `updateTask`, `changeStatus`, `moveTask`, `deleteTask` |
| ALREADY SIMPLE | `client/src/api/users.ts` | Frontend users API requests and response types | `listUsers`, `createUser`, `updateUser`, `changeRole`, `changeStatus` |
| ALREADY SIMPLE | `client/src/App.tsx` | App application entry point or configuration | `App` |
| REMOVED | `client/src/components/auth/ForgotPasswordDialog.tsx` | Unreferenced “coming soon” password reset placeholder; no implemented reset flow or API exists | `ForgotPasswordDialog` |
| ALREADY SIMPLE | `client/src/components/layout/AdminRoute.tsx` | Reusable AdminRoute interface component | `AdminRoute` |
| ALREADY SIMPLE | `client/src/components/layout/AppLayout.tsx` | Reusable AppLayout interface component | `AppLayout` |
| ALREADY SIMPLE | `client/src/components/projects/ProjectFormDialog.tsx` | Reusable ProjectFormDialog interface component | `ProjectFormDialog`, `ProjectForm`, `handleSubmit` |
| ALREADY SIMPLE | `client/src/components/shared/ConfirmDialog.tsx` | Reusable ConfirmDialog interface component | `ConfirmDialog` |
| ALREADY SIMPLE | `client/src/components/shared/EmptyState.tsx` | Reusable EmptyState interface component | `EmptyState` |
| ALREADY SIMPLE | `client/src/components/shared/ScrollReveal.tsx` | Reusable ScrollReveal interface component | `ScrollReveal` |
| ALREADY SIMPLE | `client/src/components/shared/UserAvatar.tsx` | Reusable UserAvatar interface component | `UserAvatar` |
| ALREADY SIMPLE | `client/src/components/task-board/AppSidebar.tsx` | Reusable AppSidebar interface component | `AppSidebar`, `isActive`, `renderItems` |
| ALREADY SIMPLE | `client/src/components/task-board/DashboardHeader.tsx` | Reusable DashboardHeader interface component | `DashboardHeader`, `handleSearch` |
| ALREADY SIMPLE | `client/src/components/task-board/NotificationsMenu.tsx` | Reusable NotificationsMenu interface component | `NotificationsMenu` |
| ALREADY SIMPLE | `client/src/components/task-board/ProjectOverview.tsx` | Reusable ProjectOverview interface component | `ProjectOverview`, `countByStatus` |
| ALREADY SIMPLE | `client/src/components/task-board/UserMenu.tsx` | Reusable UserMenu interface component | `UserMenu` |
| ALREADY SIMPLE | `client/src/components/tasks/KanbanBoard.tsx` | Reusable KanbanBoard interface component | `KanbanBoard`, `KanbanColumn`, `SortableTaskCard`, `handleDragStart`, `handleDragOver`, `handleDragEnd`, `handleDragCancel` |
| ALREADY SIMPLE | `client/src/components/tasks/TaskActionsMenu.tsx` | Reusable TaskActionsMenu interface component | `TaskActionsMenu` |
| ALREADY SIMPLE | `client/src/components/tasks/TaskCard.tsx` | Reusable TaskCard interface component | `TaskCard` |
| ALREADY SIMPLE | `client/src/components/tasks/TaskDetailsDialog.tsx` | Reusable TaskDetailsDialog interface component | `TaskDetailsDialog` |
| ALREADY SIMPLE | `client/src/components/tasks/TaskFiltersBar.tsx` | Reusable TaskFiltersBar interface component | `TaskFiltersBar` |
| ALREADY SIMPLE | `client/src/components/tasks/TaskFormDialog.tsx` | Reusable TaskFormDialog interface component | `TaskFormDialog`, `TaskForm`, `handleProjectChange`, `handleSubmit` |
| ALREADY SIMPLE | `client/src/components/tasks/TaskListTable.tsx` | Reusable TaskListTable interface component | `TaskListTable`, `changeStatus` |
| ALREADY SIMPLE | `client/src/components/ui/alert-dialog.tsx` | Reusable alert dialog UI primitive and styling | `AlertDialog`, `AlertDialogTrigger`, `AlertDialogPortal`, `AlertDialogOverlay`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogFooter`, `AlertDialogMedia`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogAction`, `AlertDialogCancel` |
| ALREADY SIMPLE | `client/src/components/ui/alert.tsx` | Reusable alert UI primitive and styling | `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction` |
| ALREADY SIMPLE | `client/src/components/ui/avatar.tsx` | Reusable avatar UI primitive and styling | `Avatar`, `AvatarImage`, `AvatarFallback`, `AvatarBadge`, `AvatarGroup`, `AvatarGroupCount` |
| ALREADY SIMPLE | `client/src/components/ui/badge.tsx` | Reusable badge UI primitive and styling | `Badge` |
| ALREADY SIMPLE | `client/src/components/ui/button.tsx` | Reusable button UI primitive and styling | `Button` |
| ALREADY SIMPLE | `client/src/components/ui/card.tsx` | Reusable card UI primitive and styling | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` |
| ALREADY SIMPLE | `client/src/components/ui/checkbox.tsx` | Reusable checkbox UI primitive and styling | `Checkbox` |
| ALREADY SIMPLE | `client/src/components/ui/dialog.tsx` | Reusable dialog UI primitive and styling | `Dialog`, `DialogTrigger`, `DialogPortal`, `DialogClose`, `DialogOverlay`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription` |
| ALREADY SIMPLE | `client/src/components/ui/dropdown-menu.tsx` | Reusable dropdown menu UI primitive and styling | `DropdownMenu`, `DropdownMenuPortal`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuShortcut`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent` |
| ALREADY SIMPLE | `client/src/components/ui/input.tsx` | Reusable input UI primitive and styling | `Input` |
| ALREADY SIMPLE | `client/src/components/ui/label.tsx` | Reusable label UI primitive and styling | `Label` |
| ALREADY SIMPLE | `client/src/components/ui/popover.tsx` | Reusable popover UI primitive and styling | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverAnchor`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription` |
| ALREADY SIMPLE | `client/src/components/ui/scroll-area.tsx` | Reusable scroll area UI primitive and styling | `ScrollArea`, `ScrollBar` |
| ALREADY SIMPLE | `client/src/components/ui/select.tsx` | Reusable select UI primitive and styling | `Select`, `SelectGroup`, `SelectValue`, `SelectTrigger`, `SelectContent`, `SelectLabel`, `SelectItem`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton` |
| ALREADY SIMPLE | `client/src/components/ui/separator.tsx` | Reusable separator UI primitive and styling | `Separator` |
| ALREADY SIMPLE | `client/src/components/ui/sheet.tsx` | Reusable sheet UI primitive and styling | `Sheet`, `SheetTrigger`, `SheetClose`, `SheetPortal`, `SheetOverlay`, `SheetContent`, `SheetHeader`, `SheetFooter`, `SheetTitle`, `SheetDescription` |
| ALREADY SIMPLE | `client/src/components/ui/sidebar.tsx` | Reusable sidebar UI primitive and styling | `useSidebar`, `SidebarProvider`, `Sidebar`, `SidebarTrigger`, `SidebarRail`, `SidebarInset`, `SidebarInput`, `SidebarHeader`, `SidebarFooter`, `SidebarSeparator`, `SidebarContent`, `SidebarGroup`, `SidebarGroupLabel`, `SidebarGroupAction`, `SidebarGroupContent`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`, `SidebarMenuAction`, `SidebarMenuBadge`, `SidebarMenuSkeleton`, `SidebarMenuSub`, `SidebarMenuSubItem`, `SidebarMenuSubButton`, `handleKeyDown` |
| ALREADY SIMPLE | `client/src/components/ui/skeleton.tsx` | Reusable skeleton UI primitive and styling | `Skeleton` |
| ALREADY SIMPLE | `client/src/components/ui/switch.tsx` | Reusable switch UI primitive and styling | `Switch` |
| ALREADY SIMPLE | `client/src/components/ui/table.tsx` | Reusable table UI primitive and styling | `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption` |
| ALREADY SIMPLE | `client/src/components/ui/tabs.tsx` | Reusable tabs UI primitive and styling | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` |
| ALREADY SIMPLE | `client/src/components/ui/textarea.tsx` | Reusable textarea UI primitive and styling | `Textarea` |
| ALREADY SIMPLE | `client/src/components/ui/tooltip.tsx` | Reusable tooltip UI primitive and styling | `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent` |
| ALREADY SIMPLE | `client/src/components/users/UserDetailsDialog.tsx` | Reusable UserDetailsDialog interface component | `UserDetailsDialog` |
| ALREADY SIMPLE | `client/src/components/users/UserFormDialog.tsx` | Reusable UserFormDialog interface component | `UserFormDialog`, `UserForm`, `handleSubmit` |
| ALREADY SIMPLE | `client/src/context/app-context.ts` | Shared application state and context access | `useApp` |
| SIMPLIFIED | `client/src/context/AppProvider.tsx` | Shared application state and context access | `isStatus`, `sortTasks`, `upsertTask`, `applyPositions`, `renumberProject`, `columnPosition`, `reorder`, `memberToUser`, `addUserIfMissing`, `loadUsersFromMembers`, `AppProvider`, `load`, `markOwn`, `isOwn`, `projectName`, `run`, `replaceUser`, `reloadProjectTasks` |
| SIMPLIFIED | `client/src/hooks/use-mobile.ts` | Responsive viewport hook | `useIsMobile`, `onChange` |
| ALREADY SIMPLE | `client/src/lib/format.ts` | Shared format helpers, options, or permissions | `formatDate`, `formatDateTime`, `getInitials`, `newId` |
| ALREADY SIMPLE | `client/src/lib/permissions.ts` | Shared permissions helpers, options, or permissions | — |
| SIMPLIFIED | `client/src/lib/task-filters.ts` | Shared task filters helpers, options, or permissions | `filterTasks` |
| ALREADY SIMPLE | `client/src/lib/task-options.ts` | Shared task options helpers, options, or permissions | — |
| ALREADY SIMPLE | `client/src/lib/utils.ts` | Shared utils helpers, options, or permissions | — |
| ALREADY SIMPLE | `client/src/lib/validation.ts` | Shared validation helpers, options, or permissions | `isValidEmail` |
| ALREADY SIMPLE | `client/src/main.tsx` | Main application entry point or configuration | — |
| ALREADY SIMPLE | `client/src/pages/DashboardPage.tsx` | Dashboardpage page UI and page-level interactions | `DashboardPage` |
| ALREADY SIMPLE | `client/src/pages/LandingPage.tsx` | Landingpage page UI and page-level interactions | `LandingPage`, `updateViewport`, `updateProgress`, `getProgress`, `handleLoginOpenChange`, `openLogin` |
| SIMPLIFIED | `client/src/pages/LoginPage.tsx` | Loginpage page UI and page-level interactions | `LoginPanel`, `LoginPage`, `handleSubmit` |
| ALREADY SIMPLE | `client/src/pages/ProfilePage.tsx` | Profilepage page UI and page-level interactions | `ProfilePage`, `ProfileContent`, `handleSubmit` |
| ALREADY SIMPLE | `client/src/pages/ProjectDetailsPage.tsx` | Projectdetailspage page UI and page-level interactions | `ProjectDetailsPage`, `handleAddMember` |
| ALREADY SIMPLE | `client/src/pages/ProjectsPage.tsx` | Projectspage page UI and page-level interactions | `ProjectsPage`, `openCreate`, `openEdit`, `openProject` |
| ALREADY SIMPLE | `client/src/pages/RolesPage.tsx` | Rolespage page UI and page-level interactions | `RolesPage` |
| SIMPLIFIED | `client/src/pages/TasksPage.tsx` | Taskspage page UI and page-level interactions | `TasksPage`, `openCreate`, `openEdit`, `clearAll`, `renderContent` |
| ALREADY SIMPLE | `client/src/pages/UsersPage.tsx` | Userspage page UI and page-level interactions | `UsersPage`, `openCreate`, `openEdit`, `changeRole` |
| ALREADY SIMPLE | `client/src/types/api.ts` | TypeScript api data contracts | — |
| ALREADY SIMPLE | `client/src/types/notification.ts` | TypeScript notification data contracts | — |
| ALREADY SIMPLE | `client/src/types/project.ts` | TypeScript project data contracts | — |
| ALREADY SIMPLE | `client/src/types/task.ts` | TypeScript task data contracts | — |
| ALREADY SIMPLE | `client/src/types/user.ts` | TypeScript user data contracts | — |
| ALREADY SIMPLE | `server/prisma/migrations/20261204000000_init/migration.sql` | Committed database migration history | — |
| ALREADY SIMPLE | `server/prisma/migrations/20261205000000_restore_task_due_date/migration.sql` | Committed database migration history | — |
| ALREADY SIMPLE | `server/prisma/migrations/migration_lock.toml` | Prisma migration provider lock | â€” |
| ALREADY SIMPLE | `server/prisma/schema.prisma` | Prisma database models, enums, and relationships | — |
| ALREADY SIMPLE | `server/src/app.ts` | App application entry point or configuration | — |
| ALREADY SIMPLE | `server/src/config.ts` | Config application entry point or configuration | `readPort`, `readRequired`, `readJwtSecret`, `readBcryptRounds` |
| ALREADY SIMPLE | `server/src/controllers/auth.controller.ts` | Auth Controller request parsing and response handling | `login`, `me`, `updateMe`, `logout` |
| ALREADY SIMPLE | `server/src/controllers/project.controller.ts` | Project Controller request parsing and response handling | `list`, `get`, `create`, `update`, `remove`, `listMembers`, `addMember`, `removeMember` |
| ALREADY SIMPLE | `server/src/controllers/task.controller.ts` | Task Controller request parsing and response handling | `list`, `get`, `create`, `update`, `assign`, `changeStatus`, `changePriority`, `move`, `remove` |
| ALREADY SIMPLE | `server/src/controllers/user.controller.ts` | User Controller request parsing and response handling | `list`, `get`, `create`, `update`, `updateRole`, `updateStatus`, `remove` |
| ALREADY SIMPLE | `server/src/lib/prisma.ts` | Shared prisma helpers, options, or permissions | `parseDatabaseUrl` |
| ALREADY SIMPLE | `server/src/middleware/auth.ts` | Auth request or error middleware | `requireRole`, `currentUser` |
| ALREADY SIMPLE | `server/src/middleware/errorHandler.ts` | Errorhandler request or error middleware | `toHttpError` |
| ALREADY SIMPLE | `server/src/routes/auth.ts` | Express auth route registration and middleware | — |
| ALREADY SIMPLE | `server/src/routes/health.ts` | Express health route registration and middleware | — |
| ALREADY SIMPLE | `server/src/routes/projects.ts` | Express projects route registration and middleware | — |
| ALREADY SIMPLE | `server/src/routes/tasks.ts` | Express tasks route registration and middleware | — |
| ALREADY SIMPLE | `server/src/routes/users.ts` | Express users route registration and middleware | — |
| ALREADY SIMPLE | `server/src/server.ts` | Server application entry point or configuration | `shutdown` |
| SIMPLIFIED | `server/src/services/access.service.ts` | Access Service business rules and database operations | `isProjectMember`, `assertProjectAccess`, `getAccessibleProjectIds`, `canEditTask`, `canDeleteTask`, `isAdmin` |
| SIMPLIFIED | `server/src/services/auth.service.ts` | Auth Service business rules and database operations | `hashPassword`, `getDummyHash`, `login`, `authenticateToken`, `logout`, `getCurrentUser`, `updateProfile` |
| SIMPLIFIED | `server/src/services/project.service.ts` | Project Service business rules and database operations | `assertProjectExists`, `listProjects`, `getProject`, `createProject`, `updateProject`, `deleteProject`, `listMembers`, `addMember`, `removeMember` |
| SIMPLIFIED | `server/src/services/task-order.ts` | Task Order business rules and database operations | `lockProject`, `getColumns`, `nextPosition`, `applyColumnOrder`, `relocateTask`, `compactColumn`, `table` |
| SIMPLIFIED | `server/src/services/task.service.ts` | Task Service business rules and database operations | `getAccessibleTask`, `assertValidAssignee`, `assertCanEdit`, `listTasks`, `getTask`, `createTask`, `applyTaskChanges`, `updateTask`, `assignTask`, `changePriority`, `changeStatus`, `moveTask`, `deleteTask` |
| ALREADY SIMPLE | `server/src/services/user.service.ts` | User Service business rules and database operations | `findUserOrThrow`, `assertEmailAvailable`, `assertNotSelf`, `assertAdminRemains`, `listUsers`, `getUser`, `createUser`, `updateUser`, `updateUserRole`, `setUserActive`, `deleteUser` |
| ALREADY SIMPLE | `server/src/socket/events.ts` | Socket.IO events authentication, rooms, or events | `setIo`, `toProject`, `emitTaskCreated`, `emitTaskUpdated`, `emitTaskDeleted`, `emitTaskAssigned`, `emitTaskStatusChanged`, `emitTaskReordered`, `emitMemberAdded`, `emitMemberRemoved`, `closeProjectRoom`, `disconnectUser` |
| ALREADY SIMPLE | `server/src/socket/index.ts` | Socket.IO index authentication, rooms, or events | `createSocketServer` |
| ALREADY SIMPLE | `server/src/types/api.ts` | TypeScript api data contracts | — |
| ALREADY SIMPLE | `server/src/types/auth.ts` | TypeScript auth data contracts | — |
| ALREADY SIMPLE | `server/src/types/express.d.ts` | TypeScript express d data contracts | — |
| ALREADY SIMPLE | `server/src/utils/httpError.ts` | Httperror serialization, token, or error helpers | `badRequest`, `unauthorized`, `forbidden`, `notFound`, `conflict` |
| ALREADY SIMPLE | `server/src/utils/jwt.ts` | Jwt serialization, token, or error helpers | `signToken`, `verifyToken`, `readBearerToken` |
| ALREADY SIMPLE | `server/src/utils/serializers.ts` | Serializers serialization, token, or error helpers | `toApiStatus`, `toDbStatus`, `toUserDto`, `toProjectDto`, `toProjectMemberDto`, `toTaskDto` |
| ALREADY SIMPLE | `server/src/validation/auth.schema.ts` | Auth Schema request validation schemas | — |
| ALREADY SIMPLE | `server/src/validation/common.ts` | Common request validation schemas | — |
| ALREADY SIMPLE | `server/src/validation/project.schema.ts` | Project Schema request validation schemas | — |
| ALREADY SIMPLE | `server/src/validation/task.schema.ts` | Task Schema request validation schemas | — |
| ALREADY SIMPLE | `server/src/validation/user.schema.ts` | User Schema request validation schemas | — |
| ALREADY SIMPLE | `server/tests/auth.test.ts` | Auth Test integration test coverage or test setup | — |
| ALREADY SIMPLE | `server/tests/globalSetup.ts` | Globalsetup integration test coverage or test setup | `setup` |
| ALREADY SIMPLE | `server/tests/helpers.ts` | Helpers integration test coverage or test setup | `resetDatabase`, `createUser`, `createProject`, `createTask`, `columnIds`, `api`, `auth` |
| ALREADY SIMPLE | `server/tests/ordering.test.ts` | Ordering Test integration test coverage or test setup | `setup`, `move` |
| ALREADY SIMPLE | `server/tests/projects.test.ts` | Projects Test integration test coverage or test setup | `add` |
| ALREADY SIMPLE | `server/tests/setupEnv.ts` | Setupenv integration test coverage or test setup | — |
| ALREADY SIMPLE | `server/tests/socket.test.ts` | Socket Test integration test coverage or test setup | `open`, `connected`, `receives`, `api` |
| ALREADY SIMPLE | `server/tests/tasks.test.ts` | Tasks Test integration test coverage or test setup | `setup`, `titles` |
| ALREADY SIMPLE | `server/tests/testDatabase.ts` | Testdatabase integration test coverage or test setup | `getTestDatabaseUrls` |
| ALREADY SIMPLE | `server/tests/users.test.ts` | Users Test integration test coverage or test setup | — |

### Refactor completion

### Cleanup completion (2026-12-05)

- Files in repository inventory inspected: 140 (excluding `node_modules`, generated Prisma client, and build output).
- Unnecessary files removed: 1 (`ForgotPasswordDialog.tsx`).
- Unused functions, components, dependencies, and duplicate implementations removed: 0 beyond the component file above.
- Debugging code removed: 0; remaining server console output is operational startup/shutdown and seed status/error reporting.
- Files modified: `INTERVIEW_READINESS.md`.
- Files deleted: `client/src/components/auth/ForgotPasswordDialog.tsx`.
- Dependencies removed: none; declared packages are referenced by source, config, build, or scripts.
- Database models, fields, migrations, API endpoints, assets, routes, and test files retained as required or because their runtime/historical role remains relevant.
- Blocked: full test execution; Vitest global setup's `prisma migrate deploy` failed with an opaque schema engine error against the configured test schema before tests ran.
- No other confirmed safe deletion candidates found. Optional demo seeding and its corresponding login shortcuts are documented features and were retained.


- Relevant files found and inspected: 123.
- Source files simplified: 10.
- Files left as `ALREADY SIMPLE`: 113.
- Files blocked: 0.
- Files removed: none.
- Dependencies removed: none.
- API endpoints, database structure, and migrations changed: none.
- UI styling changed: none. The pre-existing edit in `client/src/pages/LandingPage.tsx` was preserved and is not counted as a simplification.

Modified source files:

- `client/src/context/AppProvider.tsx`
- `client/src/hooks/use-mobile.ts`
- `client/src/lib/task-filters.ts`
- `client/src/pages/LoginPage.tsx`
- `client/src/pages/TasksPage.tsx`
- `server/src/services/access.service.ts`
- `server/src/services/auth.service.ts`
- `server/src/services/project.service.ts`
- `server/src/services/task-order.ts`
- `server/src/services/task.service.ts`

The original `INTERVIEW_READINESS.md` audit and interview guide remains the reference for the 15 code topics. The most involved code still present is the task ordering transaction, because it locks a project and preserves a unique gap-free position per status column; task update handling, because it coordinates authorization, transactions, and socket events; and the provider's live task reordering, because it supports drag previews, rollback, and concurrent socket changes. The user service also keeps transactions to ensure an active administrator remains. These safeguards and real-time behaviors were retained.

Latest verification: client build passed; server typecheck, lint, build, Prisma validation, and schema diff passed. Client lint completed with warnings in UI primitives, `ScrollReveal`, and `LandingPage`; no lint rules were changed. Tests did not reach test execution: the Vitest global setup's `npx prisma migrate deploy` failed with a schema engine error against the configured isolated `test` schema and exposed no underlying cause. No database reset was run.
