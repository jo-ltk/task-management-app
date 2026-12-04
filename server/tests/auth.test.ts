import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { signToken } from "../src/utils/jwt";
import { api, auth, createUser, PASSWORD, resetDatabase } from "./helpers";

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe("POST /api/auth/login", () => {
  it("returns a token and the user without the password hash", async () => {
    const user = await createUser();
    const res = await api().post("/api/auth/login").send({ email: user.email.toUpperCase(), password: PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({ id: user.id, email: user.email, role: "user", isActive: true });
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|password_hash|tokenVersion/);
  });

  it("stores a bcrypt hash, never the plain password", async () => {
    const user = await createUser();
    const saved = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(saved.passwordHash).not.toBe(PASSWORD);
    expect(saved.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it("rejects a wrong password and an unknown email with the same 401", async () => {
    const user = await createUser();
    const wrong = await api().post("/api/auth/login").send({ email: user.email, password: "wrong-password" });
    const unknown = await api().post("/api/auth/login").send({ email: "nobody@example.com", password: PASSWORD });

    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error).toBe(unknown.body.error);
  });

  it("rejects a deactivated account", async () => {
    const user = await createUser({ isActive: false });
    const res = await api().post("/api/auth/login").send({ email: user.email, password: PASSWORD });
    expect(res.status).toBe(403);
  });

  it("validates the request body", async () => {
    const res = await api().post("/api/auth/login").send({ email: "" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
    expect(res.body.details).toEqual(expect.any(Array));
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await api().post("/api/auth/login").set("Content-Type", "application/json").send("{bad json");
    expect(res.status).toBe(400);
  });
});

describe("protected routes", () => {
  it("require a token", async () => {
    const res = await api().get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("reject an invalid or tampered token", async () => {
    const user = await createUser();
    const res = await api().get("/api/auth/me").set(auth({ token: `${user.token}x` }));
    expect(res.status).toBe(401);
  });

  it("reject a token for a deactivated user", async () => {
    const user = await createUser();
    await prisma.user.update({ where: { id: user.id }, data: { isActive: false } });
    const res = await api().get("/api/auth/me").set(auth(user));
    expect(res.status).toBe(401);
  });

  it("return the current user for a valid token", async () => {
    const user = await createUser();
    const res = await api().get("/api/auth/me").set(auth(user));
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(user.id);
  });
});

describe("POST /api/auth/logout", () => {
  it("invalidates the token", async () => {
    const user = await createUser();
    const logout = await api().post("/api/auth/logout").set(auth(user));
    expect(logout.status).toBe(204);

    const res = await api().get("/api/auth/me").set(auth(user));
    expect(res.status).toBe(401);
  });

  it("does not affect a token issued after logout", async () => {
    const user = await createUser();
    await api().post("/api/auth/logout").set(auth(user));
    const fresh = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    const res = await api().get("/api/auth/me").set(auth({ token: signToken(user.id, fresh.tokenVersion) }));
    expect(res.status).toBe(200);
  });
});

describe("PATCH /api/auth/me", () => {
  it("lets a user change their own name and email", async () => {
    const user = await createUser();
    const res = await api()
      .patch("/api/auth/me")
      .set(auth(user))
      .send({ name: "New Name", email: "New.Email@Example.com" });

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ id: user.id, name: "New Name", email: "new.email@example.com", role: "user" });
  });

  it("rejects an email used by another account", async () => {
    const user = await createUser();
    const other = await createUser();
    const res = await api().patch("/api/auth/me").set(auth(user)).send({ email: other.email });
    expect(res.status).toBe(409);
  });

  it("does not allow changing role, status or password", async () => {
    const user = await createUser();
    for (const body of [{ role: "admin" }, { isActive: false }, { password: "another-password" }]) {
      const res = await api().patch("/api/auth/me").set(auth(user)).send(body);
      expect(res.status).toBe(400);
    }
    const saved = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(saved.role).toBe("user");
  });

  it("rejects an empty body", async () => {
    const user = await createUser();
    const res = await api().patch("/api/auth/me").set(auth(user)).send({});
    expect(res.status).toBe(400);
  });
});
