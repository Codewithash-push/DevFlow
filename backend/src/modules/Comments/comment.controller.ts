
import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";

import {
  getTaskComments,
  getIssueComments,
  createTaskComment,
  createIssueComment,
  deleteComment,
} from "./comment.service.js";

function getPositiveId(
  value: string | string[] | undefined,
): number | null {
  if (typeof value !== "string") return null;

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

function handleAccessError(error: unknown, res: Response) {
  if (!(error instanceof Error)) return false;

  if (error.message === "FORBIDDEN") {
    res.status(403).json({
      success: false,
      message: "You are not a member of this workspace",
    });
    return true;
  }

  if (
    error.message === "TASK_NOT_FOUND" ||
    error.message === "ISSUE_NOT_FOUND"
  ) {
    res.status(404).json({
      success: false,
      message: "Task or issue not found",
    });
    return true;
  }

  return false;
}

export async function getTaskCommentsController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const taskId = getPositiveId(req.params.taskId);
    const userId = req.user?.id;

    if (!taskId) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const comments = await getTaskComments(taskId, userId);

    return res.status(200).json({
      success: true,
      data: comments,
    });
  } catch (error) {
    if (handleAccessError(error, res)) return;

    console.error("Get task comments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch task comments",
    });
  }
}

export async function getIssueCommentsController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const issueId = getPositiveId(req.params.issueId);
    const userId = req.user?.id;

    if (!issueId) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const comments = await getIssueComments(issueId, userId);

    return res.status(200).json({
      success: true,
      data: comments,
    });
  } catch (error) {
    if (handleAccessError(error, res)) return;

    console.error("Get issue comments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch issue comments",
    });
  }
}

export async function createTaskCommentController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const taskId = getPositiveId(req.params.taskId);
    const userId = req.user?.id;

    if (!taskId) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const content =
      typeof req.body.content === "string"
        ? req.body.content.trim()
        : "";

    if (!content || content.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Comment must contain 1-5000 characters",
      });
    }

    const comment = await createTaskComment({
      taskId,
      userId,
      content,
    });

    return res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    if (handleAccessError(error, res)) return;

    console.error("Create task comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create task comment",
    });
  }
}

export async function createIssueCommentController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const issueId = getPositiveId(req.params.issueId);
    const userId = req.user?.id;

    if (!issueId) {
      return res.status(400).json({
        success: false,
        message: "Invalid issue ID",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const content =
      typeof req.body.content === "string"
        ? req.body.content.trim()
        : "";

    if (!content || content.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Comment must contain 1-5000 characters",
      });
    }

    const comment = await createIssueComment({
      issueId,
      userId,
      content,
    });

    return res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    if (handleAccessError(error, res)) return;

    console.error("Create issue comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create issue comment",
    });
  }
}

export async function deleteCommentController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const commentId = getPositiveId(req.params.id);
    const userId = req.user?.id;

    if (!commentId) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const result = await deleteComment(commentId, userId);

    return res.status(200).json({
      success: true,
      data: result,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    if (handleAccessError(error, res)) return;

    if (error instanceof Error && error.message === "COMMENT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Comment not found or you are not authorized to delete it",
      });
    }

    console.error("Delete comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete comment",
    });
  }
}
