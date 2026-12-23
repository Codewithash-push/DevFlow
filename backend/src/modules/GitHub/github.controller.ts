
import type { Request, Response } from "express";

import { env } from "../../config/env.js";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";

import {
  createOAuthState,
  verifyOAuthState,
} from "./github.state.js";

import {
  getGitHubAuthorizationUrl,
  exchangeGitHubCode,
  getGitHubProfile,
  saveGitHubConnection,
  getGitHubConnection,
  getGitHubRepositories,
  getGitHubCommits,
  getGitHubPullRequests,
  type GitHubPullRequestState,
} from "./github.service.js";

const STATE_COOKIE = "devflow_github_oauth_state";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/github",
  maxAge: 10 * 60 * 1000,
};

function getFrontendUrl(path: string): string {
  return new URL(path, env.FRONTEND_URL).toString();
}

function getCookie(req: Request, name: string): string | null {
  const cookieHeader = req.headers.cookie;

  if (!cookieHeader) return null;

  for (const part of cookieHeader.split(";")) {
    const separatorIndex = part.indexOf("=");

    if (separatorIndex === -1) continue;

    const key = part.slice(0, separatorIndex).trim();
    const value = part.slice(separatorIndex + 1).trim();

    if (key === name) {
      try {
        return decodeURIComponent(value);
      } catch {
        return null;
      }
    }
  }

  return null;
}

function clearStateCookie(res: Response): void {
  res.clearCookie(STATE_COOKIE, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/github",
  });
}

function redirectWithError(res: Response, error: string) {
  clearStateCookie(res);

  return res.redirect(
    getFrontendUrl(
      `/github?github_error=${encodeURIComponent(error)}`,
    ),
  );
}

function sendGitHubApiError(res: Response, error: unknown) {
  const message = error instanceof Error ? error.message : "";

  if (message === "GITHUB_NOT_CONNECTED") {
    return res.status(409).json({
      success: false,
      message: "Connect your GitHub account first.",
      code: message,
    });
  }

  if (message === "GITHUB_TOKEN_INVALID") {
    return res.status(401).json({
      success: false,
      message: "Your GitHub connection has expired. Please reconnect.",
      code: message,
    });
  }

  if (message === "GITHUB_RESOURCE_NOT_FOUND") {
    return res.status(404).json({
      success: false,
      message: "The requested GitHub resource was not found.",
      code: message,
    });
  }

  if (message === "GITHUB_API_ACCESS_DENIED_OR_RATE_LIMITED") {
    return res.status(403).json({
      success: false,
      message: "GitHub API access denied or rate limit reached.",
      code: message,
    });
  }

  console.error("GitHub API error:", message);

  return res.status(500).json({
    success: false,
    message: "Unable to retrieve data from GitHub.",
  });
}

function getAuthenticatedUserId(req: AuthenticatedRequest): number | null {
  const userId = req.user?.id;

  if (!Number.isSafeInteger(userId) || !userId || userId <= 0) {
    return null;
  }

  return userId;
}

function getRepositoryParams(req: Request): {
  owner: string;
  repo: string;
} | null {
  const owner = req.params.owner;
  const repo = req.params.repo;

  if (
    typeof owner !== "string" ||
    typeof repo !== "string" ||
    !/^[a-zA-Z0-9_.-]{1,100}$/.test(owner) ||
    !/^[a-zA-Z0-9_.-]{1,100}$/.test(repo)
  ) {
    return null;
  }

  return { owner, repo };
}

// -----------------------------------------------------
// CONNECT GITHUB
// -----------------------------------------------------

export function connectGitHubController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const state = createOAuthState(userId);

    res.cookie(STATE_COOKIE, state, cookieOptions);

    return res.status(200).json({
      success: true,
      authorizationUrl: getGitHubAuthorizationUrl(state),
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to start GitHub connection",
    });
  }
}

// -----------------------------------------------------
// GITHUB OAUTH CALLBACK
// -----------------------------------------------------

