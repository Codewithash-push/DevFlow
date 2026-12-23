
import { Router } from "express";

import { requireAuth } from "../../middleware/auth.middleware.js";

import {
  getNotificationsController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController,
} from "./notification.controller.js";

const router = Router();

// All notification endpoints require authentication.
router.use(requireAuth);

// Get notifications and unread count.
router.get("/", getNotificationsController);

// Mark all notifications as read.
router.patch("/read-all", markAllNotificationsAsReadController);

// Mark a single notification as read.
router.patch("/:id/read", markNotificationAsReadController);

export default router;
