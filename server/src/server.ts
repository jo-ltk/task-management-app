import { createServer } from "node:http";
import app from "./app";
import { config } from "./config";
import { prisma } from "./lib/prisma";
import { createSocketServer } from "./socket";

const httpServer = createServer(app);
const io = createSocketServer(httpServer);

httpServer.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port} (${config.nodeEnv})`);
});

httpServer.on("error", (error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});

async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`);
  await io.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
