
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";
import {
  createProjectController,
  getWorkspaceProjectsController,
  getProjectDetailsController,
  updateProjectController,
} from "./project.controller.js";

const router = Router();

router.use(requireAuth);

// Create a project inside a workspace
router.post("/:workspaceId", createProjectController);

// Get all projects of a workspace
router.get("/:workspaceId", getWorkspaceProjectsController);

// Get details of a specific project
router.get("/:workspaceId/:projectId", getProjectDetailsController);

// Update an existing project
router.put("/:workspaceId/:projectId", updateProjectController);

export default router;
