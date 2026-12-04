import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { api, auth, createProject, createTask, createUser, resetDatabase } from "./helpers";

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

async function setup() {
  const admin = await createUser({ role: "admin" });
  const alice = await createUser({ name: "Alice" });
  const bob = await createUser({ name: "Bob" });
  const outsider = await createUser({ name: "Outsider" });
  const project = await createProject([alice.id, bob.id]);
  const otherProject = await createProject([outsider.id]);
  return { admin, alice, bob, outsider, project, otherProject };
}

describe("task CRUD", () => {
  it("creates a task at the end of its column", async () => {
    const { alice, bob, project } = await setup();
    await createTask(project.id);

    const res = await api()
      .post("/api/tasks")
      .set(auth(alice))
      .send({ title: "Write tests", projectId: project.id, priority: "high", assigneeId: bob.id });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      title: "Write tests",
      description: "",
      status: "todo",
      priority: "high",
      assigneeId: bob.id,
      projectId: project.id,
      createdById: alice.id,
      position: 1,
    });
  });

  it("validates input", async () => {
    const { alice, project } = await setup();
    const res = await api()
      .post("/api/tasks")
      .set(auth(alice))
      .send({ title: "", projectId: project.id, status: "doing" });
    expect(res.status).toBe(400);
  });

  it("gets, updates and deletes a task", async () => {
    const { alice, project } = await setup();
    const task = await createTask(project.id, { createdById: alice.id });

    const get = await api().get(`/api/tasks/${task.id}`).set(auth(alice));
    expect(get.status).toBe(200);
    expect(get.body.data.id).toBe(task.id);

    const update = await api()
      .patch(`/api/tasks/${task.id}`)
      .set(auth(alice))
      .send({ title: "Updated", description: "Details", priority: "low" });
    expect(update.status).toBe(200);
    expect(update.body.data).toMatchObject({ title: "Updated", description: "Details", priority: "low" });

    const remove = await api().delete(`/api/tasks/${task.id}`).set(auth(alice));
    expect(remove.status).toBe(204);
    expect((await api().get(`/api/tasks/${task.id}`).set(auth(alice))).status).toBe(404);
  });

  it("admins can manage any task", async () => {
    const { admin, project } = await setup();
    const task = await createTask(project.id);
    expect((await api().patch(`/api/tasks/${task.id}`).set(auth(admin)).send({ title: "A" })).status).toBe(200);
    expect((await api().delete(`/api/tasks/${task.id}`).set(auth(admin))).status).toBe(204);
  });
});

describe("task access", () => {
  it("hides tasks of other projects (404)", async () => {
    const { alice, otherProject } = await setup();
    const task = await createTask(otherProject.id);

    expect((await api().get(`/api/tasks/${task.id}`).set(auth(alice))).status).toBe(404);
    expect((await api().patch(`/api/tasks/${task.id}`).set(auth(alice)).send({ title: "x" })).status).toBe(404);
    expect((await api().patch(`/api/tasks/${task.id}/status`).set(auth(alice)).send({ status: "completed" })).status).toBe(404);
    expect((await api().delete(`/api/tasks/${task.id}`).set(auth(alice))).status).toBe(404);
  });

  it("cannot create tasks in a project the user is not in", async () => {
    const { alice, otherProject } = await setup();
    const res = await api().post("/api/tasks").set(auth(alice)).send({ title: "Sneaky", projectId: otherProject.id });
    expect(res.status).toBe(404);
    expect(await prisma.task.count()).toBe(0);
  });

  it("only lets the creator or assignee edit a task", async () => {
    const { alice, bob, project } = await setup();
    const task = await createTask(project.id, { createdById: alice.id });

    const byBob = await api().patch(`/api/tasks/${task.id}`).set(auth(bob)).send({ title: "Bob edit" });
    expect(byBob.status).toBe(403);

    await prisma.task.update({ where: { id: task.id }, data: { assignedToId: bob.id } });
    const asAssignee = await api().patch(`/api/tasks/${task.id}`).set(auth(bob)).send({ title: "Bob edit" });
    expect(asAssignee.status).toBe(200);
  });

  it("only lets the creator or an admin delete a task", async () => {
    const { alice, bob, project } = await setup();
    const task = await createTask(project.id, { createdById: alice.id, assignedToId: bob.id });
    expect((await api().delete(`/api/tasks/${task.id}`).set(auth(bob))).status).toBe(403);
    expect((await api().delete(`/api/tasks/${task.id}`).set(auth(alice))).status).toBe(204);
  });

  it("lists only tasks from the user's projects", async () => {
    const { alice, project, otherProject } = await setup();
    await createTask(project.id, { title: "Visible" });
    await createTask(otherProject.id, { title: "Hidden" });

    const res = await api().get("/api/tasks").set(auth(alice));
    expect(res.body.data.map((t: { title: string }) => t.title)).toEqual(["Visible"]);

    const filtered = await api().get(`/api/tasks?projectId=${otherProject.id}`).set(auth(alice));
    expect(filtered.status).toBe(404);
  });
});

