
import { db } from "../../prisma/db.js";
import { createNotification } from "../Notifications/notification.service.js";

async function verifyTaskAccess(taskId: number, userId: number) {
  const task = await db.orm.public.Task
    .where((item) => item.id.eq(taskId))
    .first();

  if (!task) {
    throw new Error("TASK_NOT_FOUND");
  }

  const project = await db.orm.public.Project
    .where((item) => item.id.eq(task.projectId))
    .first();

  if (!project) {
    throw new Error("TASK_NOT_FOUND");
  }

  const membership = await db.orm.public.WorkspaceMember
    .where((item) => item.workspaceId.eq(project.workspaceId))
    .where((item) => item.userId.eq(userId))
    .first();

  if (!membership) {
    throw new Error("FORBIDDEN");
  }

  return task;
}

async function verifyIssueAccess(issueId: number, userId: number) {
  const issue = await db.orm.public.Issue
    .where((item) => item.id.eq(issueId))
    .first();

  if (!issue) {
    throw new Error("ISSUE_NOT_FOUND");
  }

  const membership = await db.orm.public.WorkspaceMember
    .where((item) => item.workspaceId.eq(issue.workspaceId))
    .where((item) => item.userId.eq(userId))
    .first();

  if (!membership) {
    throw new Error("FORBIDDEN");
  }

  return issue;
}

async function sendCommentNotification(input: {
  userId: number;
  actorId: number;
  targetType: "task" | "issue";
  targetTitle: string;
}) {
  if (input.userId === input.actorId) return;

  try {
    const user = await db.orm.public.User
      .where((item) => item.id.eq(input.userId))
      .first();

    if (!user || !user.notifyComments) {
      return;
    }

    await createNotification({
      userId: input.userId,
      type: "comment",
      title: `New comment on your ${input.targetType}`,
      message: `Someone commented on "${input.targetTitle}".`,
      actionUrl: input.targetType === "task" ? "/tasks" : "/issues",
    });
  } catch (error) {
    console.error("Comment notification failed:", error);
  }
}

export async function getTaskComments(
  taskId: number,
  userId: number,
) {
  await verifyTaskAccess(taskId, userId);

  return db.orm.public.Comment
    .where((comment) => comment.taskId.eq(taskId))
    .all();
}

export async function getIssueComments(
  issueId: number,
  userId: number,
) {
  await verifyIssueAccess(issueId, userId);

  return db.orm.public.Comment
    .where((comment) => comment.issueId.eq(issueId))
    .all();
}

export async function createTaskComment(input: {
  taskId: number;
  userId: number;
  content: string;
}) {
  const task = await verifyTaskAccess(input.taskId, input.userId);

  const comment = await db.orm.public.Comment.create({
    content: input.content.trim(),
    userId: input.userId,
    taskId: input.taskId,
    issueId: null,
  });

  await sendCommentNotification({
    userId: task.assigneeId ?? task.createdById,
    actorId: input.userId,
    targetType: "task",
    targetTitle: task.title,
  });

  return comment;
}

export async function createIssueComment(input: {
  issueId: number;
  userId: number;
  content: string;
}) {
  const issue = await verifyIssueAccess(input.issueId, input.userId);

  const comment = await db.orm.public.Comment.create({
    content: input.content.trim(),
    userId: input.userId,
    taskId: null,
    issueId: input.issueId,
  });

  await sendCommentNotification({
    userId: issue.assigneeId ?? issue.createdById,
    actorId: input.userId,
    targetType: "issue",
    targetTitle: issue.title,
  });

  return comment;
}

export async function deleteComment(
  commentId: number,
  userId: number,
) {
  const comment = await db.orm.public.Comment
    .where((item) => item.id.eq(commentId))
    .where((item) => item.userId.eq(userId))
    .first();

  if (!comment) {
    throw new Error("COMMENT_NOT_FOUND");
  }

  if (comment.taskId !== null) {
    await verifyTaskAccess(comment.taskId, userId);
  } else if (comment.issueId !== null) {
    await verifyIssueAccess(comment.issueId, userId);
  } else {
    throw new Error("COMMENT_NOT_FOUND");
  }

  await db.orm.public.Comment
    .where((item) => item.id.eq(commentId))
    .where((item) => item.userId.eq(userId))
    .delete();

  return { id: commentId };
}
