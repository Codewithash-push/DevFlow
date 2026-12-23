
import { db } from "../../prisma/db.js";
import {
  createNotification,
} from "../Notifications/notification.service.js";
import type {
  CreateIssueInput,
  UpdateIssueInput,
} from "./issue.schemas.js";

async function sendIssueNotification(input: {
  userId: number;
  title: string;
  message: string;
}) {
  try {
    const user = await db.orm.public.User
      .where((item) => item.id.eq(input.userId))
      .first();

    if (!user || !user.notifyIssueUpdates) {
      return;
    }

    await createNotification({
      userId: input.userId,
      type: "issue",
      title: input.title,
      message: input.message,
      actionUrl: "/issues",
    });
  } catch (error) {
    console.error("Failed to create issue notification:", error);
  }
}

async function verifyWorkspaceMembership(
  userId: number,
  workspaceId: number,
) {
  const membership = await db.orm.public.WorkspaceMember
    .where((member) => member.userId.eq(userId))
    .where((member) => member.workspaceId.eq(workspaceId))
    .first();

  if (!membership) {
    throw new Error("WORKSPACE_ACCESS_DENIED");
  }
}

async function verifyProjectAccess(
  workspaceId: number,
  projectId: number,
) {
  const project = await db.orm.public.Project
    .where((item) => item.id.eq(projectId))
    .where((item) => item.workspaceId.eq(workspaceId))
    .first();

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }
}

async function verifyAssigneeMembership(
  workspaceId: number,
  assigneeId: number,
) {
  const membership = await db.orm.public.WorkspaceMember
    .where((member) => member.workspaceId.eq(workspaceId))
    .where((member) => member.userId.eq(assigneeId))
    .first();

  if (!membership) {
    throw new Error("ISSUE_ASSIGNEE_NOT_MEMBER");
  }
}

export async function createIssue(
  userId: number,
  workspaceId: number,
  input: CreateIssueInput,
) {
  await verifyWorkspaceMembership(userId, workspaceId);
  await verifyProjectAccess(workspaceId, input.projectId);

  if (input.assigneeId != null) {
    await verifyAssigneeMembership(workspaceId, input.assigneeId);
  }

  const createData: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    labels?: string[];
    workspaceId: number;
    projectId: number;
    createdById: number;
    assigneeId?: number | null;
  } = {
    title: input.title,
    workspaceId,
    projectId: input.projectId,
    createdById: userId,
  };

  if (input.description !== undefined) {
    createData.description = input.description;
  }

  if (input.status !== undefined) {
    createData.status = input.status;
  }

  if (input.priority !== undefined) {
    createData.priority = input.priority;
  }

  if (input.labels !== undefined) {
    createData.labels = input.labels;
  }

  if (input.assigneeId !== undefined) {
    createData.assigneeId = input.assigneeId;
  }

  const createdIssue = await db.orm.public.Issue.create(createData);

  if (
    createdIssue.assigneeId != null &&
    createdIssue.assigneeId !== userId
  ) {
    await sendIssueNotification({
      userId: createdIssue.assigneeId,
      title: "New issue assigned to you",
      message: `The issue "${createdIssue.title}" has been assigned to you.`,
    });
  }

  return createdIssue;
}

export async function getWorkspaceIssues(
  userId: number,
  workspaceId: number,
) {
  await verifyWorkspaceMembership(userId, workspaceId);

  return db.orm.public.Issue
    .where((issue) => issue.workspaceId.eq(workspaceId))
    .all();
}

export async function updateIssue(
  userId: number,
  workspaceId: number,
  issueId: number,
  input: UpdateIssueInput,
) {
  await verifyWorkspaceMembership(userId, workspaceId);

  const existingIssue = await db.orm.public.Issue
    .where((issue) => issue.id.eq(issueId))
    .where((issue) => issue.workspaceId.eq(workspaceId))
    .first();

  if (!existingIssue) {
    throw new Error("ISSUE_NOT_FOUND");
  }

  if (input.projectId !== undefined) {
    await verifyProjectAccess(workspaceId, input.projectId);
  }

  if (input.assigneeId != null) {
    await verifyAssigneeMembership(workspaceId, input.assigneeId);
  }

  const updateData: {
    title?: string;
    description?: string | null;
    status?: string;
    priority?: string;
    labels?: string[];
    projectId?: number;
    assigneeId?: number | null;
  } = {};

  if (input.title !== undefined) {
    updateData.title = input.title;
  }

  if (input.description !== undefined) {
    updateData.description = input.description;
  }

  if (input.status !== undefined) {
    updateData.status = input.status;
  }

  if (input.priority !== undefined) {
    updateData.priority = input.priority;
  }

  if (input.labels !== undefined) {
    updateData.labels = input.labels;
  }

  if (input.projectId !== undefined) {
    updateData.projectId = input.projectId;
  }

  if (input.assigneeId !== undefined) {
    updateData.assigneeId = input.assigneeId;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_ISSUE_CHANGES");
  }

  const updatedIssue = await db.orm.public.Issue
    .where((issue) => issue.id.eq(issueId))
    .where((issue) => issue.workspaceId.eq(workspaceId))
    .update(updateData);

  if (!updatedIssue) {
    throw new Error("ISSUE_NOT_FOUND");
  }

  const assigneeChanged =
    input.assigneeId !== undefined &&
    input.assigneeId !== existingIssue.assigneeId;

  if (
    assigneeChanged &&
    updatedIssue.assigneeId != null &&
    updatedIssue.assigneeId !== userId
  ) {
    await sendIssueNotification({
      userId: updatedIssue.assigneeId,
      title: "Issue assigned to you",
      message: `The issue "${updatedIssue.title}" has been assigned to you.`,
    });
  }

  const statusChanged =
    input.status !== undefined &&
    input.status !== existingIssue.status;

  if (
    statusChanged &&
    updatedIssue.assigneeId != null &&
    updatedIssue.assigneeId !== userId
  ) {
    await sendIssueNotification({
      userId: updatedIssue.assigneeId,
      title: "Issue status updated",
      message: `The issue "${updatedIssue.title}" status changed to ${updatedIssue.status}.`,
    });
  }

  return updatedIssue;
}

export async function deleteIssue(
  userId: number,
  workspaceId: number,
  issueId: number,
) {
  await verifyWorkspaceMembership(userId, workspaceId);

  const existingIssue = await db.orm.public.Issue
    .where((issue) => issue.id.eq(issueId))
    .where((issue) => issue.workspaceId.eq(workspaceId))
    .first();

  if (!existingIssue) {
    throw new Error("ISSUE_NOT_FOUND");
  }

  return db.orm.public.Issue
    .where((issue) => issue.id.eq(issueId))
    .where((issue) => issue.workspaceId.eq(workspaceId))
    .delete();
}
