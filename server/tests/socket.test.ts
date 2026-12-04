import { createServer, type Server as HttpServer } from "node:http";
import type { AddressInfo } from "node:net";
import { io as connect, type Socket } from "socket.io-client";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../src/app";
import { prisma } from "../src/lib/prisma";
import { createSocketServer } from "../src/socket";
import { setIo, type IoServer } from "../src/socket/events";
import { auth, createProject, createTask, createUser, resetDatabase } from "./helpers";
import request from "supertest";

let httpServer: HttpServer;
let io: IoServer;
let url: string;
const sockets: Socket[] = [];

beforeAll(async () => {
  httpServer = createServer(app);
  io = createSocketServer(httpServer);
  await new Promise<void>((resolve) => httpServer.listen(0, resolve));
  url = `http://localhost:${(httpServer.address() as AddressInfo).port}`;
});

afterAll(async () => {
  setIo(null);
  await io.close();
  await prisma.$disconnect();
});

beforeEach(resetDatabase);

afterEach(() => {
  sockets.splice(0).forEach((socket) => socket.disconnect());
});

const api = () => request(httpServer);

function open(token?: string): Socket {
  const socket = connect(url, { auth: token ? { token } : {}, transports: ["websocket"], reconnection: false });
  sockets.push(socket);
  return socket;
}

function connected(token: string): Promise<Socket> {
  const socket = open(token);
  return new Promise((resolve, reject) => {
    socket.once("connect", () => resolve(socket));
    socket.once("connect_error", reject);
  });
}

function nextEvent<T = unknown>(socket: Socket, event: string, timeout = 5000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timed out waiting for ${event}`)), timeout);
    socket.once(event, (payload: T) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

/** Resolves true if the event arrives within the window, false otherwise. */
function receives(socket: Socket, event: string, windowMs = 1500): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), windowMs);
    socket.once(event, () => {
      clearTimeout(timer);
      resolve(true);
    });
  });
}

describe("socket authentication", () => {
  it("rejects connections without a token", async () => {
    const socket = open();
    const error = await nextEvent<Error>(socket, "connect_error");
    expect(error.message).toBe("Unauthorized");
  });

  it("rejects an invalid token", async () => {
    const socket = open("not-a-jwt");
    const error = await nextEvent<Error>(socket, "connect_error");
    expect(error.message).toBe("Unauthorized");
  });

  it("rejects a token of a deactivated user", async () => {
    const user = await createUser();
    await prisma.user.update({ where: { id: user.id }, data: { isActive: false } });
    const error = await nextEvent<Error>(open(user.token), "connect_error");
    expect(error.message).toBe("Unauthorized");
  });

  it("accepts a valid token", async () => {
    const user = await createUser();
    const socket = await connected(user.token);
    expect(socket.connected).toBe(true);
  });

  it("disconnects the user on logout", async () => {
    const user = await createUser();
    const socket = await connected(user.token);
    const disconnected = nextEvent(socket, "disconnect");
    await api().post("/api/auth/logout").set(auth(user));
    await expect(disconnected).resolves.toBeDefined();
  });
});

describe("socket project rooms", () => {
  it("sends task events only to members of the project and to admins", async () => {
    const admin = await createUser({ role: "admin" });
    const member = await createUser();
    const outsider = await createUser();
    const project = await createProject([member.id]);
    await createProject([outsider.id]);

    const [memberSocket, outsiderSocket, adminSocket] = await Promise.all([
      connected(member.token),
      connected(outsider.token),
      connected(admin.token),
    ]);

    const memberEvent = nextEvent<{ task: { title: string } }>(memberSocket, "task:created");
    const adminEvent = nextEvent<{ task: { title: string } }>(adminSocket, "task:created");
    const outsiderGot = receives(outsiderSocket, "task:created");

    await api().post("/api/tasks").set(auth(member)).send({ title: "Realtime", projectId: project.id });

    expect((await memberEvent).task.title).toBe("Realtime");
    expect((await adminEvent).task.title).toBe("Realtime");
    expect(await outsiderGot).toBe(false);
  });

  it("emits update, status, assignment, reorder and delete events", async () => {
    const user = await createUser();
    const teammate = await createUser();
    const project = await createProject([user.id, teammate.id]);
    const task = await createTask(project.id, { createdById: user.id });
    await createTask(project.id);
    const socket = await connected(teammate.token);

    const assigned = nextEvent<{ task: { assigneeId: string }; previousAssigneeId: null }>(socket, "task:assigned");
    await api().patch(`/api/tasks/${task.id}/assign`).set(auth(user)).send({ assigneeId: teammate.id });
    expect(await assigned).toMatchObject({ task: { assigneeId: teammate.id }, previousAssigneeId: null });

    const updated = nextEvent<{ task: { status: string } }>(socket, "task:updated");
    const statusChanged = nextEvent<{ previousStatus: string }>(socket, "task:status_changed");
    const reordered = nextEvent<{ projectId: string; tasks: unknown[] }>(socket, "task:reordered");
    await api().patch(`/api/tasks/${task.id}/status`).set(auth(user)).send({ status: "in-progress" });
    expect((await updated).task.status).toBe("in-progress");
    expect((await statusChanged).previousStatus).toBe("todo");
    expect((await reordered).projectId).toBe(project.id);

    const deleted = nextEvent<{ taskId: string }>(socket, "task:deleted");
    await api().delete(`/api/tasks/${task.id}`).set(auth(user));
    expect((await deleted).taskId).toBe(task.id);
  });

  it("joins a user to the room when added to a project and removes them when removed", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const project = await createProject([]);
    const socket = await connected(user.token);

    const added = nextEvent<{ projectId: string; member: { id: string } }>(socket, "project:member_added");
    await api().post(`/api/projects/${project.id}/members`).set(auth(admin)).send({ userId: user.id });
    expect(await added).toMatchObject({ projectId: project.id, member: { id: user.id } });

    const created = nextEvent(socket, "task:created");
    await api().post("/api/tasks").set(auth(admin)).send({ title: "After join", projectId: project.id });
    await expect(created).resolves.toBeDefined();

    const removed = nextEvent<{ userId: string }>(socket, "project:member_removed");
    await api().delete(`/api/projects/${project.id}/members/${user.id}`).set(auth(admin));
    expect((await removed).userId).toBe(user.id);

    const afterRemoval = receives(socket, "task:created");
    await api().post("/api/tasks").set(auth(admin)).send({ title: "After leave", projectId: project.id });
    expect(await afterRemoval).toBe(false);
  });

  it("disconnects a user when they are deactivated", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();
    const socket = await connected(user.token);
    const disconnected = nextEvent(socket, "disconnect");
    await api().patch(`/api/users/${user.id}/status`).set(auth(admin)).send({ isActive: false });
    await expect(disconnected).resolves.toBeDefined();
  });
});
