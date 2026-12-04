import type { Project, ProjectMember, Task, User } from "../generated/prisma/client";
import type { ProjectDto, ProjectMemberDto, TaskDto, TaskStatus, UserDto } from "../types/api";

// The database enum uses `in_progress` (a valid identifier); the API uses `in-progress`.
type DbTaskStatus = Task["status"];

export function toApiStatus(status: DbTaskStatus): TaskStatus {
  return status === "in_progress" ? "in-progress" : status;
}

export function toDbStatus(status: TaskStatus): DbTaskStatus {
  return status === "in-progress" ? "in_progress" : status;
}

/** Never includes passwordHash or tokenVersion. */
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

export function toProjectDto(project: Project & { members: Pick<ProjectMember, "userId">[] }): ProjectDto {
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
    dueDate: task.dueDate?.toISOString().slice(0, 10) ?? null,
    assigneeId: task.assignedToId,
    projectId: task.projectId,
    createdById: task.createdById,
    position: task.position,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}
