import express from "express";
import cors from "cors";
import { config } from "./config";
import healthRouter from "./routes/health";
import { errorHandler, notFound } from "./middleware/errorHandler";

const app = express();

app.use(cors({ origin: config.clientUrl }));
app.use(express.json());

app.use("/api/health", healthRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
