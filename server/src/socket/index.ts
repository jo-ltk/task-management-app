import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { config } from "../config";
import { authenticateToken } from "../services/auth.service";
import { getAccessibleProjectIds } from "../services/access.service";
import { readBearerToken, verifyToken } from "../utils/jwt";
import { rooms, setIo, type IoServer } from "./events";

/**
 * Socket.IO setup.
 *
 * Clients connect with `io(url, { auth: { token } })`. The token is checked the
 * same way as for REST requests. Each socket joins:
 *   - `user:<id>`     its own room (used to disconnect or update one user)
 *   - `project:<id>`  every project the user is a member of
 *   - `admins`        admins only; receives events for all projects
 */
export function createSocketServer(httpServer: HttpServer): IoServer {
  const io: IoServer = new Server(httpServer, {
    cors: { origin: config.clientUrls, credentials: true },
  });

  io.use(async (socket, next) => {
    try {
      const authToken: unknown = socket.handshake.auth?.token;
      const token =
        typeof authToken === "string" ? authToken : readBearerToken(socket.handshake.headers.authorization);
      const user = token ? await authenticateToken(token) : null;
      if (!token || !user) {
        next(new Error("Unauthorized"));
        return;
      }

      socket.data.user = user;

      // Join rooms before the connection is accepted so no early event is missed.
      await socket.join(rooms.user(user.id));
      if (user.role === "admin") {
        await socket.join(rooms.admins);
      } else {
        const projectIds = (await getAccessibleProjectIds(user)) ?? [];
        await socket.join(projectIds.map(rooms.project));
      }

      // Close the connection when the token expires.
      const exp = verifyToken(token)?.exp;
      if (exp) {
        const timer = setTimeout(() => socket.disconnect(true), Math.max(exp * 1000 - Date.now(), 0));
        socket.once("disconnect", () => clearTimeout(timer));
      }
      next();
    } catch (error) {
      console.error("Socket connection setup failed:", error);
      next(new Error("Connection failed"));
    }
  });

  setIo(io);
  return io;
}
