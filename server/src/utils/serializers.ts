import type { Project, ProjectMember, Task, User } from "../generated/prisma/client";
import type { ProjectDto, ProjectMemberDto, TaskDto, TaskStatus, UserDto } from "../types/api";

// The database enum is `in_progress`, the API uses `in-progress`.
export function toApiStatus(status: Task["status"]): TaskStatus {
  if (status === "in_progress") return "in-progress";
  return status;
}

export function toDbStatus(status: TaskStatus): Task["status"] {
  if (status === "in-progress") return "in_progress";
  return status;
}

// passwordHash and tokenVersion are never sent to the client.
export function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function toProjectDto(project: Project & { members: { userId: string }[] }): ProjectDto {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    memberIds: project.members.map((member) => member.userId),
    createdById: project.createdById,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

export function toProjectMemberDto(member: ProjectMember & { user: User }): ProjectMemberDto {
  return {
    id: member.user.id,
    name: member.user.name,
    email: member.user.email,
    role: member.user.role,
    isActive: member.user.isActive,
    joinedAt: member.joinedAt.toISOString(),
  };
}

export function toTaskDto(task: Task): TaskDto {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: toApiStatus(task.status),
    priority: task.priority,
    // "YYYY-MM-DD"
    dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : null,
    assigneeId: task.assignedToId,
    projectId: task.projectId,
    createdById: task.createdById,
    position: task.position,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}
