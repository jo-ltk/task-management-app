import type { Server } from "socket.io";
import type { ProjectMemberDto, TaskDto, TaskPositionDto, TaskStatus } from "../types/api";
import type { AuthUser } from "../types/auth";

// Events the server sends. The client never sends events, the server puts sockets in rooms.
export interface ServerToClientEvents {
  "task:created": (payload: { task: TaskDto }) => void;
  "task:updated": (payload: { task: TaskDto }) => void;
  "task:deleted": (payload: { taskId: string; projectId: string }) => void;
  "task:assigned": (payload: { task: TaskDto; previousAssigneeId: string | null }) => void;
  "task:status_changed": (payload: { task: TaskDto; previousStatus: TaskStatus }) => void;
  "task:reordered": (payload: { projectId: string; tasks: TaskPositionDto[] }) => void;
  "project:member_added": (payload: { projectId: string; member: ProjectMemberDto }) => void;
  "project:member_removed": (payload: { projectId: string; userId: string }) => void;
}

export type IoServer = Server<Record<string, never>, ServerToClientEvents, Record<string, never>, { user: AuthUser }>;

// Room names
export const ADMINS_ROOM = "admins";
export const userRoom = (userId: string) => `user:${userId}`;
export const projectRoom = (projectId: string) => `project:${projectId}`;

// Set by the socket setup. In tests it can be null, then nothing is sent.
let io: IoServer | null = null;

export function setIo(server: IoServer | null) {
  io = server;
}

// Admins see every project, so they get every project event too.
function sendToProject(projectId: string) {
  return io?.to([projectRoom(projectId), ADMINS_ROOM]);
}

export function emitTaskCreated(task: TaskDto) {
  sendToProject(task.projectId)?.emit("task:created", { task });
}

export function emitTaskUpdated(task: TaskDto) {
  sendToProject(task.projectId)?.emit("task:updated", { task });
}

export function emitTaskDeleted(taskId: string, projectId: string) {
  sendToProject(projectId)?.emit("task:deleted", { taskId, projectId });
}

export function emitTaskAssigned(task: TaskDto, previousAssigneeId: string | null) {
  sendToProject(task.projectId)?.emit("task:assigned", { task, previousAssigneeId });
}

export function emitTaskStatusChanged(task: TaskDto, previousStatus: TaskStatus) {
  sendToProject(task.projectId)?.emit("task:status_changed", { task, previousStatus });
}

export function emitTaskReordered(projectId: string, tasks: TaskPositionDto[]) {
  if (tasks.length === 0) return;
  sendToProject(projectId)?.emit("task:reordered", { projectId, tasks });
}

export function emitMemberAdded(projectId: string, member: ProjectMemberDto) {
  if (!io) return;
  // Add the new member's open sockets to the room first, so they get this event too.
  io.in(userRoom(member.id)).socketsJoin(projectRoom(projectId));
  io.to([projectRoom(projectId), ADMINS_ROOM]).emit("project:member_added", { projectId, member });
}

export function emitMemberRemoved(projectId: string, userId: string) {
  if (!io) return;
  const payload = { projectId, userId };
  io.to([projectRoom(projectId), ADMINS_ROOM, userRoom(userId)]).emit("project:member_removed", payload);
  io.in(userRoom(userId)).socketsLeave(projectRoom(projectId));
}

// Called after a project is deleted.
export function closeProjectRoom(projectId: string) {
  io?.in(projectRoom(projectId)).socketsLeave(projectRoom(projectId));
}

// Used on logout, deactivation, role change, password change and deletion.
export function disconnectUser(userId: string) {
  io?.in(userRoom(userId)).disconnectSockets(true);
}
