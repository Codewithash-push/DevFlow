
import { db } from "../../prisma/db.js";
import { env } from "../../config/env.js";
import {
  encryptGitHubToken,
  decryptGitHubToken,
} from "./github.crypto.js";

const GITHUB_AUTHORIZE_URL =
  "https://github.com/login/oauth/authorize";

const GITHUB_TOKEN_URL =
  "https://github.com/login/oauth/access_token";

const GITHUB_API_URL = "https://api.github.com";

const GITHUB_API_VERSION = "2022-11-28";

interface GitHubTokenResponse {
  access_token?: string;
  token_type?: string;
  scope?: string;
  error?: string;
  error_description?: string;
}

export interface GitHubProfile {
  id: number;
  login: string;
  avatar_url: string | null;
}

interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
  visibility: string | null;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  default_branch: string;
  updated_at: string;
  pushed_at: string | null;
  private: boolean;
  fork: boolean;
}

export interface GitHubCommit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string | null;
      date: string | null;
    } | null;
  };
  author: {
    login: string;
    avatar_url: string;
  } | null;
}

export interface GitHubPullRequest {
  id: number;
  number: number;
  title: string;
  state: string;
  html_url: string;
  user: {
    login: string;
    avatar_url: string;
  } | null;
  created_at: string;
  updated_at: string;
  draft: boolean;
  head: {
    ref: string;
  };
  base: {
    ref: string;
  };
}

export type GitHubPullRequestState = "open" | "closed" | "all";

// ============================================
// OAUTH AUTHORIZATION
// ============================================

export function getGitHubAuthorizationUrl(state: string): string {
  const url = new URL(GITHUB_AUTHORIZE_URL);

  url.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  url.searchParams.set("redirect_uri", env.GITHUB_CALLBACK_URL);
  url.searchParams.set("scope", "read:user user:email");
  url.searchParams.set("state", state);

  return url.toString();
}

// ============================================
// EXCHANGE OAUTH CODE
// ============================================

export async function exchangeGitHubCode(code: string): Promise<{
  accessToken: string;
  scopes: string[];
}> {
  const response = await fetch(GITHUB_TOKEN_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: env.GITHUB_CALLBACK_URL,
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error("GITHUB_TOKEN_EXCHANGE_FAILED");
  }

  const data = (await response.json()) as GitHubTokenResponse;

  if (data.error || !data.access_token) {
    throw new Error("GITHUB_TOKEN_EXCHANGE_FAILED");
  }

  return {
    accessToken: data.access_token,
    scopes: data.scope
      ? data.scope.split(",").filter(Boolean)
      : [],
  };
}

// ============================================
// GITHUB API REQUEST HELPER
// ============================================

