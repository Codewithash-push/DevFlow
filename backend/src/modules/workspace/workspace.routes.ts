
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";

import {
  createWorkspaceController,
  getMyWorkspacesController,
  getWorkspaceDetailsController,
  updateWorkspaceController,
  getWorkspaceMembersController,
  addWorkspaceMemberController,
  updateWorkspaceMemberRoleController,
  removeWorkspaceMemberController,
} from "./workspace.controller.js";

const router = Router();

router.use(requireAuth);

router.post("/", createWorkspaceController);
router.get("/", getMyWorkspacesController);

router.get("/:workspaceId/members", getWorkspaceMembersController);
router.post("/:workspaceId/members", addWorkspaceMemberController);

router.patch(
  "/:workspaceId/members/:userId/role",
  updateWorkspaceMemberRoleController,
);

router.delete(
  "/:workspaceId/members/:userId",
  removeWorkspaceMemberController,
);

router.patch("/:workspaceId", updateWorkspaceController);
router.get("/:workspaceId", getWorkspaceDetailsController);

export default router;
