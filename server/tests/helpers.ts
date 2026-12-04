import bcrypt from "bcryptjs";
import request from "supertest";
import app from "../src/app";
import { dbSchema, prisma } from "../src/lib/prisma";
import type { Role } from "../src/types/api";
import { toDbStatus } from "../src/utils/serializers";
import { signToken } from "../src/utils/jwt";

export const api = () => request(app);

export const PASSWORD = "password123";
let passwordHash: string | null = null;

export async function resetDatabase() {
  if (dbSchema === "public") throw new Error("Refusing to reset the public schema");
  await prisma.$executeRawUnsafe(
    `TRUNCATE "${dbSchema}"."tasks", "${dbSchema}"."project_members", "${dbSchema}"."projects", "${dbSchema}"."users" CASCADE`,
  );
}

let counter = 0;

export async function createUser(options: { role?: Role; isActive?: boolean; name?: string } = {}) {
  passwordHash ??= await bcrypt.hash(PASSWORD, 4);
  counter += 1;
  const user = await prisma.user.create({
    data: {
      name: options.name ?? `User ${counter}`,
      email: `user${counter}-${Date.now()}@example.com`,
      role: options.role ?? "user",
      isActive: options.isActive ?? true,
      passwordHash,
    },
  });
  return { ...user, token: signToken(user.id, user.tokenVersion) };
}

export const auth = (user: { token: string }) => ({ Authorization: `Bearer ${user.token}` });

export async function createProject(memberIds: string[], name = "Project") {
  return prisma.project.create({
    data: { name, members: { create: memberIds.map((userId) => ({ userId })) } },
  });
}

/** Creates tasks directly in the database, appended to their column. */
export async function createTask(
  projectId: string,
  data: {
    title?: string;
    status?: "todo" | "in-progress" | "completed";
    createdById?: string;
    assignedToId?: string | null;
    description?: string;
    priority?: "low" | "medium" | "high";
  } = {},
) {
  const status = toDbStatus(data.status ?? "todo");
  const position = await prisma.task.count({ where: { projectId, status } });
  return prisma.task.create({
    data: {
      title: data.title ?? `Task ${position}`,
      description: data.description ?? "",
      priority: data.priority ?? "medium",
      projectId,
      status,
      position,
      createdById: data.createdById ?? null,
      assignedToId: data.assignedToId ?? null,
    },
  });
}

/** Task ids of a column in position order, and a check that positions are 0..n-1. */
export async function columnIds(projectId: string, status: "todo" | "in-progress" | "completed") {
  const tasks = await prisma.task.findMany({
    where: { projectId, status: toDbStatus(status) },
    orderBy: { position: "asc" },
  });
  tasks.forEach((task, index) => {
    if (task.position !== index) {
      throw new Error(`Column ${status} has a gap or duplicate at index ${index} (position ${task.position})`);
    }
  });
  return tasks.map((task) => task.id);
}