async function githubApiRequest<T>(
  endpoint: string,
  accessToken: string,
): Promise<T> {
  const response = await fetch(`${GITHUB_API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${accessToken}`,
      "X-GitHub-Api-Version": GITHUB_API_VERSION,
      "User-Agent": "DevFlow",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (response.status === 401) {
    throw new Error("GITHUB_TOKEN_INVALID");
  }

  if (response.status === 403) {
    throw new Error("GITHUB_API_ACCESS_DENIED_OR_RATE_LIMITED");
  }

  if (response.status === 404) {
    throw new Error("GITHUB_RESOURCE_NOT_FOUND");
  }

  if (!response.ok) {
    throw new Error("GITHUB_API_REQUEST_FAILED");
  }

  return (await response.json()) as T;
}

// ============================================
// FETCH GITHUB PROFILE
// ============================================

export async function getGitHubProfile(
  accessToken: string,
): Promise<GitHubProfile> {
  const response = await fetch(`${GITHUB_API_URL}/user`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${accessToken}`,
      "X-GitHub-Api-Version": GITHUB_API_VERSION,
      "User-Agent": "DevFlow",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error("GITHUB_PROFILE_FETCH_FAILED");
  }

  const profile = (await response.json()) as GitHubProfile;

  if (
    !Number.isSafeInteger(profile.id) ||
    profile.id <= 0 ||
    typeof profile.login !== "string" ||
    !profile.login.trim()
  ) {
    throw new Error("INVALID_GITHUB_PROFILE");
  }

  return profile;
}

// ============================================
// FETCH PRIMARY VERIFIED GITHUB EMAIL
// ============================================

export async function getGitHubPrimaryVerifiedEmail(
  accessToken: string,
): Promise<string> {
  const emails = await githubApiRequest<GitHubEmail[]>(
    "/user/emails",
    accessToken,
  );

  if (!Array.isArray(emails)) {
    throw new Error("GITHUB_EMAIL_FETCH_FAILED");
  }

  const primaryEmail = emails.find(
    (item) =>
      item.primary === true &&
      item.verified === true &&
      typeof item.email === "string" &&
      item.email.trim().length > 0,
  );

  if (!primaryEmail) {
    throw new Error("GITHUB_VERIFIED_EMAIL_REQUIRED");
  }

  return primaryEmail.email.trim().toLowerCase();
}

// ============================================
// SAVE GITHUB CONNECTION
// ============================================

export async function saveGitHubConnection(
  userId: number,
  profile: GitHubProfile,
  accessToken: string,
  scopes: string[],
) {
  const accessTokenEncrypted = encryptGitHubToken(accessToken);

  const existingConnection = await db.orm.public.GitHubConnection
    .where((connection) => connection.userId.eq(userId))
    .first();

  const existingGitHubAccount = await db.orm.public.GitHubConnection
    .where((connection) => connection.githubUserId.eq(profile.id))
    .first();

  if (
    existingGitHubAccount &&
    existingGitHubAccount.userId !== userId
  ) {
    throw new Error("GITHUB_ACCOUNT_ALREADY_CONNECTED");
  }

  if (existingConnection) {
    return db.orm.public.GitHubConnection
      .where((connection) => connection.userId.eq(userId))
      .update({
        githubUserId: profile.id,
        githubUsername: profile.login,
        githubAvatarUrl: profile.avatar_url,
        accessTokenEncrypted,
        scopes,
        connectedAt: new Date().toISOString(),
      });
  }

  return db.orm.public.GitHubConnection.create({
    userId,
    githubUserId: profile.id,
    githubUsername: profile.login,
    githubAvatarUrl: profile.avatar_url,
    accessTokenEncrypted,
    scopes,
  });
}

// ============================================
// GET GITHUB CONNECTION
// ============================================

export async function getGitHubConnection(userId: number) {
  return db.orm.public.GitHubConnection
    .where((connection) => connection.userId.eq(userId))
    .first();
}

// ============================================
// GET DECRYPTED ACCESS TOKEN
// ============================================

async function getGitHubAccessToken(userId: number): Promise<{
  accessToken: string;
  username: string;
}> {
  const connection = await getGitHubConnection(userId);

  if (!connection) {
    throw new Error("GITHUB_NOT_CONNECTED");
  }

  const accessToken = decryptGitHubToken(
    connection.accessTokenEncrypted,
  );

  return {
    accessToken,
    username: connection.githubUsername,
  };
}

// ============================================
// VALIDATE REPOSITORY PARAMETERS
// ============================================

function validateRepositoryParams(
  owner: string,
  repo: string,
): void {
  const validName = /^[a-zA-Z0-9_.-]{1,100}$/;

  if (!validName.test(owner) || !validName.test(repo)) {
    throw new Error("INVALID_REPOSITORY_PARAMETERS");
  }
}

// ============================================
// GET USER'S PUBLIC REPOSITORIES
// ============================================

export async function getGitHubRepositories(
  userId: number,
): Promise<GitHubRepository[]> {
  const { accessToken, username } =
    await getGitHubAccessToken(userId);

  const endpoint =
    `/users/${encodeURIComponent(username)}/repos` +
    "?type=owner&sort=updated&direction=desc&per_page=100&page=1";

  return githubApiRequest<GitHubRepository[]>(
    endpoint,
    accessToken,
  );
}

// ============================================
// GET REPOSITORY COMMITS
// ============================================

export async function getGitHubCommits(
  userId: number,
  owner: string,
  repo: string,
): Promise<GitHubCommit[]> {
  validateRepositoryParams(owner, repo);

  const { accessToken } = await getGitHubAccessToken(userId);

  const endpoint =
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits` +
    "?per_page=30&page=1";

  return githubApiRequest<GitHubCommit[]>(
    endpoint,
    accessToken,
  );
}

// ============================================
// GET REPOSITORY PULL REQUESTS
// ============================================

export async function getGitHubPullRequests(
  userId: number,
  owner: string,
  repo: string,
  state: GitHubPullRequestState = "all",
): Promise<GitHubPullRequest[]> {
  validateRepositoryParams(owner, repo);

  if (!["open", "closed", "all"].includes(state)) {
    throw new Error("INVALID_PULL_REQUEST_STATE");
  }

  const { accessToken } = await getGitHubAccessToken(userId);

  const endpoint =
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/pulls` +
    `?state=${state}&sort=updated&direction=desc&per_page=30&page=1`;

  return githubApiRequest<GitHubPullRequest[]>(
    endpoint,
    accessToken,
  );
}
