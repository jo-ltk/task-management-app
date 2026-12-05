import { Prisma, type Task } from "../generated/prisma/client";
import { dbSchema, type TransactionClient } from "../lib/prisma";
import type { TaskPositionDto } from "../types/api";
import { toApiStatus } from "../utils/serializers";

// Each task has a zero-based position inside its (project, status) column.
// Callers lock the project row first, so only one request reorders a project at a time.

type DbStatus = Task["status"];
type TaskRow = { id: string; status: DbStatus; position: number };

const tasksTable = Prisma.raw(`"${dbSchema}"."tasks"`);
const projectsTable = Prisma.raw(`"${dbSchema}"."projects"`);
const statusType = Prisma.raw(`"${dbSchema}"."TaskStatus"`);

export async function lockProject(tx: TransactionClient, projectId: string) {
  await tx.$queryRaw`SELECT id FROM ${projectsTable} WHERE id = ${projectId}::uuid FOR NO KEY UPDATE`;
}

function getColumns(tx: TransactionClient, projectId: string, statuses: DbStatus[]): Promise<TaskRow[]> {
  return tx.task.findMany({
    where: { projectId, status: { in: statuses } },
    select: { id: true, status: true, position: true },
    orderBy: [{ status: "asc" }, { position: "asc" }],
  });
}

export async function nextPosition(tx: TransactionClient, projectId: string, status: DbStatus) {
  const { _max } = await tx.task.aggregate({ where: { projectId, status }, _max: { position: true } });
  return (_max.position ?? -1) + 1;
}

// Saves the new order of one or more columns and returns only the tasks that moved.
// `wanted` is the final list of rows, `current` is how those columns look right now.
async function saveOrder(tx: TransactionClient, wanted: TaskRow[], current: TaskRow[]) {
  const changed = wanted.filter((row) => {
    const old = current.find((c) => c.id === row.id);
    return !old || old.status !== row.status || old.position !== row.position;
  });
  if (changed.length === 0) return [];

  const ids = changed.map((row) => Prisma.sql`${row.id}::uuid`);

  // Step 1: push the changed rows above every position in use, so step 2
  // can't hit the unique (project, status, position) index halfway through.
  let maxPosition = 0;
  for (const row of current) {
    if (row.position > maxPosition) maxPosition = row.position;
  }
  const offset = maxPosition + current.length + 1;
  await tx.$executeRaw`UPDATE ${tasksTable} SET position = position + ${offset} WHERE id IN (${Prisma.join(ids)})`;

  // Step 2: write the final position and status in one statement.
  const values = changed.map(
    (row) => Prisma.sql`(${row.id}::uuid, ${row.position}::int, ${toApiStatus(row.status)}::${statusType})`,
  );
  await tx.$executeRaw`
    UPDATE ${tasksTable} AS t
    SET position = v.position,
        status = v.status,
        updated_at = CASE WHEN t.status <> v.status THEN now() AT TIME ZONE 'UTC' ELSE t.updated_at END
    FROM (VALUES ${Prisma.join(values)}) AS v(id, position, status)
    WHERE t.id = v.id`;

  return changed.map((row): TaskPositionDto => ({
    id: row.id,
    status: toApiStatus(row.status),
    position: row.position,
  }));
}

// Moves a task to `index` in the `newStatus` column (or to the end when no index
// is given) and closes the gap it leaves behind. The project must already be locked.
export async function relocateTask(
  tx: TransactionClient,
  task: { id: string; projectId: string; status: DbStatus },
  newStatus: DbStatus,
  index?: number,
) {
  const statuses = task.status === newStatus ? [newStatus] : [task.status, newStatus];
  const current = await getColumns(tx, task.projectId, statuses);
  const others = current.filter((row) => row.id !== task.id);

  const targetIds = others.filter((row) => row.status === newStatus).map((row) => row.id);
  let insertAt = index ?? targetIds.length;
  if (insertAt < 0) insertAt = 0;
  if (insertAt > targetIds.length) insertAt = targetIds.length;
  targetIds.splice(insertAt, 0, task.id);

  const wanted: TaskRow[] = targetIds.map((id, position) => ({ id, status: newStatus, position }));

  if (task.status !== newStatus) {
    const oldColumn = others.filter((row) => row.status === task.status);
    oldColumn.forEach((row, position) => wanted.push({ id: row.id, status: task.status, position }));
  }

  return saveOrder(tx, wanted, current);
}

// Closes gaps in a column, for example after a task was deleted.
export async function compactColumn(tx: TransactionClient, projectId: string, status: DbStatus) {
  const current = await getColumns(tx, projectId, [status]);
  const wanted = current.map((row, position) => ({ id: row.id, status, position }));
  return saveOrder(tx, wanted, current);
}
