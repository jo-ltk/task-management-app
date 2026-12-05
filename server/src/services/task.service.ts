import type { z } from "zod";
import type { Prisma } from "../generated/prisma/client";
import { prisma, type TransactionClient } from "../lib/prisma";
import * as events from "../socket/events";
import type { TaskPositionDto, TaskPriority, TaskStatus } from "../types/api";
import type { AuthUser } from "../types/auth";
import { badRequest, forbidden, notFound } from "../utils/httpError";
import { toApiStatus, toDbStatus, toTaskDto } from "../utils/serializers";
import { assertProjectAccess, getAccessibleProjectIds, isAdmin } from "./access.service";
import { compactColumn, lockProject, nextPosition, relocateTask } from "./task-order";
import type { createTaskSchema, listTasksQuerySchema, updateTaskSchema } from "../validation/task.schema";

type TaskFilters = z.infer<typeof listTasksQuerySchema>;
type NewTask = z.infer<typeof createTaskSchema>;
type TaskChanges = z.infer<typeof updateTaskSchema>;

function toDate(day: string | null) {
  return day ? new Date(`${day}T00:00:00.000Z`) : null;
}

// Returns 404 for tasks in projects the user can't see, same as a missing task.
async function findTask(user: AuthUser, id: string) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) throw notFound("Task not found");

  try {
    await assertProjectAccess(user, task.projectId);
  } catch {
    throw notFound("Task not found");
  }
  return task;
}

function checkCanEdit(user: AuthUser, task: { createdById: string | null; assignedToId: string | null }) {
  if (isAdmin(user) || task.createdById === user.id || task.assignedToId === user.id) return;
  throw forbidden("You can only edit tasks you created or are assigned to");
}

// Tasks can only be assigned to active members of the project.
async function checkAssignee(tx: TransactionClient, projectId: string, assigneeId: string | null) {
  if (!assigneeId) return;

  const member = await tx.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: assigneeId } },
    include: { user: true },
  });
  if (!member) throw badRequest("Assignee must be a member of the project");
  if (!member.user.isActive) throw badRequest("Assignee account is deactivated");
}

export async function listTasks(user: AuthUser, filters: TaskFilters) {
  const where: Prisma.TaskWhereInput = {};

  if (filters.projectId) {
    await assertProjectAccess(user, filters.projectId);
    where.projectId = filters.projectId;
  } else {
    const projectIds = await getAccessibleProjectIds(user);
    if (projectIds) where.projectId = { in: projectIds };
  }

  if (filters.status) where.status = toDbStatus(filters.status);
  if (filters.priority) where.priority = filters.priority;

  if (filters.assigneeId === "unassigned") {
    where.assignedToId = null;
  } else if (filters.assigneeId) {
    where.assignedToId = filters.assigneeId;
  }

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: "insensitive" } },
      { description: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const tasks = await prisma.task.findMany({
    where,
    orderBy: [{ projectId: "asc" }, { status: "asc" }, { position: "asc" }],
  });
  return tasks.map(toTaskDto);
}

export async function getTask(user: AuthUser, id: string) {
  const task = await findTask(user, id);
  return toTaskDto(task);
}

export async function createTask(user: AuthUser, input: NewTask) {
  await assertProjectAccess(user, input.projectId);
  const status = toDbStatus(input.status);

  const task = await prisma.$transaction(async (tx) => {
    await lockProject(tx, input.projectId);
    await checkAssignee(tx, input.projectId, input.assigneeId);

    return tx.task.create({
      data: {
        title: input.title,
        description: input.description,
        projectId: input.projectId,
        status,
        priority: input.priority,
        dueDate: toDate(input.dueDate),
        assignedToId: input.assigneeId,
        createdById: user.id,
        position: await nextPosition(tx, input.projectId, status),
      },
    });
  });

  const dto = toTaskDto(task);
  events.emitTaskCreated(dto);
  if (dto.assigneeId) events.emitTaskAssigned(dto, null);
  return dto;
}

