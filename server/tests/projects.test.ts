import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { api, auth, createProject, createTask, createUser, resetDatabase } from "./helpers";

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe("project CRUD (admin)", () => {
  it("creates a project with the creator as a member", async () => {
    const admin = await createUser({ role: "admin" });
    const res = await api().post("/api/projects").set(auth(admin)).send({ name: "  Launch  ", description: "Go" });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ name: "Launch", description: "Go", memberIds: [admin.id] });
  });

  it("validates input", async () => {
    const admin = await createUser({ role: "admin" });
    const res = await api().post("/api/projects").set(auth(admin)).send({ name: "" });
    expect(res.status).toBe(400);
  });

  it("gets, updates and deletes a project (with its tasks)", async () => {
    const admin = await createUser({ role: "admin" });
    const project = await createProject([]);
    await createTask(project.id);

    const get = await api().get(`/api/projects/${project.id}`).set(auth(admin));
    expect(get.status).toBe(200);

    const update = await api().patch(`/api/projects/${project.id}`).set(auth(admin)).send({ name: "Renamed" });
    expect(update.body.data.name).toBe("Renamed");

    const remove = await api().delete(`/api/projects/${project.id}`).set(auth(admin));
    expect(remove.status).toBe(204);
    expect(await prisma.task.count({ where: { projectId: project.id } })).toBe(0);

    const after = await api().get(`/api/projects/${project.id}`).set(auth(admin));
    expect(after.status).toBe(404);
  });

  it("admins see every project", async () => {
    const admin = await createUser({ role: "admin" });
    await createProject([], "A");
    await createProject([], "B");
    const res = await api().get("/api/projects").set(auth(admin));
    expect(res.body.data).toHaveLength(2);
  });
});

describe("project access for regular users", () => {
  it("lists only projects the user belongs to", async () => {
    const user = await createUser();
    const mine = await createProject([user.id], "Mine");
    await createProject([], "Other");

    const res = await api().get("/api/projects").set(auth(user));
    expect(res.body.data.map((p: { id: string }) => p.id)).toEqual([mine.id]);
  });

  it("returns 404 for projects the user is not a member of", async () => {
    const user = await createUser();
    const other = await createProject([]);
    expect((await api().get(`/api/projects/${other.id}`).set(auth(user))).status).toBe(404);
    expect((await api().get(`/api/projects/${other.id}/members`).set(auth(user))).status).toBe(404);
  });

  it("cannot create, update, delete or manage members", async () => {
    const user = await createUser();
    const other = await createUser();
    const project = await createProject([user.id]);

    const calls = [
      api().post("/api/projects").send({ name: "Nope" }),
      api().patch(`/api/projects/${project.id}`).send({ name: "Nope" }),
      api().delete(`/api/projects/${project.id}`),
      api().post(`/api/projects/${project.id}/members`).send({ userId: other.id }),
      api().delete(`/api/projects/${project.id}/members/${user.id}`),
    ];
    for (const call of calls) {
      expect((await call.set(auth(user))).status).toBe(403);
    }
  });

  it("members can list project members", async () => {
    const user = await createUser({ name: "Member" });
    const project = await createProject([user.id]);
    const res = await api().get(`/api/projects/${project.id}/members`).set(auth(user));
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([expect.objectContaining({ id: user.id, name: "Member", joinedAt: expect.any(String) })]);
  });
});

describe("project members", () => {
  it("adds a member, who then gets access", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const project = await createProject([]);

    const res = await api().post(`/api/projects/${project.id}/members`).set(auth(admin)).send({ userId: user.id });
    expect(res.status).toBe(201);
    expect(res.body.data.id).toBe(user.id);

    expect((await api().get(`/api/projects/${project.id}`).set(auth(user))).status).toBe(200);
  });

  it("rejects duplicate, unknown and inactive members", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const inactive = await createUser({ isActive: false });
    const project = await createProject([user.id]);
    const add = (userId: string) =>
      api().post(`/api/projects/${project.id}/members`).set(auth(admin)).send({ userId });

    expect((await add(user.id)).status).toBe(409);
    expect((await add("00000000-0000-4000-8000-000000000000")).status).toBe(404);
    expect((await add(inactive.id)).status).toBe(400);
  });

  it("removes a member, revokes access and unassigns their tasks", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const project = await createProject([user.id]);
    const task = await createTask(project.id, { assignedToId: user.id });

    const res = await api().delete(`/api/projects/${project.id}/members/${user.id}`).set(auth(admin));
    expect(res.status).toBe(204);

    expect((await api().get(`/api/projects/${project.id}`).set(auth(user))).status).toBe(404);
    const saved = await prisma.task.findUniqueOrThrow({ where: { id: task.id } });
    expect(saved.assignedToId).toBeNull();
  });

  it("returns 404 when removing a non-member", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const project = await createProject([]);
    const res = await api().delete(`/api/projects/${project.id}/members/${user.id}`).set(auth(admin));
    expect(res.status).toBe(404);
  });
});