describe("task assignment", () => {
  it("assigns and unassigns a project member", async () => {
    const { alice, bob, project } = await setup();
    const task = await createTask(project.id, { createdById: alice.id });

    const assign = await api().patch(`/api/tasks/${task.id}/assign`).set(auth(alice)).send({ assigneeId: bob.id });
    expect(assign.status).toBe(200);
    expect(assign.body.data.assigneeId).toBe(bob.id);

    const unassign = await api().patch(`/api/tasks/${task.id}/assign`).set(auth(alice)).send({ assigneeId: null });
    expect(unassign.body.data.assigneeId).toBeNull();
  });

  it("rejects assignees who are not project members", async () => {
    const { alice, outsider, admin, project } = await setup();
    const task = await createTask(project.id, { createdById: alice.id });

    const res = await api().patch(`/api/tasks/${task.id}/assign`).set(auth(alice)).send({ assigneeId: outsider.id });
    expect(res.status).toBe(400);

    // Admins are not project members unless added, so they cannot be assigned either.
    const create = await api()
      .post("/api/tasks")
      .set(auth(admin))
      .send({ title: "T", projectId: project.id, assigneeId: admin.id });
    expect(create.status).toBe(400);
  });

  it("rejects deactivated members as assignees", async () => {
    const { alice, bob, project } = await setup();
    const task = await createTask(project.id, { createdById: alice.id });
    await prisma.user.update({ where: { id: bob.id }, data: { isActive: false } });
    const res = await api().patch(`/api/tasks/${task.id}/assign`).set(auth(alice)).send({ assigneeId: bob.id });
    expect(res.status).toBe(400);
  });

  it("does not let a non-editor reassign a task", async () => {
    const { alice, bob, project } = await setup();
    const task = await createTask(project.id, { createdById: alice.id });
    const res = await api().patch(`/api/tasks/${task.id}/assign`).set(auth(bob)).send({ assigneeId: bob.id });
    expect(res.status).toBe(403);
  });
});

describe("status and priority", () => {
  it("any member can change status; the task moves to the end of the new column", async () => {
    const { alice, bob, project } = await setup();
    const done = await createTask(project.id, { status: "completed" });
    const first = await createTask(project.id, { createdById: alice.id });
    const second = await createTask(project.id, { createdById: alice.id });

    const res = await api().patch(`/api/tasks/${first.id}/status`).set(auth(bob)).send({ status: "completed" });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ status: "completed", position: 1 });

    const todo = await prisma.task.findUniqueOrThrow({ where: { id: second.id } });
    expect(todo.position).toBe(0);
    const stillFirst = await prisma.task.findUniqueOrThrow({ where: { id: done.id } });
    expect(stillFirst.position).toBe(0);
  });

  it("changes priority for editors only", async () => {
    const { alice, bob, project } = await setup();
    const task = await createTask(project.id, { createdById: alice.id });
    expect((await api().patch(`/api/tasks/${task.id}/priority`).set(auth(bob)).send({ priority: "high" })).status).toBe(403);
    const res = await api().patch(`/api/tasks/${task.id}/priority`).set(auth(alice)).send({ priority: "high" });
    expect(res.body.data.priority).toBe("high");
  });

  it("rejects invalid status values", async () => {
    const { alice, project } = await setup();
    const task = await createTask(project.id, { createdById: alice.id });
    const res = await api().patch(`/api/tasks/${task.id}/status`).set(auth(alice)).send({ status: "done" });
    expect(res.status).toBe(400);
  });
});

describe("filters and search", () => {
  it("filters by project, status, priority and assignee, and searches title and description", async () => {
    const { alice, bob, project } = await setup();
    const second = await createProject([alice.id]);
    await createTask(project.id, { title: "Fix login bug", assignedToId: alice.id, priority: "high" });
    await createTask(project.id, { title: "Write docs", description: "Mention the LOGIN flow", status: "in-progress", assignedToId: bob.id });
    await createTask(project.id, { title: "Unassigned chore", status: "completed" });
    await createTask(second.id, { title: "Other project login" });

    const titles = async (query: string) => {
      const res = await api().get(`/api/tasks?${query}`).set(auth(alice));
      expect(res.status).toBe(200);
      return res.body.data.map((t: { title: string }) => t.title).toSorted();
    };

    expect(await titles(`projectId=${project.id}`)).toEqual(["Fix login bug", "Unassigned chore", "Write docs"]);
    expect(await titles("status=in-progress")).toEqual(["Write docs"]);
    expect(await titles("priority=high")).toEqual(["Fix login bug"]);
    expect(await titles(`assigneeId=${bob.id}`)).toEqual(["Write docs"]);
    expect(await titles("assigneeId=unassigned")).toEqual(["Other project login", "Unassigned chore"]);
    expect(await titles("search=login")).toEqual(["Fix login bug", "Other project login", "Write docs"]);
    expect(await titles(`search=login&projectId=${project.id}&status=todo`)).toEqual(["Fix login bug"]);
  });

  it("rejects invalid filter values", async () => {
    const { alice } = await setup();
    const res = await api().get("/api/tasks?status=bogus").set(auth(alice));
    expect(res.status).toBe(400);
  });
});
