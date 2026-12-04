import { prisma } from "../lib/prisma";
import {
  closeProjectRoom,
  emitMemberAdded,
  emitMemberRemoved,
  emitTaskAssigned,
} from "../socket/events";
import type { ProjectDto, ProjectMemberDto } from "../types/api";
import type { AuthUser } from "../types/auth";
import { badRequest, conflict, notFound } from "../utils/httpError";
import { toProjectDto, toProjectMemberDto, toTaskDto } from "../utils/serializers";
import { assertProjectAccess, isAdmin } from "./access.service";

const withMemberIds = { members: { select: { userId: true }, orderBy: { joinedAt: "asc" } } } as const;

async function assertProjectExists(id: string) {
  const project = await prisma.project.findUnique({ where: { id }, select: { id: true } });
  if (!project) throw notFound("Project not found");
}

export async function listProjects(user: AuthUser): Promise<ProjectDto[]> {
  const projects = await prisma.project.findMany({
    where: isAdmin(user) ? {} : { members: { some: { userId: user.id } } },
    include: withMemberIds,
    orderBy: { createdAt: "asc" },
  });
  return projects.map(toProjectDto);
}

export async function getProject(user: AuthUser, id: string): Promise<ProjectDto> {
  await assertProjectAccess(user, id);
  const project = await prisma.project.findUniqueOrThrow({ where: { id }, include: withMemberIds });
  return toProjectDto(project);
}

/** The creator is added as the first member, like in the frontend. */
export async function createProject(
  actor: AuthUser,
  input: { name: string; description: string },
): Promise<ProjectDto> {
  const project = await prisma.project.create({
    data: {
      name: input.name,
      description: input.description,
      createdById: actor.id,
      members: { create: { userId: actor.id } },
    },
    include: withMemberIds,
  });
  return toProjectDto(project);
}

export async function updateProject(id: string, input: { name?: string; description?: string }): Promise<ProjectDto> {
  await assertProjectExists(id);
  const project = await prisma.project.update({ where: { id }, data: input, include: withMemberIds });
  return toProjectDto(project);
}

/** Deletes the project with its tasks and memberships (cascade). */
export async function deleteProject(id: string): Promise<void> {
  await assertProjectExists(id);
  await prisma.project.delete({ where: { id } });
  closeProjectRoom(id);
}

export async function listMembers(user: AuthUser, projectId: string): Promise<ProjectMemberDto[]> {
  await assertProjectAccess(user, projectId);
  const members = await prisma.projectMember.findMany({
    where: { projectId },
    include: { user: true },
    orderBy: { joinedAt: "asc" },
  });
  return members.map(toProjectMemberDto);
}

export async function addMember(projectId: string, userId: string): Promise<ProjectMemberDto> {
  await assertProjectExists(projectId);

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw notFound("User not found");
  if (!user.isActive) throw badRequest("Inactive users cannot be added to a project");

  const existing = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    select: { id: true },
  });
  if (existing) throw conflict("User is already a member of this project");

  const member = await prisma.projectMember.create({ data: { projectId, userId }, include: { user: true } });
  const dto = toProjectMemberDto(member);
  emitMemberAdded(projectId, dto);
  return dto;
}

/** Removing a member also unassigns their tasks in that project. */
export async function removeMember(projectId: string, userId: string): Promise<void> {
  await assertProjectExists(projectId);

  const unassignedTasks = await prisma.$transaction(async (tx) => {
    const { count } = await tx.projectMember.deleteMany({ where: { projectId, userId } });
    if (count === 0) throw notFound("User is not a member of this project");

    const tasks = await tx.task.findMany({ where: { projectId, assignedToId: userId }, select: { id: true } });
    await tx.task.updateMany({ where: { projectId, assignedToId: userId }, data: { assignedToId: null } });
    return tx.task.findMany({ where: { id: { in: tasks.map((task) => task.id) } } });
  });

  emitMemberRemoved(projectId, userId);
  for (const task of unassignedTasks) {
    emitTaskAssigned(toTaskDto(task), userId);
  }
}
