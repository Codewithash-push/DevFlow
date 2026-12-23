
import type { Request, Response } from "express";

import type { AuthenticatedRequest } from "../../middleware/auth.middleware.js";

import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "./notification.service.js";

export async function getNotificationsController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const authReq = req as AuthenticatedRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const result = await getUserNotifications(authReq.user.id);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Get Notifications Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
    });
  }
}

export async function markNotificationAsReadController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const authReq = req as AuthenticatedRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const notificationId = Number(req.params.id);

    if (!Number.isSafeInteger(notificationId) || notificationId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
      return;
    }

    const notification = await markNotificationAsRead(
      authReq.user.id,
      notificationId,
    );

    res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "NOTIFICATION_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Notification not found",
      });
      return;
    }

    console.error("Mark Notification Read Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notification",
    });
  }
}

export async function markAllNotificationsAsReadController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const authReq = req as AuthenticatedRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const result = await markAllNotificationsAsRead(authReq.user.id);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Mark All Notifications Read Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notifications",
    });
  }
}
