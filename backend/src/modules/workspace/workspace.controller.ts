
import type { Request, Response } from "express";
import { ZodError } from "zod";

import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";

import {
  createWorkspaceSchema,
  updateWorkspaceSchema,
  addWorkspaceMemberSchema,
  updateWorkspaceMemberRoleSchema,
} from "./workspace.schemas.js";

import {
  createWorkspace,
  getMyWorkspaces,
  getWorkspaceDetails,
  updateWorkspace,
  getWorkspaceMembers,
  addWorkspaceMember,
  updateWorkspaceMemberRole,
  removeWorkspaceMember,
} from "./workspace.service.js";

function getWorkspaceId(req: Request): number | null {
  const id = Number(req.params.workspaceId);

  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function getTargetUserId(req: Request): number | null {
  const id = Number(req.params.userId);

  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function handleWorkspaceError(
  error: unknown,
  res: Response,
  fallbackMessage: string,
) {
  if (error instanceof Error) {
    const statusMap: Record<string, { status: number; message: string }> = {
      WORKSPACE_ACCESS_DENIED: {
        status: 403,
        message: "You do not have access to this workspace",
      },
      WORKSPACE_NOT_FOUND: {
        status: 404,
        message: "Workspace not found",
      },
      WORKSPACE_UPDATE_FORBIDDEN: {
        status: 403,
        message: "Only workspace owners and admins can update workspace settings",
      },
      WORKSPACE_PERMISSION_DENIED: {
        status: 403,
        message: "You do not have permission to manage workspace members",
      },
      USER_NOT_FOUND: {
        status: 404,
        message: "No registered DevFlow user found with this email",
      },
      MEMBER_ALREADY_EXISTS: {
        status: 409,
        message: "This user is already a workspace member",
      },
      MEMBER_NOT_FOUND: {
        status: 404,
        message: "Workspace member not found",
      },
      OWNER_ROLE_PROTECTED: {
        status: 403,
        message: "Workspace owner role cannot be changed or removed",
      },
      ONLY_OWNER_CAN_ASSIGN_ADMIN: {
        status: 403,
        message: "Only the workspace owner can assign the ADMIN role",
      },
      ONLY_OWNER_CAN_MANAGE_ADMIN: {
        status: 403,
        message: "Only the workspace owner can manage ADMIN members",
      },
    };

    const mapped = statusMap[error.message];

    if (mapped) {
      res.status(mapped.status).json({
        success: false,
        message: mapped.message,
      });
      return;
    }
  }

  console.error(fallbackMessage, error);

  res.status(500).json({
    success: false,
    message: fallbackMessage,
  });
}

export async function createWorkspaceController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const input = createWorkspaceSchema.parse(req.body);

    const workspace = await createWorkspace(authReq.user!.id, {
      name: input.name,
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
    });

    res.status(201).json({
      success: true,
      message: "Workspace created successfully",
      data: workspace,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace details",
        errors: error.issues,
      });
      return;
    }

    handleWorkspaceError(error, res, "Unable to create workspace");
  }
}

export async function getMyWorkspacesController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const workspaces = await getMyWorkspaces(authReq.user!.id);

    res.status(200).json({
      success: true,
      count: workspaces.length,
      data: workspaces,
    });
  } catch (error) {
    handleWorkspaceError(error, res, "Unable to fetch workspaces");
  }
}

export async function getWorkspaceDetailsController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const workspaceId = getWorkspaceId(req);

    if (!workspaceId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace ID",
      });
      return;
    }

    const workspace = await getWorkspaceDetails(
      authReq.user!.id,
      workspaceId,
    );

    res.status(200).json({
      success: true,
      data: workspace,
    });
  } catch (error) {
    handleWorkspaceError(error, res, "Unable to fetch workspace");
  }
}

export async function updateWorkspaceController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const workspaceId = getWorkspaceId(req);

    if (!workspaceId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace ID",
      });
      return;
    }

    const input = updateWorkspaceSchema.parse(req.body);

    const workspace = await updateWorkspace(
      authReq.user!.id,
      workspaceId,
      {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
      },
    );

    res.status(200).json({
      success: true,
      message: "Workspace updated successfully",
      data: workspace,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace details",
        errors: error.issues,
      });
      return;
    }

    handleWorkspaceError(error, res, "Unable to update workspace");
  }
}

// TEAM MANAGEMENT

export async function getWorkspaceMembersController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const workspaceId = getWorkspaceId(req);

    if (!workspaceId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace ID",
      });
      return;
    }

    const members = await getWorkspaceMembers(
      authReq.user!.id,
      workspaceId,
    );

    res.status(200).json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (error) {
    handleWorkspaceError(error, res, "Unable to fetch workspace members");
  }
}

export async function addWorkspaceMemberController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const workspaceId = getWorkspaceId(req);

    if (!workspaceId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace ID",
      });
      return;
    }

    const input = addWorkspaceMemberSchema.parse(req.body);

    const member = await addWorkspaceMember(
      authReq.user!.id,
      workspaceId,
      input,
    );

    res.status(201).json({
      success: true,
      message: "Workspace member added successfully",
      data: member,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Invalid member details",
        errors: error.issues,
      });
      return;
    }

    handleWorkspaceError(error, res, "Unable to add workspace member");
  }
}

export async function updateWorkspaceMemberRoleController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const workspaceId = getWorkspaceId(req);
    const targetUserId = getTargetUserId(req);

    if (!workspaceId || !targetUserId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace or user ID",
      });
      return;
    }

    const input = updateWorkspaceMemberRoleSchema.parse(req.body);

    const member = await updateWorkspaceMemberRole(
      authReq.user!.id,
      workspaceId,
      targetUserId,
      input,
    );

    res.status(200).json({
      success: true,
      message: "Member role updated successfully",
      data: member,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Invalid member role",
        errors: error.issues,
      });
      return;
    }

    handleWorkspaceError(error, res, "Unable to update member role");
  }
}

export async function removeWorkspaceMemberController(
  req: Request,
  res: Response,
) {
  try {
    const authReq = req as AuthenticatedRequest;
    const workspaceId = getWorkspaceId(req);
    const targetUserId = getTargetUserId(req);

    if (!workspaceId || !targetUserId) {
      res.status(400).json({
        success: false,
        message: "Invalid workspace or user ID",
      });
      return;
    }

    const result = await removeWorkspaceMember(
      authReq.user!.id,
      workspaceId,
      targetUserId,
    );

    res.status(200).json({
      success: true,
      message: "Workspace member removed successfully",
      data: result,
    });
  } catch (error) {
    handleWorkspaceError(error, res, "Unable to remove workspace member");
  }
}
