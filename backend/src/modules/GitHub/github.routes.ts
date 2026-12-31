
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";

import {
  githubLoginController,
  connectGitHubController,
  githubCallbackController,
  githubStatusController,
  githubRepositoriesController,
  githubCommitsController,
  githubPullRequestsController,
} from "./github.controller.js";

import {
  githubWebhookController,
} from "./github.webhook.controller.js";

const router = Router();

// -----------------------------------------------------
// PUBLIC GITHUB OAUTH ROUTES
// -----------------------------------------------------

// GitHub Login / Signup
router.get("/login", githubLoginController);

// OAuth callback
router.get("/callback", githubCallbackController);

// GitHub webhook
// Raw request body is parsed in app.ts before global express.json().
router.post("/webhook", githubWebhookController);

// -----------------------------------------------------
// AUTHENTICATED GITHUB ROUTES
// -----------------------------------------------------

// Connect GitHub account to existing DevFlow account
router.get("/connect", requireAuth, connectGitHubController);

// GitHub connection status
router.get("/status", requireAuth, githubStatusController);

// GitHub repositories
router.get(
  "/repositories",
  requireAuth,
  githubRepositoriesController,
);

// Repository commits
router.get(
  "/repositories/:owner/:repo/commits",
  requireAuth,
  githubCommitsController,
);

// Repository pull requests
router.get(
  "/repositories/:owner/:repo/pull-requests",
  requireAuth,
  githubPullRequestsController,
);

export default router;
