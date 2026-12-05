import type { Task } from "../generated/prisma/client";
import { prisma, type TransactionClient } from "../lib/prisma";
import type { AuthUser } from "../types/auth";
import { notFound } from "../utils/httpError";

// Permission rules in one place.
//
// Admin: full access to every project and task.
// User:  only projects they are a member of. Inside those projects they can
//        view all tasks, create tasks, move tasks (status and order), and edit
//        tasks they created or are assigned to. Only the task creator can
//        delete a task.

type Db = TransactionClient | typeof prisma;

export const isAdmin = (user: AuthUser) => user.role === "admin";

export async function isProjectMember(projectId: string, userId: string, db: Db = prisma): Promise<boolean> {
  const member = await db.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
    select: { id: true },
  });
  return member !== null;
}

/**
 * Throws 404 when the project does not exist or the user cannot see it.
 * 404 (not 403) is used so users cannot discover projects they are not in.
 */
export async function assertProjectAccess(user: AuthUser, projectId: string, db: Db = prisma): Promise<void> {
  let allowed = false

  if (isAdmin(user)) {
    const project = await db.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    })
    allowed = project !== null
  } else {
    allowed = await isProjectMember(projectId, user.id, db)
  }

  if (!allowed) throw notFound("Project not found");
}

/** Project ids the user can access, or null for "all projects" (admin). */
export async function getAccessibleProjectIds(user: AuthUser): Promise<string[] | null> {
  if (isAdmin(user)) return null;
  const memberships = await prisma.projectMember.findMany({
    where: { userId: user.id },
    select: { projectId: true },
  });
  return memberships.map((membership) => membership.projectId);
}

type TaskOwnership = Pick<Task, "createdById" | "assignedToId">;

export function canEditTask(user: AuthUser, task: TaskOwnership): boolean {
  return isAdmin(user) || task.createdById === user.id || task.assignedToId === user.id;
}

export function canDeleteTask(user: AuthUser, task: TaskOwnership): boolean {
  return isAdmin(user) || task.createdById === user.id;
}
