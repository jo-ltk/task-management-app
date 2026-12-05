import type { Prisma, Task } from "../generated/prisma/client";
import { prisma, type TransactionClient } from "../lib/prisma";
import {
  emitTaskAssigned,
  emitTaskCreated,
  emitTaskDeleted,
  emitTaskReordered,
  emitTaskStatusChanged,
  emitTaskUpdated,
} from "../socket/events";
import type { TaskDto, TaskPositionDto, TaskPriority, TaskStatus } from "../types/api";
import type { AuthUser } from "../types/auth";
import { badRequest, forbidden, notFound } from "../utils/httpError";
import { toApiStatus, toDbStatus, toTaskDto } from "../utils/serializers";
import {
  assertProjectAccess,
  canDeleteTask,
  canEditTask,
  getAccessibleProjectIds,
} from "./access.service";
import { compactColumn, lockProject, nextPosition, relocateTask } from "./task-order";

export interface TaskFilters {
  projectId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  search?: string;
}

/** Loads a task the user may see. Hidden tasks look the same as missing ones (404). */
async function getAccessibleTask(user: AuthUser, id: string): Promise<Task> {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) throw notFound("Task not found");
  try {
    await assertProjectAccess(user, task.projectId);
  } catch {
    throw notFound("Task not found");
  }
  return task;
}

/** Tasks can only be assigned to active members of the task's project. */
async function assertValidAssignee(db: TransactionClient, projectId: string, assigneeId: string | null) {
  if (assigneeId === null) return;
  const member = await db.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: assigneeId } },
    include: { user: { select: { isActive: true } } },
  });
  if (!member) throw badRequest("Assignee must be a member of the project");
  if (!member.user.isActive) throw badRequest("Assignee account is deactivated");
}

function assertCanEdit(user: AuthUser, task: Task) {
  if (!canEditTask(user, task)) throw forbidden("You can only edit tasks you created or are assigned to");
}

