
import type { Request, Response } from "express";

import { env } from "../../config/env.js";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";

import {
  createOAuthState,
  createGitHubLoginState,
  verifyOAuthState,
  type OAuthStatePurpose,
} from "./github.state.js";

import {
  getGitHubAuthorizationUrl,
  exchangeGitHubCode,
  getGitHubProfile,
  getGitHubPrimaryVerifiedEmail,
  saveGitHubConnection,
  getGitHubConnection,
  getGitHubRepositories,
  getGitHubCommits,
  getGitHubPullRequests,
  type GitHubPullRequestState,
} from "./github.service.js";

// IMPORTANT: auth folder is lowercase.
import { loginOrRegisterWithGitHub } from "../auth/auth.service.js";

const CONNECT_STATE_COOKIE = "devflow_github_oauth_state";
const LOGIN_STATE_COOKIE = "devflow_github_login_state";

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

function clearCookie(res: Response, name: string): void {
  res.clearCookie(name, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/github",
  });
}

function clearAllStateCookies(res: Response): void {
  clearCookie(res, CONNECT_STATE_COOKIE);
  clearCookie(res, LOGIN_STATE_COOKIE);
}

function redirectWithError(
  res: Response,
  error: string,
  purpose: OAuthStatePurpose = "connect",
) {
  clearAllStateCookies(res);

  const path =
    purpose === "login"
      ? `/login?github_error=${encodeURIComponent(error)}`
      : `/github?github_error=${encodeURIComponent(error)}`;

  return res.redirect(getFrontendUrl(path));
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

function getAuthenticatedUserId(
  req: AuthenticatedRequest,
): number | null {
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
// START GITHUB LOGIN
// -----------------------------------------------------

export function githubLoginController(
  _req: Request,
  res: Response,
) {
  try {
    const state = createGitHubLoginState();

    res.cookie(LOGIN_STATE_COOKIE, state, cookieOptions);

    return res.status(200).json({
      success: true,
      authorizationUrl: getGitHubAuthorizationUrl(state),
    });
  } catch (error) {
    console.error("Unable to start GitHub login:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to start GitHub login.",
    });
  }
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

    res.cookie(CONNECT_STATE_COOKIE, state, cookieOptions);

    return res.status(200).json({
      success: true,
      authorizationUrl: getGitHubAuthorizationUrl(state),
    });
  } catch (error) {
    console.error("Unable to start GitHub connection:", error);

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

  const connectState = getCookie(req, CONNECT_STATE_COOKIE);
  const loginState = getCookie(req, LOGIN_STATE_COOKIE);

  const matchingConnectState =
    !!stateFromQuery &&
    !!connectState &&
    stateFromQuery === connectState;

  const matchingLoginState =
    !!stateFromQuery &&
    !!loginState &&
    stateFromQuery === loginState;

  clearAllStateCookies(res);

  if (
    !stateFromQuery ||
    (!matchingConnectState && !matchingLoginState)
  ) {
    return redirectWithError(res, "invalid_state");
  }

  let purpose: OAuthStatePurpose = matchingLoginState
    ? "login"
    : "connect";

  try {
    const statePayload = verifyOAuthState(stateFromQuery);

    purpose = statePayload.purpose;

    if (
      (statePayload.purpose === "login" && !matchingLoginState) ||
      (statePayload.purpose === "connect" && !matchingConnectState)
    ) {
      return redirectWithError(res, "invalid_state", purpose);
    }

    if (req.query.error) {
      return redirectWithError(
        res,
        "authorization_denied",
        purpose,
      );
    }

    const code =
      typeof req.query.code === "string" ? req.query.code : "";

    if (!code) {
      return redirectWithError(res, "missing_code", purpose);
    }

    const tokenResult = await exchangeGitHubCode(code);

    const profile = await getGitHubProfile(
      tokenResult.accessToken,
    );

    // -----------------------------------------------
    // GITHUB LOGIN / SIGNUP
    // -----------------------------------------------

    if (statePayload.purpose === "login") {
      const verifiedEmail = await getGitHubPrimaryVerifiedEmail(
        tokenResult.accessToken,
      );

      const authResult = await loginOrRegisterWithGitHub(
        profile,
        verifiedEmail,
      );

      // JWT is sent in the URL fragment, not query parameters.
      // The browser does not send the fragment to the server.
      return res.redirect(
        getFrontendUrl(
          `/auth/github/callback#token=${encodeURIComponent(authResult.token)}`,
        ),
      );
    }

    // -----------------------------------------------
    // EXISTING GITHUB CONNECT
    // -----------------------------------------------

    if (statePayload.purpose === "connect") {
      if (!("userId" in statePayload)) {
        return redirectWithError(res, "invalid_state", "connect");
      }
    
      await saveGitHubConnection(
        statePayload.userId,
        profile,
        tokenResult.accessToken,
        tokenResult.scopes,
      );
    
      return res.redirect(
        getFrontendUrl("/github?github_connected=true"),
      );
    }

    return redirectWithError(res, "invalid_state", purpose);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "GITHUB_ACCOUNT_ALREADY_CONNECTED") {
      return redirectWithError(
        res,
        "account_already_connected",
        purpose,
      );
    }

    if (message === "INVALID_OAUTH_STATE") {
      return redirectWithError(res, "invalid_state", purpose);
    }

    if (message === "GITHUB_VERIFIED_EMAIL_REQUIRED") {
      return redirectWithError(
        res,
        "verified_email_required",
        purpose,
      );
    }

    if (message === "EMAIL_ALREADY_REGISTERED_WITHOUT_GITHUB") {
      return redirectWithError(
        res,
        "email_already_registered",
        purpose,
      );
    }

    if (message === "ACCOUNT_INACTIVE") {
      return redirectWithError(
        res,
        "account_inactive",
        purpose,
      );
    }

    console.error("GitHub OAuth callback failed:", message);

    return redirectWithError(
      res,
      purpose === "login" ? "login_failed" : "connection_failed",
      purpose,
    );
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