export async function githubCallbackController(
  req: Request,
  res: Response,
) {
  const stateFromQuery =
    typeof req.query.state === "string" ? req.query.state : "";

  const stateFromCookie = getCookie(req, STATE_COOKIE);

  clearStateCookie(res);

  if (
    !stateFromQuery ||
    !stateFromCookie ||
    stateFromQuery !== stateFromCookie
  ) {
    return redirectWithError(res, "invalid_state");
  }

  try {
    if (req.query.error) {
      return redirectWithError(res, "authorization_denied");
    }

    const code =
      typeof req.query.code === "string" ? req.query.code : "";

    if (!code) {
      return redirectWithError(res, "missing_code");
    }

    const statePayload = verifyOAuthState(stateFromQuery);

    const tokenResult = await exchangeGitHubCode(code);

    const profile = await getGitHubProfile(
      tokenResult.accessToken,
    );

    await saveGitHubConnection(
      statePayload.userId,
      profile,
      tokenResult.accessToken,
      tokenResult.scopes,
    );

    return res.redirect(
      getFrontendUrl("/github?github_connected=true"),
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "GITHUB_ACCOUNT_ALREADY_CONNECTED") {
      return redirectWithError(
        res,
        "account_already_connected",
      );
    }

    if (message === "INVALID_OAUTH_STATE") {
      return redirectWithError(res, "invalid_state");
    }

    console.error("GitHub OAuth callback failed:", message);

    return redirectWithError(res, "connection_failed");
  }
}

// -----------------------------------------------------
// GITHUB CONNECTION STATUS
// -----------------------------------------------------

export async function githubStatusController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const connection = await getGitHubConnection(userId);

    if (!connection) {
      return res.status(200).json({
        success: true,
        connected: false,
        connection: null,
      });
    }

    return res.status(200).json({
      success: true,
      connected: true,
      connection: {
        githubUserId: connection.githubUserId,
        githubUsername: connection.githubUsername,
        githubAvatarUrl: connection.githubAvatarUrl,
        scopes: connection.scopes,
        connectedAt: connection.connectedAt,
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve GitHub connection",
    });
  }
}

// -----------------------------------------------------
// GET GITHUB REPOSITORIES
// -----------------------------------------------------

export async function githubRepositoriesController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const repositories = await getGitHubRepositories(userId);

    return res.status(200).json({
      success: true,
      count: repositories.length,
      repositories,
    });
  } catch (error) {
    return sendGitHubApiError(res, error);
  }
}

// -----------------------------------------------------
// GET REPOSITORY COMMITS
// -----------------------------------------------------

export async function githubCommitsController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const params = getRepositoryParams(req);

    if (!params) {
      return res.status(400).json({
        success: false,
        message: "Invalid repository owner or name.",
      });
    }

    const commits = await getGitHubCommits(
      userId,
      params.owner,
      params.repo,
    );

    return res.status(200).json({
      success: true,
      count: commits.length,
      commits,
    });
  } catch (error) {
    return sendGitHubApiError(res, error);
  }
}

// -----------------------------------------------------
// GET REPOSITORY PULL REQUESTS
// -----------------------------------------------------

export async function githubPullRequestsController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const params = getRepositoryParams(req);

    if (!params) {
      return res.status(400).json({
        success: false,
        message: "Invalid repository owner or name.",
      });
    }

    const requestedState = req.query.state ?? "all";

    if (
      typeof requestedState !== "string" ||
      !["open", "closed", "all"].includes(requestedState)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pull request state. Use open, closed, or all.",
      });
    }

    const state = requestedState as GitHubPullRequestState;

    const pullRequests = await getGitHubPullRequests(
      userId,
      params.owner,
      params.repo,
      state,
    );

    return res.status(200).json({
      success: true,
      count: pullRequests.length,
      pullRequests,
    });
  } catch (error) {
    return sendGitHubApiError(res, error);
  }
}