export async function listTasks(user: AuthUser, filters: TaskFilters): Promise<TaskDto[]> {
  if (filters.projectId) await assertProjectAccess(user, filters.projectId);
  const accessible = await getAccessibleProjectIds(user);

  // filters.projectId was access-checked above; otherwise limit to accessible projects.
  const projectFilter = filters.projectId ?? (accessible ? { in: accessible } : undefined);

  const where: Prisma.TaskWhereInput = {};

  if (projectFilter) where.projectId = projectFilter;
  if (filters.status) where.status = toDbStatus(filters.status);
  if (filters.priority) where.priority = filters.priority;

  if (filters.assigneeId) {
    if (filters.assigneeId === "unassigned") {
      where.assignedToId = null;
    } else {
      where.assignedToId = filters.assigneeId;
    }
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

export async function getTask(user: AuthUser, id: string): Promise<TaskDto> {
  return toTaskDto(await getAccessibleTask(user, id));
}

export async function createTask(
  user: AuthUser,
  input: {
    title: string;
    description: string;
    projectId: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: string | null;
    assigneeId: string | null;
  },
): Promise<TaskDto> {
  await assertProjectAccess(user, input.projectId);
  const status = toDbStatus(input.status);

  const task = await prisma.$transaction(async (tx) => {
    await lockProject(tx, input.projectId);
    await assertValidAssignee(tx, input.projectId, input.assigneeId);
    return tx.task.create({
      data: {
        title: input.title,
        description: input.description,
        projectId: input.projectId,
        status,
        priority: input.priority,
        dueDate: input.dueDate ? new Date(`${input.dueDate}T00:00:00.000Z`) : null,
        assignedToId: input.assigneeId,
        createdById: user.id,
        position: await nextPosition(tx, input.projectId, status),
      },
    });
  });

  const dto = toTaskDto(task);
  emitTaskCreated(dto);
  if (dto.assigneeId) emitTaskAssigned(dto, null);
  return dto;
}

interface TaskChanges {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  assigneeId?: string | null;
}

/**
 * Applies changes inside one transaction and emits the matching socket events:
 * `task:updated` always, plus `task:assigned`, `task:status_changed` and
 * `task:reordered` when those parts changed.
 */
async function applyTaskChanges(task: Task, changes: TaskChanges): Promise<TaskDto> {
  let reordered: TaskPositionDto[] = [];

  const { before, after } = await prisma.$transaction(async (tx) => {
    await lockProject(tx, task.projectId);

    // Re-read inside the lock so status, position and assignee are current.
    const fresh = await tx.task.findUnique({ where: { id: task.id } });
    if (!fresh) throw notFound("Task not found");

    const assigneeChanged = changes.assigneeId !== undefined && changes.assigneeId !== fresh.assignedToId;
    if (assigneeChanged) await assertValidAssignee(tx, fresh.projectId, changes.assigneeId ?? null);

    if (changes.status !== undefined && toDbStatus(changes.status) !== fresh.status) {
      reordered = await relocateTask(tx, fresh, toDbStatus(changes.status));
    }

    const updated = await tx.task.update({
      where: { id: fresh.id },
      data: {
        title: changes.title,
        description: changes.description,
        priority: changes.priority,
        ...(changes.dueDate !== undefined && {
          dueDate: changes.dueDate ? new Date(`${changes.dueDate}T00:00:00.000Z`) : null,
        }),
        ...(assigneeChanged && { assignedToId: changes.assigneeId }),
      },
    });
    return { before: fresh, after: updated };
  });

  const dto = toTaskDto(after);
  emitTaskUpdated(dto);
  if (after.assignedToId !== before.assignedToId) emitTaskAssigned(dto, before.assignedToId);
  if (after.status !== before.status) emitTaskStatusChanged(dto, toApiStatus(before.status));
  emitTaskReordered(after.projectId, reordered);
  return dto;
}

export async function updateTask(user: AuthUser, id: string, changes: TaskChanges): Promise<TaskDto> {
  const task = await getAccessibleTask(user, id);
  assertCanEdit(user, task);
  return applyTaskChanges(task, changes);
}

export async function assignTask(user: AuthUser, id: string, assigneeId: string | null): Promise<TaskDto> {
  const task = await getAccessibleTask(user, id);
  assertCanEdit(user, task);
  return applyTaskChanges(task, { assigneeId });
}

export async function changePriority(user: AuthUser, id: string, priority: TaskPriority): Promise<TaskDto> {
  const task = await getAccessibleTask(user, id);
  assertCanEdit(user, task);
  return applyTaskChanges(task, { priority });
}

/** Any project member can move a task to another status (it goes to the end of the column). */
export async function changeStatus(user: AuthUser, id: string, status: TaskStatus): Promise<TaskDto> {
  const task = await getAccessibleTask(user, id);
  return applyTaskChanges(task, { status });
}

/**
 * Moves a task to `position` in the `status` column. Used for drag and drop,
 * both inside a column and between columns. Any project member can do this.
 */
export async function moveTask(
  user: AuthUser,
  id: string,
  status: TaskStatus,
  position: number,
): Promise<{ task: TaskDto; positions: TaskPositionDto[] }> {
  const task = await getAccessibleTask(user, id);
  const targetStatus = toDbStatus(status);

  const { updated, positions, previousStatus } = await prisma.$transaction(async (tx) => {
    await lockProject(tx, task.projectId);
    const fresh = await tx.task.findUnique({ where: { id } });
    if (!fresh) throw notFound("Task not found");

    const changed = await relocateTask(tx, fresh, targetStatus, position);
    const after = await tx.task.findUniqueOrThrow({ where: { id } });
    return { updated: after, positions: changed, previousStatus: fresh.status };
  });

  const dto = toTaskDto(updated);
  if (positions.length > 0) {
    emitTaskUpdated(dto);
    if (previousStatus !== targetStatus) emitTaskStatusChanged(dto, toApiStatus(previousStatus));
    emitTaskReordered(task.projectId, positions);
  }
  return { task: dto, positions };
}

export async function deleteTask(user: AuthUser, id: string): Promise<void> {
  const task = await getAccessibleTask(user, id);
  if (!canDeleteTask(user, task)) throw forbidden("Only the task creator or an admin can delete this task");

  const positions = await prisma.$transaction(async (tx) => {
    await lockProject(tx, task.projectId);
    const { count } = await tx.task.deleteMany({ where: { id } });
    if (count === 0) throw notFound("Task not found");
    return compactColumn(tx, task.projectId, task.status);
  });

  emitTaskDeleted(id, task.projectId);
  emitTaskReordered(task.projectId, positions);
}
