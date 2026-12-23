
import { db } from "../../prisma/db.js";
import { createNotification } from "../Notifications/notification.service.js";

interface GitHubWebhookRepository {
  name?: string;
  full_name?: string;
  html_url?: string;
  owner?: {
    login?: string;
  };
}

interface GitHubWebhookSender {
  login?: string;
}

interface GitHubPushPayload {
  repository?: GitHubWebhookRepository;
  sender?: GitHubWebhookSender;
  ref?: string;
  compare?: string;
  commits?: Array<{
    id?: string;
    message?: string;
  }>;
}

interface GitHubPullRequestPayload {
  action?: string;
  repository?: GitHubWebhookRepository;
  sender?: GitHubWebhookSender;
  pull_request?: {
    number?: number;
    title?: string;
    html_url?: string;
    merged?: boolean;
  };
}

type GitHubWebhookPayload =
  | GitHubPushPayload
  | GitHubPullRequestPayload;

function isValidString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

async function getGitHubNotificationRecipient(
  repositoryOwner: string,
): Promise<number | null> {
  const connection = await db.orm.public.GitHubConnection
    .where((item) => item.githubUsername.eq(repositoryOwner))
    .first();

  if (!connection) {
    return null;
  }

  const user = await db.orm.public.User
    .where((item) => item.id.eq(connection.userId))
    .first();

  if (!user || !user.notifyGitHubActivity) {
    return null;
  }

  return user.id;
}

async function notifyGitHubUser(input: {
  userId: number;
  title: string;
  message: string;
  actionUrl: string | null;
}) {
  await createNotification({
    userId: input.userId,
    type: "GITHUB_ACTIVITY",
    title: input.title,
    message: input.message,
    actionUrl: input.actionUrl,
  });
}

async function handlePushEvent(
  payload: GitHubPushPayload,
): Promise<void> {
  const repository = payload.repository;
  const owner = repository?.owner?.login;
  const repositoryName = repository?.name;

  if (!repository || !isValidString(owner) || !isValidString(repositoryName)) {
    return;
  }

  const userId = await getGitHubNotificationRecipient(owner);

  if (!userId) {
    return;
  }

  const commitCount = Array.isArray(payload.commits)
    ? payload.commits.length
    : 0;

  const branch = isValidString(payload.ref)
    ? payload.ref.replace("refs/heads/", "")
    : "unknown branch";

  await notifyGitHubUser({
    userId,
    title: "New GitHub Push",
    message:
      `${commitCount} new commit(s) pushed to ` +
      `${repositoryName} on ${branch}.`,
    actionUrl: isValidString(repository.html_url)
      ? repository.html_url
      : null,
  });
}

async function handlePullRequestEvent(
  payload: GitHubPullRequestPayload,
): Promise<void> {
  const repository = payload.repository;
  const owner = repository?.owner?.login;
  const repositoryName = repository?.name;
  const pullRequest = payload.pull_request;

  if (
    !repository ||
    !isValidString(owner) ||
    !isValidString(repositoryName) ||
    !pullRequest
  ) {
    return;
  }

  const userId = await getGitHubNotificationRecipient(owner);

  if (!userId) {
    return;
  }

  const action = payload.action;
  const number = pullRequest.number;
  const title = isValidString(pullRequest.title)
    ? pullRequest.title
    : "Untitled pull request";

  const pullRequestUrl = isValidString(pullRequest.html_url)
    ? pullRequest.html_url
    : null;

  if (action === "opened") {
    await notifyGitHubUser({
      userId,
      title: "New Pull Request",
      message:
        `PR #${number} opened in ${repositoryName}: ${title}`,
      actionUrl: pullRequestUrl,
    });

    return;
  }

  if (action === "closed" && pullRequest.merged === true) {
    await notifyGitHubUser({
      userId,
      title: "Pull Request Merged",
      message:
        `PR #${number} was merged in ${repositoryName}: ${title}`,
      actionUrl: pullRequestUrl,
    });

    return;
  }

  if (action === "closed" && pullRequest.merged === false) {
    await notifyGitHubUser({
      userId,
      title: "Pull Request Closed",
      message:
        `PR #${number} was closed in ${repositoryName}: ${title}`,
      actionUrl: pullRequestUrl,
    });
  }
}

export async function processGitHubWebhook(
  event: string,
  payload: GitHubWebhookPayload,
): Promise<void> {
  if (event === "push") {
    await handlePushEvent(payload as GitHubPushPayload);
    return;
  }

  if (event === "pull_request") {
    await handlePullRequestEvent(
      payload as GitHubPullRequestPayload,
    );
  }
}
