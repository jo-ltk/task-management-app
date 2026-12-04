import { Router } from "express";
import * as projects from "../controllers/project.controller";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();
router.use(authenticate);

const adminOnly = requireRole("admin");

// Read access is checked per project in the service (admin or member).
router.get("/", projects.list);
router.get("/:id", projects.get);
router.get("/:id/members", projects.listMembers);

router.post("/", adminOnly, projects.create);
router.patch("/:id", adminOnly, projects.update);
router.delete("/:id", adminOnly, projects.remove);
router.post("/:id/members", adminOnly, projects.addMember);
router.delete("/:id/members/:userId", adminOnly, projects.removeMember);

export default router;
