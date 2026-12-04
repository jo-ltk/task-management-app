import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { api, auth, columnIds, createProject, createTask, createUser, resetDatabase } from "./helpers";

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

async function setup(todoCount = 4, progressCount = 2) {
  const user = await createUser();
  const project = await createProject([user.id]);
  const todo = [];
  for (let i = 0; i < todoCount; i++) todo.push((await createTask(project.id, { title: `todo ${i}` })).id);
  const progress = [];
  for (let i = 0; i < progressCount; i++) {
    progress.push((await createTask(project.id, { title: `progress ${i}`, status: "in-progress" })).id);
  }
  return { user, project, todo, progress };
}

const move = (user: { token: string }, taskId: string, status: string, position: number) =>
  api().patch(`/api/tasks/${taskId}/move`).set(auth(user)).send({ status, position });

describe("task ordering", () => {
  it("assigns sequential positions when tasks are created through the API", async () => {
    const user = await createUser();
    const project = await createProject([user.id]);
    for (const title of ["a", "b", "c"]) {
      await api().post("/api/tasks").set(auth(user)).send({ title, projectId: project.id });
    }
    const tasks = await prisma.task.findMany({ where: { projectId: project.id }, orderBy: { position: "asc" } });
    expect(tasks.map((t) => [t.title, t.position])).toEqual([["a", 0], ["b", 1], ["c", 2]]);
  });

  it("reorders inside a column (move down and up)", async () => {
    const { user, project, todo } = await setup();
    const [a, b, c, d] = todo;

    const down = await move(user, a, "todo", 2);
    expect(down.status).toBe(200);
    expect(down.body.data.task).toMatchObject({ id: a, status: "todo", position: 2 });
    expect(await columnIds(project.id, "todo")).toEqual([b, c, a, d]);

    await move(user, d, "todo", 0);
    expect(await columnIds(project.id, "todo")).toEqual([d, b, c, a]);
  });

  it("moves a task between columns and closes the gap", async () => {
    const { user, project, todo, progress } = await setup();
    const [a, b, c, d] = todo;
    const [p0, p1] = progress;

    const res = await move(user, b, "in-progress", 1);
    expect(res.status).toBe(200);
    expect(res.body.data.task).toMatchObject({ id: b, status: "in-progress", position: 1 });
    expect(res.body.data.positions).toEqual(
      expect.arrayContaining([
        { id: b, status: "in-progress", position: 1 },
        { id: p1, status: "in-progress", position: 2 },
        { id: c, status: "todo", position: 1 },
        { id: d, status: "todo", position: 2 },
      ]),
    );

    expect(await columnIds(project.id, "todo")).toEqual([a, c, d]);
    expect(await columnIds(project.id, "in-progress")).toEqual([p0, b, p1]);
  });

  it("moves into an empty column and clamps positions past the end", async () => {
    const { user, project, todo } = await setup(2, 0);
    const res = await move(user, todo[0], "completed", 99);
    expect(res.body.data.task).toMatchObject({ status: "completed", position: 0 });
    expect(await columnIds(project.id, "completed")).toEqual([todo[0]]);
    expect(await columnIds(project.id, "todo")).toEqual([todo[1]]);
  });

  it("does nothing when the task is dropped in place", async () => {
    const { user, todo } = await setup();
    const res = await move(user, todo[1], "todo", 1);
    expect(res.status).toBe(200);
    expect(res.body.data.positions).toEqual([]);
  });

  it("compacts the column after a delete", async () => {
    const { user, project, todo } = await setup();
    await prisma.task.update({ where: { id: todo[1] }, data: { createdById: user.id } });
    await api().delete(`/api/tasks/${todo[1]}`).set(auth(user));
    expect(await columnIds(project.id, "todo")).toEqual([todo[0], todo[2], todo[3]]);
  });

  it("keeps positions unique and gap-free under concurrent moves", async () => {
    const { user, project, todo, progress } = await setup(6, 3);

    const moves = [
      move(user, todo[0], "in-progress", 0),
      move(user, todo[1], "completed", 0),
      move(user, todo[2], "todo", 3),
      move(user, progress[0], "todo", 0),
      move(user, progress[1], "completed", 5),
      move(user, todo[5], "in-progress", 1),
    ];
    const results = await Promise.all(moves);
    results.forEach((res) => expect(res.status).toBe(200));

    // columnIds throws if positions have gaps or duplicates.
    const all = [
      ...(await columnIds(project.id, "todo")),
      ...(await columnIds(project.id, "in-progress")),
      ...(await columnIds(project.id, "completed")),
    ];
    expect(all.toSorted()).toEqual([...todo, ...progress].toSorted());
  });

  it("validates the move body and access", async () => {
    const { user, todo } = await setup();
    expect((await move(user, todo[0], "todo", -1)).status).toBe(400);
    expect((await move(user, todo[0], "nope", 0)).status).toBe(400);

    const outsider = await createUser();
    expect((await move(outsider, todo[0], "todo", 0)).status).toBe(404);
  });

  it("is enforced by a unique database constraint", async () => {
    const { project, todo } = await setup();
    const first = await prisma.task.findUniqueOrThrow({ where: { id: todo[0] } });
    await expect(
      prisma.task.create({ data: { title: "dup", projectId: project.id, status: "todo", position: first.position } }),
    ).rejects.toThrow();
  });
});
