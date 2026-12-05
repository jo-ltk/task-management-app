import { prisma } from "../lib/prisma";
import type { AuthUser } from "../types/auth";
import { notFound } from "../utils/httpError";

// Admins can see every project. Normal users only see projects they are a member of.

export function isAdmin(user: AuthUser) {
  return user.role === "admin";
}

// Throws 404 (not 403) so users can't find out which projects exist.
export async function assertProjectAccess(user: AuthUser, projectId: string) {
  if (isAdmin(user)) {
    const project = await prisma.project.findUnique({ where: { id: projectId }, select: { id: true } });
    if (!project) throw notFound("Project not found");
    return;
  }

  const member = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: user.id } },
    select: { id: true },
  });
  if (!member) throw notFound("Project not found");
}

// Returns null for admins, which means "all projects".
export async function getAccessibleProjectIds(user: AuthUser) {
  if (isAdmin(user)) return null;

  const memberships = await prisma.projectMember.findMany({
    where: { userId: user.id },
    select: { projectId: true },
  });
  return memberships.map((m) => m.projectId);
}
