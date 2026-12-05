import { Router } from "express";
import { config } from "../config";

const router = Router();

router.get("/", (_req, res) => {
  res.json({
    status: "ok",
    environment: config.nodeEnv,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
