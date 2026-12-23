
import type { Request, Response } from "express";

import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  updateNotificationPreferencesSchema,
} from "./auth.schemas.js";

import {
  registerUser,
  loginUser,
  updateUserProfile,
  changeUserPassword,
  getNotificationPreferences,
  updateNotificationPreferences,
} from "./auth.service.js";

import { db } from "../../prisma/db.js";

import type {
  AuthenticatedRequest,
} from "../../middleware/auth.middleware.js";

export async function registerController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = registerSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const user = await registerUser(validation.data);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: { user },
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "EMAIL_ALREADY_EXISTS") {
        res.status(409).json({
          success: false,
          message: "An account with this email already exists",
        });
        return;
      }

      if (error.message === "USERNAME_ALREADY_EXISTS") {
        res.status(409).json({
          success: false,
          message: "This username is already taken",
        });
        return;
      }
    }

    console.error("Registration failed:", error);

    res.status(500).json({
      success: false,
      message: "An unexpected error occurred",
    });
  }
}

export async function loginController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const result = await loginUser(validation.data);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "INVALID_CREDENTIALS") {
        res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
        return;
      }

      if (error.message === "ACCOUNT_INACTIVE") {
        res.status(403).json({
          success: false,
          message: "This account is inactive",
        });
        return;
      }
    }

    console.error("Login failed:", error);

    res.status(500).json({
      success: false,
      message: "An unexpected error occurred",
    });
  }
}

export async function meController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const user = await db.orm.public.User
      .where((user) => user.id.eq(req.user!.id))
      .first();

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "User account not found or inactive",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Current user retrieved successfully",
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          name: user.name,
          avatarUrl: user.avatarUrl,
        },
      },
    });
  } catch (error: unknown) {
    console.error("Fetching current user failed:", error);

    res.status(500).json({
      success: false,
      message: "An unexpected error occurred",
    });
  }
}

export async function updateProfileController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const validation = updateProfileSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid profile details",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const user = await updateUserProfile(
      req.user.id,
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { user },
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "EMAIL_ALREADY_EXISTS") {
        res.status(409).json({
          success: false,
          message: "This email address is already in use",
        });
        return;
      }

      if (error.message === "USERNAME_ALREADY_EXISTS") {
        res.status(409).json({
          success: false,
          message: "This username is already taken",
        });
        return;
      }

      if (error.message === "USER_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "User not found",
        });
        return;
      }
    }

    console.error("Profile update failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
}

// Change Password Controller
export async function changePasswordController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const validation = changePasswordSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid password details",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const result = await changeUserPassword(
      req.user.id,
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "CURRENT_PASSWORD_INCORRECT") {
        res.status(401).json({
          success: false,
          message: "Current password is incorrect",
        });
        return;
      }

      if (error.message === "USER_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "User not found",
        });
        return;
      }
    }

    console.error("Password change failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to change password",
    });
  }
}

// Get Notification Preferences Controller
export async function getNotificationPreferencesController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const preferences = await getNotificationPreferences(
      req.user.id,
    );

    res.status(200).json({
      success: true,
      message: "Notification preferences retrieved successfully",
      data: { preferences },
    });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message === "USER_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    console.error("Fetching notification preferences failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve notification preferences",
    });
  }
}

// Update Notification Preferences Controller
export async function updateNotificationPreferencesController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const validation = updateNotificationPreferencesSchema.safeParse(
    req.body,
  );

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid notification preferences",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const preferences = await updateNotificationPreferences(
      req.user.id,
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "Notification preferences updated successfully",
      data: { preferences },
    });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message === "USER_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    console.error("Updating notification preferences failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notification preferences",
    });
  }
}
