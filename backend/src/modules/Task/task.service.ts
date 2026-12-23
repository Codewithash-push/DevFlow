
import { db } from "../../prisma/db.js";
import { createNotification } from "../Notifications/notification.service.js";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "./task.schemas.js";

type TaskStatus = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

type TaskNotificationPreference =
  | "notifyTaskAssignments"
  | "notifyTaskUpdates";

async function sendTaskNotification(input: {
  userId: number;
  title: string;
  message: string;
  preference: TaskNotificationPreference;
}) {
  try {
    const user = await db.orm.public.User
      .where((item) => item.id.eq(input.userId))
      .first();

    if (!user || !user[input.preference]) {
      return;
    }

    await createNotification({
      userId: input.userId,
      type: "task",
      title: input.title,
      message: input.message,
      actionUrl: "/tasks",
    });
  } catch (error) {
    console.error("Task notification creation failed:", error);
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
    .select("id")
    .first();

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }
}

async function verifyAssigneeMembership(
  workspaceId: number,
  assigneeId: number | null,
) {
  if (assigneeId === null) return;

  const membership = await db.orm.public.WorkspaceMember
    .where((member) => member.userId.eq(assigneeId))
    .where((member) => member.workspaceId.eq(workspaceId))
    .first();

  if (!membership) {
    throw new Error("TASK_ASSIGNEE_NOT_MEMBER");
  }
}

export async function createTask(
  userId: number,
  workspaceId: number,
  projectId: number,
  input: CreateTaskInput,
) {
  await verifyWorkspaceMembership(userId, workspaceId);
  await verifyProjectAccess(workspaceId, projectId);

  if (input.assigneeId !== undefined) {
    await verifyAssigneeMembership(workspaceId, input.assigneeId);
  }

  const createData: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    projectId: number;
    createdById: number;
    assigneeId?: number | null;
  } = {
    title: input.title,
    projectId,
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

  if (input.assigneeId !== undefined) {
    createData.assigneeId = input.assigneeId;
  }

  const task = await db.orm.public.Task.create(createData);

  if (input.assigneeId && input.assigneeId !== userId) {
    await sendTaskNotification({
      userId: input.assigneeId,
      title: "New task assigned to you",
      message: `The task "${input.title}" has been assigned to you.`,
      preference: "notifyTaskAssignments",
    });
  }

  return task;
}

export async function getProjectTasks(
  userId: number,
  workspaceId: number,
  projectId: number,
) {
  await verifyWorkspaceMembership(userId, workspaceId);
  await verifyProjectAccess(workspaceId, projectId);

  return db.orm.public.Task
    .where((task) => task.projectId.eq(projectId))
    .all();
}

export async function updateTask(
  userId: number,
  workspaceId: number,
  projectId: number,
  taskId: number,
  input: UpdateTaskInput,
) {
  await verifyWorkspaceMembership(userId, workspaceId);
  await verifyProjectAccess(workspaceId, projectId);

  const existingTask = await db.orm.public.Task
    .where((task) => task.id.eq(taskId))
    .where((task) => task.projectId.eq(projectId))
    .first();

  if (!existingTask) {
    throw new Error("TASK_NOT_FOUND");
  }

  if (input.assigneeId !== undefined) {
    await verifyAssigneeMembership(workspaceId, input.assigneeId);
  }

  const updateData: {
    title?: string;
    description?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    assigneeId?: number | null;
  } = {};

  if (input.title !== undefined) updateData.title = input.title;
  if (input.description !== undefined) updateData.description = input.description;
  if (input.status !== undefined) updateData.status = input.status;
  if (input.priority !== undefined) updateData.priority = input.priority;
  if (input.assigneeId !== undefined) updateData.assigneeId = input.assigneeId;

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_TASK_CHANGES");
  }

  const updatedTask = await db.orm.public.Task
    .where((task) => task.id.eq(taskId))
    .where((task) => task.projectId.eq(projectId))
    .update(updateData);

  const newAssigneeId = input.assigneeId;

  const assigneeChanged =
    newAssigneeId !== undefined &&
    newAssigneeId !== existingTask.assigneeId;

  if (
    assigneeChanged &&
    newAssigneeId !== null &&
    newAssigneeId !== undefined &&
    newAssigneeId !== userId
  ) {
    await sendTaskNotification({
      userId: newAssigneeId,
      title: "Task assigned to you",
      message: `The task "${existingTask.title}" has been assigned to you.`,
      preference: "notifyTaskAssignments",
    });
  }

  const statusChanged =
    input.status !== undefined &&
    input.status !== existingTask.status;

  const currentAssigneeId =
    newAssigneeId !== undefined
      ? newAssigneeId
      : existingTask.assigneeId;

  if (
    statusChanged &&
    currentAssigneeId !== null &&
    currentAssigneeId !== undefined &&
    currentAssigneeId !== userId
  ) {
    await sendTaskNotification({
      userId: currentAssigneeId,
      title: "Task status updated",
      message: `"${existingTask.title}" status changed to ${input.status?.replace("_", " ")}.`,
      preference: "notifyTaskUpdates",
    });
  }

  return updatedTask;
}

export async function deleteTask(
  userId: number,
  workspaceId: number,
  projectId: number,
  taskId: number,
) {
  await verifyWorkspaceMembership(userId, workspaceId);
  await verifyProjectAccess(workspaceId, projectId);

  const existingTask = await db.orm.public.Task
    .where((task) => task.id.eq(taskId))
    .where((task) => task.projectId.eq(projectId))
    .first();

  if (!existingTask) {
    throw new Error("TASK_NOT_FOUND");
  }

  return db.orm.public.Task
    .where((task) => task.id.eq(taskId))
    .where((task) => task.projectId.eq(projectId))
    .delete();
}
