import { Router } from "express";
import * as tasks from "../controllers/task.controller";
import { authenticate } from "../middleware/auth";

// Project membership and per-task permissions are checked in the task service.
const router = Router();
router.use(authenticate);

router.get("/", tasks.list);
router.post("/", tasks.create);
router.get("/:id", tasks.get);
router.patch("/:id", tasks.update);
router.patch("/:id/assign", tasks.assign);
router.patch("/:id/status", tasks.changeStatus);
router.patch("/:id/priority", tasks.changePriority);
router.patch("/:id/move", tasks.move);
router.delete("/:id", tasks.remove);

export default router;
