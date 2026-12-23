
import type { Request, Response } from "express";
import { ZodError } from "zod";

import {
  createTaskSchema,
  updateTaskSchema,
} from "./task.schemas.js";

import {
  createTask,
  getProjectTasks,
  updateTask,
  deleteTask,
} from "./task.service.js";

function handleError(error: unknown, res: Response) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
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
    TASK_NOT_FOUND: 404,
    TASK_ASSIGNEE_NOT_MEMBER: 400,
    NO_TASK_CHANGES: 400,
  };

  return res.status(statusCodes[message] ?? 500).json({
    success: false,
    message,
  });
}

function getAuthenticatedUserId(req: Request): number {
  const user = (req as Request & {
    user?: { id?: number };
  }).user;

  if (!user?.id) {
    throw new Error("UNAUTHORIZED");
  }

  return Number(user.id);
}

export async function createTaskController(
  req: Request,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);
    const workspaceId = Number(req.params.workspaceId);
    const projectId = Number(req.params.projectId);

    if (
      !Number.isInteger(workspaceId) ||
      workspaceId <= 0 ||
      !Number.isInteger(projectId) ||
      projectId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid workspace or project ID",
      });
    }

    const input = createTaskSchema.parse(req.body);

    const task = await createTask(
      userId,
      workspaceId,
      projectId,
      input,
    );

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    return handleError(error, res);
  }
}

export async function getProjectTasksController(
  req: Request,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);
    const workspaceId = Number(req.params.workspaceId);
    const projectId = Number(req.params.projectId);

    if (
      !Number.isInteger(workspaceId) ||
      workspaceId <= 0 ||
      !Number.isInteger(projectId) ||
      projectId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid workspace or project ID",
      });
    }

    const tasks = await getProjectTasks(
      userId,
      workspaceId,
      projectId,
    );

    return res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    return handleError(error, res);
  }
}

export async function updateTaskController(
  req: Request,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);
    const workspaceId = Number(req.params.workspaceId);
    const projectId = Number(req.params.projectId);
    const taskId = Number(req.params.taskId);

    if (
      !Number.isInteger(workspaceId) ||
      workspaceId <= 0 ||
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      !Number.isInteger(taskId) ||
      taskId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid workspace, project or task ID",
      });
    }

    const input = updateTaskSchema.parse(req.body);

    const task = await updateTask(
      userId,
      workspaceId,
      projectId,
      taskId,
      input,
    );

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    return handleError(error, res);
  }
}

export async function deleteTaskController(
  req: Request,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);
    const workspaceId = Number(req.params.workspaceId);
    const projectId = Number(req.params.projectId);
    const taskId = Number(req.params.taskId);

    if (
      !Number.isInteger(workspaceId) ||
      workspaceId <= 0 ||
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      !Number.isInteger(taskId) ||
      taskId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid workspace, project or task ID",
      });
    }

    await deleteTask(
      userId,
      workspaceId,
      projectId,
      taskId,
    );

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    return handleError(error, res);
  }
}
