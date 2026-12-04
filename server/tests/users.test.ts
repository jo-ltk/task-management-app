import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { api, auth, createUser, PASSWORD, resetDatabase } from "./helpers";

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe("user management permissions", () => {
  it("blocks regular users from every admin route", async () => {
    const user = await createUser();
    const other = await createUser();
    const calls = [
      api().get("/api/users"),
      api().get(`/api/users/${other.id}`),
      api().post("/api/users").send({ name: "X", email: "x@example.com", password: PASSWORD }),
      api().patch(`/api/users/${other.id}`).send({ name: "Y" }),
      api().patch(`/api/users/${user.id}/role`).send({ role: "admin" }),
      api().patch(`/api/users/${other.id}/status`).send({ isActive: false }),
      api().delete(`/api/users/${other.id}`),
    ];
    for (const call of calls) {
      const res = await call.set(auth(user));
      expect(res.status).toBe(403);
    }
    const stillUser = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(stillUser.role).toBe("user");
  });

  it("requires authentication", async () => {
    const res = await api().get("/api/users");
    expect(res.status).toBe(401);
  });
});

describe("admin user management", () => {
  it("lists and gets users without password hashes", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();

    const list = await api().get("/api/users").set(auth(admin));
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(2);
    expect(JSON.stringify(list.body)).not.toMatch(/password/i);

    const one = await api().get(`/api/users/${user.id}`).set(auth(admin));
    expect(one.body.data).toMatchObject({ id: user.id, role: "user" });
  });

  it("creates a user who can then log in", async () => {
    const admin = await createUser({ role: "admin" });
    const res = await api()
      .post("/api/users")
      .set(auth(admin))
      .send({ name: "New Person", email: "New@Example.com", password: "secret-pass" });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ email: "new@example.com", role: "user", isActive: true });

    const login = await api().post("/api/auth/login").send({ email: "new@example.com", password: "secret-pass" });
    expect(login.status).toBe(200);
  });

  it("rejects duplicate emails", async () => {
    const admin = await createUser({ role: "admin" });
    const res = await api()
      .post("/api/users")
      .set(auth(admin))
      .send({ name: "Dup", email: admin.email, password: PASSWORD });
    expect(res.status).toBe(409);
  });

  it("does not allow role or status changes through the general update route", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const res = await api().patch(`/api/users/${user.id}`).set(auth(admin)).send({ name: "Ok", role: "admin" });
    expect(res.status).toBe(400);
    const saved = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(saved.role).toBe("user");
  });

  it("updates name and email", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const res = await api()
      .patch(`/api/users/${user.id}`)
      .set(auth(admin))
      .send({ name: "Renamed", email: "renamed@example.com" });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ name: "Renamed", email: "renamed@example.com" });
  });

  it("changes a role and invalidates the user's old token", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();

    const res = await api().patch(`/api/users/${user.id}/role`).set(auth(admin)).send({ role: "admin" });
    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe("admin");

    const old = await api().get("/api/auth/me").set(auth(user));
    expect(old.status).toBe(401);
  });

  it("rejects an invalid role", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const res = await api().patch(`/api/users/${user.id}/role`).set(auth(admin)).send({ role: "superadmin" });
    expect(res.status).toBe(400);
  });

  it("prevents admins from changing their own role, status or deleting themselves", async () => {
    const admin = await createUser({ role: "admin" });
    const role = await api().patch(`/api/users/${admin.id}/role`).set(auth(admin)).send({ role: "user" });
    const status = await api().patch(`/api/users/${admin.id}/status`).set(auth(admin)).send({ isActive: false });
    const remove = await api().delete(`/api/users/${admin.id}`).set(auth(admin));
    expect([role.status, status.status, remove.status]).toEqual([400, 400, 400]);
  });

  it("deactivates and reactivates a user", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();

    const off = await api().patch(`/api/users/${user.id}/status`).set(auth(admin)).send({ isActive: false });
    expect(off.body.data.isActive).toBe(false);
    expect((await api().get("/api/auth/me").set(auth(user))).status).toBe(401);

    const on = await api().patch(`/api/users/${user.id}/status`).set(auth(admin)).send({ isActive: true });
    expect(on.body.data.isActive).toBe(true);
  });

  it("deletes a user and keeps their tasks unassigned", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const project = await prisma.project.create({
      data: { name: "P", members: { create: [{ userId: user.id }] } },
    });
    const task = await prisma.task.create({
      data: { title: "T", projectId: project.id, position: 0, assignedToId: user.id, createdById: user.id },
    });

    const res = await api().delete(`/api/users/${user.id}`).set(auth(admin));
    expect(res.status).toBe(204);

    const saved = await prisma.task.findUniqueOrThrow({ where: { id: task.id } });
    expect(saved.assignedToId).toBeNull();
    expect(saved.createdById).toBeNull();
    expect(await prisma.projectMember.count({ where: { userId: user.id } })).toBe(0);
  });

  it("returns 404 for unknown users and 400 for invalid ids", async () => {
    const admin = await createUser({ role: "admin" });
    const missing = await api().get("/api/users/00000000-0000-4000-8000-000000000000").set(auth(admin));
    const invalid = await api().get("/api/users/not-a-uuid").set(auth(admin));
    expect(missing.status).toBe(404);
    expect(invalid.status).toBe(400);
  });
});
