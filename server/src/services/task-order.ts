import { Prisma, type Task } from "../generated/prisma/client";
import { dbSchema, type TransactionClient } from "../lib/prisma";
import type { TaskPositionDto } from "../types/api";
import { toApiStatus } from "../utils/serializers";

// Task ordering.
//
// Every task has a zero-based `position` inside its (project, status) column.
// A unique index on (project_id, status, position) prevents duplicates, and all
// changes to positions run inside a transaction that first locks the project
// row, so two requests can never reorder the same project at the same time.

type DbStatus = Task["status"];
type TaskRow = Pick<Task, "id" | "status" | "position">;

const table = (name: string) => Prisma.raw(`"${dbSchema}"."${name}"`);

/** Serializes ordering changes per project until the transaction ends. */
export async function lockProject(tx: TransactionClient, projectId: string): Promise<void> {
  await tx.$queryRaw`SELECT id FROM ${table("projects")} WHERE id = ${projectId}::uuid FOR NO KEY UPDATE`;
}

/** Tasks of the given columns, in column order. */
export function getColumns(tx: TransactionClient, projectId: string, statuses: DbStatus[]): Promise<TaskRow[]> {
  return tx.task.findMany({
    where: { projectId, status: { in: statuses } },
    select: { id: true, status: true, position: true },
    orderBy: [{ status: "asc" }, { position: "asc" }],
  });
}

export async function nextPosition(tx: TransactionClient, projectId: string, status: DbStatus): Promise<number> {
  const { _max } = await tx.task.aggregate({ where: { projectId, status }, _max: { position: true } });
  return (_max.position ?? -1) + 1;
}

/**
 * Saves a new order for one or more columns. `columns` maps a status to the
 * full, ordered list of task ids that should be in that column; `current` holds
 * the tasks of those columns as they are now. Only rows that change are written.
 * Returns the changed positions.
 */
export async function applyColumnOrder(
  tx: TransactionClient,
  columns: Partial<Record<DbStatus, string[]>>,
  current: TaskRow[],
): Promise<TaskPositionDto[]> {
  const before = new Map(current.map((row) => [row.id, row]));
  const desired = Object.entries(columns).flatMap(([status, ids]) =>
    (ids ?? []).map((id, position) => ({ id, status: status as DbStatus, position })),
  );
  const changed = desired.filter((row) => {
    const old = before.get(row.id);
    return !old || old.status !== row.status || old.position !== row.position;
  });
  if (changed.length === 0) return [];

  const ids = changed.map((row) => row.id);

  // Phase 1: move changed rows above every position in use so phase 2 cannot
  // collide with a value that is about to be replaced. (Not negative: the
  // tasks table has CHECK (position >= 0).)
  const offset = Math.max(0, ...current.map((row) => row.position)) + current.length + 1;
  await tx.$executeRaw`
    UPDATE ${table("tasks")} SET position = position + ${offset}
    WHERE id IN (${Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`))})`;

  // Phase 2: write the final positions (and status, for tasks that changed column).
  const values = Prisma.join(
    changed.map(
      (row) =>
        Prisma.sql`(${row.id}::uuid, ${row.position}::int, ${toApiStatus(row.status)}::${table("TaskStatus")})`,
    ),
  );
  await tx.$executeRaw`
    UPDATE ${table("tasks")} AS t
    SET position = v.position,
        status = v.status,
        updated_at = CASE WHEN t.status <> v.status THEN now() AT TIME ZONE 'UTC' ELSE t.updated_at END
    FROM (VALUES ${values}) AS v(id, position, status)
    WHERE t.id = v.id`;

  return changed.map((row) => ({ id: row.id, status: toApiStatus(row.status), position: row.position }));
}

/**
 * Moves a task to `targetIndex` in the `targetStatus` column (end of the
 * column when no index is given) and closes the gap in the old column.
 * The project must already be locked.
 */
export async function relocateTask(
  tx: TransactionClient,
  task: Pick<Task, "id" | "projectId" | "status">,
  targetStatus: DbStatus,
  targetIndex?: number,
): Promise<TaskPositionDto[]> {
  const statuses = task.status === targetStatus ? [targetStatus] : [task.status, targetStatus];
  const rows = await getColumns(tx, task.projectId, statuses);

  const target = rows
    .filter((row) => row.status === targetStatus && row.id !== task.id)
    .map((row) => row.id);
  const index = Math.min(Math.max(targetIndex ?? target.length, 0), target.length);
  target.splice(index, 0, task.id);

  const columns: Partial<Record<DbStatus, string[]>> = { [targetStatus]: target };
  if (task.status !== targetStatus) {
    columns[task.status] = rows
      .filter((row) => row.status === task.status && row.id !== task.id)
      .map((row) => row.id);
  }

  return applyColumnOrder(tx, columns, rows);
}

/** Closes gaps in a column, e.g. after a task was deleted. */
export async function compactColumn(
  tx: TransactionClient,
  projectId: string,
  status: DbStatus,
): Promise<TaskPositionDto[]> {
  const rows = await getColumns(tx, projectId, [status]);
  return applyColumnOrder(tx, { [status]: rows.map((row) => row.id) }, rows);
}
