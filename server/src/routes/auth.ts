import { Router } from "express";
import * as auth from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.post("/login", auth.login);
router.get("/me", authenticate, auth.me);
router.patch("/me", authenticate, auth.updateMe);
router.post("/logout", authenticate, auth.logout);

export default router;