// Saves the changes and sends task:updated, plus task:assigned / task:status_changed /
// task:reordered when those changed.
async function saveChanges(taskId: string, projectId: string, changes: TaskChanges) {
  let reordered: TaskPositionDto[] = [];

  const result = await prisma.$transaction(async (tx) => {
    await lockProject(tx, projectId);

    // Read again inside the lock so status, position and assignee are up to date.
    const before = await tx.task.findUnique({ where: { id: taskId } });
    if (!before) throw notFound("Task not found");

    const data: Prisma.TaskUncheckedUpdateInput = {
      title: changes.title,
      description: changes.description,
      priority: changes.priority,
    };

    if (changes.dueDate !== undefined) {
      data.dueDate = toDate(changes.dueDate);
    }

    if (changes.assigneeId !== undefined && changes.assigneeId !== before.assignedToId) {
      await checkAssignee(tx, projectId, changes.assigneeId);
      data.assignedToId = changes.assigneeId;
    }

    if (changes.status) {
      const newStatus = toDbStatus(changes.status);
      if (newStatus !== before.status) {
        reordered = await relocateTask(tx, before, newStatus);
      }
    }

    const after = await tx.task.update({ where: { id: taskId }, data });
    return { before, after };
  });

  const { before, after } = result;
  const dto = toTaskDto(after);

  events.emitTaskUpdated(dto);
  if (after.assignedToId !== before.assignedToId) {
    events.emitTaskAssigned(dto, before.assignedToId);
  }
  if (after.status !== before.status) {
    events.emitTaskStatusChanged(dto, toApiStatus(before.status));
  }
  events.emitTaskReordered(projectId, reordered);
  return dto;
}

export async function updateTask(user: AuthUser, id: string, changes: TaskChanges) {
  const task = await findTask(user, id);
  checkCanEdit(user, task);
  return saveChanges(task.id, task.projectId, changes);
}

export async function assignTask(user: AuthUser, id: string, assigneeId: string | null) {
  return updateTask(user, id, { assigneeId });
}

export async function changePriority(user: AuthUser, id: string, priority: TaskPriority) {
  return updateTask(user, id, { priority });
}

// Any project member can change the status. The task goes to the end of the new column.
export async function changeStatus(user: AuthUser, id: string, status: TaskStatus) {
  const task = await findTask(user, id);
  return saveChanges(task.id, task.projectId, { status });
}

// Drag and drop: puts the task at `position` in the `status` column. Any project member can do this.
export async function moveTask(user: AuthUser, id: string, status: TaskStatus, position: number) {
  const task = await findTask(user, id);
  const newStatus = toDbStatus(status);

  const result = await prisma.$transaction(async (tx) => {
    await lockProject(tx, task.projectId);

    const before = await tx.task.findUnique({ where: { id } });
    if (!before) throw notFound("Task not found");

    const positions = await relocateTask(tx, before, newStatus, position);
    const after = await tx.task.findUniqueOrThrow({ where: { id } });
    return { before, after, positions };
  });

  const dto = toTaskDto(result.after);
  const positions = result.positions;

  if (positions.length > 0) {
    events.emitTaskUpdated(dto);
    if (result.before.status !== newStatus) {
      events.emitTaskStatusChanged(dto, toApiStatus(result.before.status));
    }
    events.emitTaskReordered(task.projectId, positions);
  }
  return { task: dto, positions };
}

export async function deleteTask(user: AuthUser, id: string) {
  const task = await findTask(user, id);
  if (!isAdmin(user) && task.createdById !== user.id) {
    throw forbidden("Only the task creator or an admin can delete this task");
  }

  const positions = await prisma.$transaction(async (tx) => {
    await lockProject(tx, task.projectId);

    const { count } = await tx.task.deleteMany({ where: { id } });
    if (count === 0) throw notFound("Task not found");

    return compactColumn(tx, task.projectId, task.status);
  });

  events.emitTaskDeleted(id, task.projectId);
  events.emitTaskReordered(task.projectId, positions);
}
