
import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";
import { ZodError } from "zod";

import {
  createIssueSchema,
  updateIssueSchema,
} from "./issue.schemas.js";

import {
  createIssue,
  getWorkspaceIssues,
  updateIssue,
  deleteIssue,
} from "./issue.service.js";

function getAuthenticatedUserId(req: AuthenticatedRequest): number {
  if (!req.user?.id) {
    throw new Error("UNAUTHORIZED");
  }

  return req.user.id;
}

function handleError(res: Response, error: unknown) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: "Validation failed",
      errors: error.issues,
    });
  }

  const message =
    error instanceof Error ? error.message : "INTERNAL_SERVER_ERROR";

  const statusCodes: Record<string, number> = {
    UNAUTHORIZED: 401,
    WORKSPACE_ACCESS_DENIED: 403,
    PROJECT_NOT_FOUND: 404,
    ISSUE_NOT_FOUND: 404,
    ISSUE_ASSIGNEE_NOT_MEMBER: 400,
    NO_ISSUE_CHANGES: 400,
  };

  const statusCode = statusCodes[message] ?? 500;

  return res.status(statusCode).json({
    message:
      statusCode === 500
        ? "Something went wrong while processing the issue"
        : message,
  });
}

export async function createIssueController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);
    const workspaceId = Number(req.params.workspaceId);

    if (!Number.isInteger(workspaceId) || workspaceId <= 0) {
      return res.status(400).json({ message: "Invalid workspace ID" });
    }

    const input = createIssueSchema.parse(req.body);
    const issue = await createIssue(userId, workspaceId, input);

    return res.status(201).json({
      message: "Issue created successfully",
      issue,
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function getWorkspaceIssuesController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);
    const workspaceId = Number(req.params.workspaceId);

    if (!Number.isInteger(workspaceId) || workspaceId <= 0) {
      return res.status(400).json({ message: "Invalid workspace ID" });
    }

    const issues = await getWorkspaceIssues(userId, workspaceId);

    return res.status(200).json({ issues });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function updateIssueController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);
    const workspaceId = Number(req.params.workspaceId);
    const issueId = Number(req.params.issueId);

    if (
      !Number.isInteger(workspaceId) ||
      workspaceId <= 0 ||
      !Number.isInteger(issueId) ||
      issueId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid workspace or issue ID",
      });
    }

    const input = updateIssueSchema.parse(req.body);

    const issue = await updateIssue(
      userId,
      workspaceId,
      issueId,
      input,
    );

    return res.status(200).json({
      message: "Issue updated successfully",
      issue,
    });
  } catch (error) {
    return handleError(res, error);
  }
}

export async function deleteIssueController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);
    const workspaceId = Number(req.params.workspaceId);
    const issueId = Number(req.params.issueId);

    if (
      !Number.isInteger(workspaceId) ||
      workspaceId <= 0 ||
      !Number.isInteger(issueId) ||
      issueId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid workspace or issue ID",
      });
    }

    await deleteIssue(userId, workspaceId, issueId);

    return res.status(200).json({
      message: "Issue deleted successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
}
