import app from "./app";
import { config } from "./config";

const server = app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port} (${config.nodeEnv})`);
});

server.on("error", (error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
