
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";

import {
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

// OAuth callback
router.get("/callback", githubCallbackController);

// GitHub webhook
// Raw request body is parsed in app.ts before global express.json().
router.post("/webhook", githubWebhookController);

// Authenticated GitHub routes
router.get("/connect", requireAuth, connectGitHubController);

router.get("/status", requireAuth, githubStatusController);

router.get(
  "/repositories",
  requireAuth,
  githubRepositoriesController,
);

router.get(
  "/repositories/:owner/:repo/commits",
  requireAuth,
  githubCommitsController,
);

router.get(
  "/repositories/:owner/:repo/pull-requests",
  requireAuth,
  githubPullRequestsController,
);

export default router;
