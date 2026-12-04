import type { Server } from "socket.io";
import type { ProjectMemberDto, TaskDto, TaskPositionDto, TaskStatus } from "../types/api";
import type { AuthUser } from "../types/auth";

// Event names and payloads shared by the server and the frontend.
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

// The client does not send events; rooms are managed by the server.
export type ClientToServerEvents = Record<string, never>;

export interface SocketData {
  user: AuthUser;
}

export type IoServer = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;

export const rooms = {
  admins: "admins",
  user: (userId: string) => `user:${userId}`,
  project: (projectId: string) => `project:${projectId}`,
};

let io: IoServer | null = null;

/** Called once by the socket setup. Without it (e.g. in tests) emits are no-ops. */
export function setIo(server: IoServer | null) {
  io = server;
}

// Admins can see every project, so they get every project event.
function toProject(projectId: string) {
  return io?.to([rooms.project(projectId), rooms.admins]);
}

export function emitTaskCreated(task: TaskDto) {
  toProject(task.projectId)?.emit("task:created", { task });
}

export function emitTaskUpdated(task: TaskDto) {
  toProject(task.projectId)?.emit("task:updated", { task });
}

export function emitTaskDeleted(taskId: string, projectId: string) {
  toProject(projectId)?.emit("task:deleted", { taskId, projectId });
}

export function emitTaskAssigned(task: TaskDto, previousAssigneeId: string | null) {
  toProject(task.projectId)?.emit("task:assigned", { task, previousAssigneeId });
}

export function emitTaskStatusChanged(task: TaskDto, previousStatus: TaskStatus) {
  toProject(task.projectId)?.emit("task:status_changed", { task, previousStatus });
}

export function emitTaskReordered(projectId: string, tasks: TaskPositionDto[]) {
  if (tasks.length === 0) return;
  toProject(projectId)?.emit("task:reordered", { projectId, tasks });
}

export function emitMemberAdded(projectId: string, member: ProjectMemberDto) {
  if (!io) return;
  // Subscribe the new member's open connections before announcing it.
  io.in(rooms.user(member.id)).socketsJoin(rooms.project(projectId));
  io.to([rooms.project(projectId), rooms.admins]).emit("project:member_added", { projectId, member });
}

export function emitMemberRemoved(projectId: string, userId: string) {
  if (!io) return;
  io.to([rooms.project(projectId), rooms.admins, rooms.user(userId)]).emit("project:member_removed", {
    projectId,
    userId,
  });
  io.in(rooms.user(userId)).socketsLeave(rooms.project(projectId));
}

/** Removes every socket from a deleted project's room. */
export function closeProjectRoom(projectId: string) {
  io?.in(rooms.project(projectId)).socketsLeave(rooms.project(projectId));
}

/** Disconnects all sockets of a user (logout, deactivation, role change, deletion). */
export function disconnectUser(userId: string) {
  io?.in(rooms.user(userId)).disconnectSockets(true);
}
