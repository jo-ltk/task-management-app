import { prisma, type TransactionClient } from "../lib/prisma";
import { disconnectUser } from "../socket/events";
import type { Role } from "../types/api";
import type { AuthUser } from "../types/auth";
import { badRequest, conflict, notFound } from "../utils/httpError";
import { toUserDto } from "../utils/serializers";
import { hashPassword } from "./auth.service";

// Admins can't change their own role, deactivate or delete themselves, and every
// change that could remove an admin checks that at least one active admin is left.

function checkNotSelf(actor: AuthUser, targetId: string, action: string) {
  if (actor.id === targetId) throw badRequest(`You cannot ${action} your own account`);
}

async function checkAdminLeft(tx: TransactionClient) {
  const admins = await tx.user.count({ where: { role: "admin", isActive: true } });
  if (admins === 0) throw badRequest("At least one active admin is required");
}

async function checkEmailFree(email: string, userId?: string) {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing && existing.id !== userId) throw conflict("A user with this email already exists");
}

export async function listUsers() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  return users.map(toUserDto);
}

export async function getUser(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw notFound("User not found");
  return toUserDto(user);
}

export async function createUser(input: { name: string; email: string; password: string; role: Role }) {
  await checkEmailFree(input.email);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      role: input.role,
      passwordHash: await hashPassword(input.password),
    },
  });
  return toUserDto(user);
}

export async function updateUser(id: string, input: { name?: string; email?: string; password?: string }) {
  await getUser(id);
  if (input.email) await checkEmailFree(input.email, id);

  if (!input.password) {
    const user = await prisma.user.update({ where: { id }, data: { name: input.name, email: input.email } });
    return toUserDto(user);
  }

  // A new password signs the user out everywhere.
  const user = await prisma.user.update({
    where: { id },
    data: {
      name: input.name,
      email: input.email,
      passwordHash: await hashPassword(input.password),
      tokenVersion: { increment: 1 },
    },
  });
  disconnectUser(id);
  return toUserDto(user);
}

export async function updateUserRole(actor: AuthUser, id: string, role: Role) {
  checkNotSelf(actor, id, "change the role of");

  const user = await prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { id } });
    if (!target) throw notFound("User not found");
    if (target.role === role) return target;

    // Bump tokenVersion so old tokens don't keep the old role.
    const updated = await tx.user.update({ where: { id }, data: { role, tokenVersion: { increment: 1 } } });
    await checkAdminLeft(tx);
    return updated;
  });

  disconnectUser(id);
  return toUserDto(user);
}

export async function setUserActive(actor: AuthUser, id: string, isActive: boolean) {
  checkNotSelf(actor, id, isActive ? "activate" : "deactivate");

  const user = await prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { id } });
    if (!target) throw notFound("User not found");
    if (target.isActive === isActive) return target;

    const updated = await tx.user.update({
      where: { id },
      data: isActive ? { isActive } : { isActive, tokenVersion: { increment: 1 } },
    });
    await checkAdminLeft(tx);
    return updated;
  });

  if (!isActive) disconnectUser(id);
  return toUserDto(user);
}

// Memberships are deleted with the user. Their tasks and projects stay, with the
// user reference set to null by the database.
export async function deleteUser(actor: AuthUser, id: string) {
  checkNotSelf(actor, id, "delete");

  await prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { id }, select: { id: true } });
    if (!target) throw notFound("User not found");

    await tx.user.delete({ where: { id } });
    await checkAdminLeft(tx);
  });

  disconnectUser(id);
}
