import { prisma, type TransactionClient } from "../lib/prisma";
import { disconnectUser } from "../socket/events";
import type { Role, UserDto } from "../types/api";
import type { AuthUser } from "../types/auth";
import { badRequest, conflict, notFound } from "../utils/httpError";
import { toUserDto } from "../utils/serializers";
import { hashPassword } from "./auth.service";

async function findUserOrThrow(id: string, db: TransactionClient | typeof prisma = prisma) {
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw notFound("User not found");
  return user;
}

async function assertEmailAvailable(email: string, exceptUserId?: string) {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing && existing.id !== exceptUserId) throw conflict("A user with this email already exists");
}

// Admins cannot change their own role, deactivate or delete themselves,
// so there is always at least one admin who can manage the system.
function assertNotSelf(actor: AuthUser, targetId: string, action: string) {
  if (actor.id === targetId) throw badRequest(`You cannot ${action} your own account`);
}

async function assertAdminRemains(tx: TransactionClient) {
  const admins = await tx.user.count({ where: { role: "admin", isActive: true } });
  if (admins === 0) throw badRequest("At least one active admin is required");
}

export async function listUsers(): Promise<UserDto[]> {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  return users.map(toUserDto);
}

export async function getUser(id: string): Promise<UserDto> {
  return toUserDto(await findUserOrThrow(id));
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  role: Role;
}): Promise<UserDto> {
  await assertEmailAvailable(input.email);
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

export async function updateUser(
  id: string,
  input: { name?: string; email?: string; password?: string },
): Promise<UserDto> {
  await findUserOrThrow(id);
  if (input.email) await assertEmailAvailable(input.email, id);

  const user = await prisma.user.update({
    where: { id },
    data: {
      name: input.name,
      email: input.email,
      // A password change signs the user out everywhere.
      ...(input.password && {
        passwordHash: await hashPassword(input.password),
        tokenVersion: { increment: 1 },
      }),
    },
  });
  if (input.password) disconnectUser(id);
  return toUserDto(user);
}

export async function updateUserRole(actor: AuthUser, id: string, role: Role): Promise<UserDto> {
  assertNotSelf(actor, id, "change the role of");

  const user = await prisma.$transaction(async (tx) => {
    const target = await findUserOrThrow(id, tx);
    if (target.role === role) return target;
    const updated = await tx.user.update({
      where: { id },
      // New role means new permissions: old tokens must not keep the old ones.
      data: { role, tokenVersion: { increment: 1 } },
    });
    await assertAdminRemains(tx);
    return updated;
  });

  disconnectUser(id);
  return toUserDto(user);
}

export async function setUserActive(actor: AuthUser, id: string, isActive: boolean): Promise<UserDto> {
  assertNotSelf(actor, id, isActive ? "activate" : "deactivate");

  const user = await prisma.$transaction(async (tx) => {
    const target = await findUserOrThrow(id, tx);
    if (target.isActive === isActive) return target;
    const updated = await tx.user.update({
      where: { id },
      data: { isActive, ...(!isActive && { tokenVersion: { increment: 1 } }) },
    });
    await assertAdminRemains(tx);
    return updated;
  });

  if (!isActive) disconnectUser(id);
  return toUserDto(user);
}

/**
 * Deletes a user. Their memberships are removed; tasks and projects they
 * created or were assigned stay, with the user reference set to null.
 */
export async function deleteUser(actor: AuthUser, id: string): Promise<void> {
  assertNotSelf(actor, id, "delete");

  await prisma.$transaction(async (tx) => {
    await findUserOrThrow(id, tx);
    await tx.user.delete({ where: { id } });
    await assertAdminRemains(tx);
  });

  disconnectUser(id);
}
