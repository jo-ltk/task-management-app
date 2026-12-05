import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { config } from "../config";
import { getAccessibleProjectIds } from "../services/access.service";
import { authenticateToken } from "../services/auth.service";
import { readBearerToken, verifyToken } from "../utils/jwt";
import { ADMINS_ROOM, projectRoom, setIo, userRoom, type IoServer } from "./events";

// Clients connect with io(url, { auth: { token } }). The token is checked the same
// way as for REST requests. Each socket joins its own user room, plus the admins room
// (admins) or one room per project it is a member of (normal users).
export function createSocketServer(httpServer: HttpServer): IoServer {
  const io: IoServer = new Server(httpServer, {
    cors: { origin: config.clientUrls, credentials: true },
  });

  io.use(async (socket, next) => {
    try {
      const authToken = socket.handshake.auth?.token;
      const token = typeof authToken === "string" ? authToken : readBearerToken(socket.handshake.headers.authorization);

      const user = token ? await authenticateToken(token) : null;
      if (!token || !user) {
        next(new Error("Unauthorized"));
        return;
      }
      socket.data.user = user;

      // Join the rooms before accepting the connection so no early event is missed.
      await socket.join(userRoom(user.id));
      if (user.role === "admin") {
        await socket.join(ADMINS_ROOM);
      } else {
        const projectIds = (await getAccessibleProjectIds(user)) ?? [];
        await socket.join(projectIds.map(projectRoom));
      }

      // Disconnect when the token expires.
      const exp = verifyToken(token)?.exp;
      if (exp) {
        const msLeft = Math.max(exp * 1000 - Date.now(), 0);
        const timer = setTimeout(() => socket.disconnect(true), msLeft);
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
