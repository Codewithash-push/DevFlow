
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";
import { chatWithAIController } from "./ai.controller.js";

const router = Router();

// All AI endpoints require authentication.
router.post(
  "/chat",
  requireAuth,
  chatWithAIController,
);

export default router;
