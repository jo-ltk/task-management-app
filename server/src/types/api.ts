// Response shapes sent to the client. They match the frontend types in
// client/src/types so the UI can switch from mock data with few changes.

export type Role = "admin" | "user";
export type TaskStatus = "todo" | "in-progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";

export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDto {
  id: string;
  name: string;
  description: string;
  memberIds: string[];
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMemberDto {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  joinedAt: string;
}

export interface TaskDto {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  assigneeId: string | null;
  projectId: string;
  createdById: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}

/** Position of one task after a reorder, sent in `task:reordered` events. */
export interface TaskPositionDto {
  id: string;
  status: TaskStatus;
  position: number;
}
