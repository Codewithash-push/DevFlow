import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";

import {
  getTaskCommentsController,
  getIssueCommentsController,
  createTaskCommentController,
  createIssueCommentController,
  deleteCommentController,
} from "./comment.controller.js";

const router = Router();

router.use(requireAuth);

// Task comments
router.get("/task/:taskId", getTaskCommentsController);
router.post("/task/:taskId", createTaskCommentController);

// Issue comments
router.get("/issue/:issueId", getIssueCommentsController);
router.post("/issue/:issueId", createIssueCommentController);

// Delete own comment
router.delete("/:id", deleteCommentController);

export default router;
