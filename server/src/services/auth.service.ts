import bcrypt from "bcryptjs";
import { config } from "../config";
import { prisma } from "../lib/prisma";
import { disconnectUser } from "../socket/events";
import type { UserDto } from "../types/api";
import type { AuthUser } from "../types/auth";
import { conflict, forbidden, unauthorized } from "../utils/httpError";
import { signToken, verifyToken } from "../utils/jwt";
import { toUserDto } from "../utils/serializers";

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, config.bcryptRounds);
}

// Compared against when the email is unknown, so a failed login takes the
// same time whether or not the account exists.
let dummyHash: string | null = null;
async function getDummyHash() {
  if (dummyHash === null) {
    dummyHash = await bcrypt.hash("dummy-password-for-timing", config.bcryptRounds);
  }

  return dummyHash;
}

export async function login(email: string, password: string): Promise<{ token: string; user: UserDto }> {
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? (await getDummyHash()));

  if (!user || !passwordMatches) {
    throw unauthorized("Invalid email or password");
  }
  if (!user.isActive) {
    throw forbidden("This account has been deactivated");
  }

  return { token: signToken(user.id, user.tokenVersion), user: toUserDto(user) };
}

/**
 * Checks a JWT and loads the current user from the database, so role changes,
 * deactivation and logout take effect immediately.
 */
export async function authenticateToken(token: string): Promise<AuthUser | null> {
  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({ where: { id: payload.sub } }).catch(() => null);
  if (!user || !user.isActive || user.tokenVersion !== payload.ver) return null;

  return { id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive };
}

/** Invalidates every token issued to the user and closes their sockets. */
export async function logout(userId: string): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { tokenVersion: { increment: 1 } } });
  disconnectUser(userId);
}

export async function getCurrentUser(userId: string): Promise<UserDto> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw unauthorized();
  return toUserDto(user);
}

export async function updateProfile(userId: string, changes: { name?: string; email?: string }): Promise<UserDto> {
  if (changes.email) {
    const existing = await prisma.user.findUnique({ where: { email: changes.email }, select: { id: true } });
    if (existing && existing.id !== userId) throw conflict("A user with this email already exists");
  }
  const user = await prisma.user.update({ where: { id: userId }, data: changes });
  return toUserDto(user);
}
