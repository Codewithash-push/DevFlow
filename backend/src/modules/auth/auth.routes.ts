
import { Router } from "express";

import {
  registerController,
  loginController,
  meController,
  updateProfileController,
  changePasswordController,
  getNotificationPreferencesController,
  updateNotificationPreferencesController,
} from "./auth.controller.js";

import { requireAuth } from "../../middleware/auth.middleware.js";

const authRouter = Router();

// Public routes
authRouter.post("/register", registerController);
authRouter.post("/login", loginController);

// Protected authentication routes
authRouter.get("/me", requireAuth, meController);
authRouter.patch("/me", requireAuth, updateProfileController);
authRouter.patch(
  "/change-password",
  requireAuth,
  changePasswordController,
);

// Notification preferences routes
authRouter.get(
  "/notification-preferences",
  requireAuth,
  getNotificationPreferencesController,
);

authRouter.patch(
  "/notification-preferences",
  requireAuth,
  updateNotificationPreferencesController,
);

export default authRouter;
