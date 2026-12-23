
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";

import {
  createTaskController,
  getProjectTasksController,
  updateTaskController,
  deleteTaskController,
} from "./task.controller.js";

const router = Router();

router.use(requireAuth);

router.post("/:workspaceId/:projectId", createTaskController);

router.get("/:workspaceId/:projectId", getProjectTasksController);

router.put(
  "/:workspaceId/:projectId/:taskId",
  updateTaskController,
);

router.delete(
  "/:workspaceId/:projectId/:taskId",
  deleteTaskController,
);

export default router;
