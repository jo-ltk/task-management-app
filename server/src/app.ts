import express from "express";
import cors from "cors";
import helmet from "helmet";
import { config } from "./config";
import healthRouter from "./routes/health";
import authRouter from "./routes/auth";
import usersRouter from "./routes/users";
import projectsRouter from "./routes/projects";
import tasksRouter from "./routes/tasks";
import { errorHandler, notFound } from "./middleware/errorHandler";

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: config.clientUrls }));
app.use(express.json({ limit: "100kb" }));

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/tasks", tasksRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
