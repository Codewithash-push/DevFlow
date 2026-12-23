
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";

import {
  createIssueController,
  getWorkspaceIssuesController,
  updateIssueController,
  deleteIssueController,
} from "./issue.controller.js";

const router = Router();

router.use(requireAuth);

router.post("/:workspaceId", createIssueController);

router.get("/:workspaceId", getWorkspaceIssuesController);

router.put("/:workspaceId/:issueId", updateIssueController);

router.delete("/:workspaceId/:issueId", deleteIssueController);

export default router;
