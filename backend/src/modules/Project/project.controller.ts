
import type { Request, Response } from "express";
import { ZodError } from "zod";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";
import {
  createProjectSchema,
  updateProjectSchema,
} from "./project.schemas.js";
import {
  createProject,
  getWorkspaceProjects,
  getProjectDetails,
  updateProject,
} from "./project.service.js";

function parseId(value: string | string[] | undefined): number | null {
  if (typeof value !== "string") {
    return null;
  }

  const id = Number(value);

  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function handleError(error: unknown, res: Response) {
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Invalid project details",
      errors: error.issues,
    });
    return;
  }

  if (error instanceof Error) {
    if (error.message === "WORKSPACE_ACCESS_DENIED") {
      res.status(403).json({
        success: false,
        message: "You do not have access to this workspace",
      });
      return;
    }

    if (error.message === "PROJECT_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    if (error.message === "NO_PROJECT_CHANGES") {
      res.status(400).json({
        success: false,
        message: "No project changes were provided",
      });
      return;
    }
  }

  console.error("Project controller error:", error);

  res.status(500).json({
    success: false,
    message: "Something went wrong while processing the project request",
  });
}

export async function createProjectController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const workspaceId = parseId(req.params.workspaceId);

    if (!workspaceId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace ID",
      });
      return;
    }

    const input = createProjectSchema.parse(req.body);

    const project = await createProject(
      authReq.user!.id,
      workspaceId,
      input,
    );

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function getWorkspaceProjectsController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const workspaceId = parseId(req.params.workspaceId);

    if (!workspaceId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace ID",
      });
      return;
    }

    const projects = await getWorkspaceProjects(
      authReq.user!.id,
      workspaceId,
    );

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function getProjectDetailsController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;

    const workspaceId = parseId(req.params.workspaceId);
    const projectId = parseId(req.params.projectId);

    if (!workspaceId || !projectId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace or project ID",
      });
      return;
    }

    const project = await getProjectDetails(
      authReq.user!.id,
      workspaceId,
      projectId,
    );

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function updateProjectController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;

    const workspaceId = parseId(req.params.workspaceId);
    const projectId = parseId(req.params.projectId);

    if (!workspaceId || !projectId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace or project ID",
      });
      return;
    }

    const input = updateProjectSchema.parse(req.body);

    const project = await updateProject(
      authReq.user!.id,
      workspaceId,
      projectId,
      input,
    );

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    handleError(error, res);
  }
}
