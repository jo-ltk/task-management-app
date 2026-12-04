import { Router } from "express";
import * as users from "../controllers/user.controller";
import { authenticate, requireRole } from "../middleware/auth";

// All user management is admin only.
const router = Router();
router.use(authenticate, requireRole("admin"));

router.get("/", users.list);
router.post("/", users.create);
router.get("/:id", users.get);
router.patch("/:id", users.update);
router.patch("/:id/role", users.updateRole);
router.patch("/:id/status", users.updateStatus);
router.delete("/:id", users.remove);

export default router;
