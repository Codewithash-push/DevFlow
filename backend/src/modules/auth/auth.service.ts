
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { db } from "../../prisma/db.js";
import { env } from "../../config/env.js";

import type {
  RegisterInput,
  LoginInput,
  UpdateProfileInput,
  ChangePasswordInput,
  UpdateNotificationPreferencesInput,
} from "./auth.schemas.js";

export async function registerUser(input: RegisterInput) {
  const email = input.email.trim().toLowerCase();
  const username = input.username?.trim();
  const name = input.name?.trim();

  const existingEmail = await db.orm.public.User
    .where((user) => user.email.eq(email))
    .select("id")
    .first();

  if (existingEmail) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  if (username) {
    const existingUsername = await db.orm.public.User
      .where((user) => user.username.eq(username))
      .select("id")
      .first();

    if (existingUsername) {
      throw new Error("USERNAME_ALREADY_EXISTS");
    }
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await db.orm.public.User.create({
    email,
    username: username ?? null,
    name: name ?? null,
    passwordHash,
  });

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    createdAt: user.createdAt,
  };
}

export async function loginUser(input: LoginInput) {
  const email = input.email.trim().toLowerCase();

  const user = await db.orm.public.User
    .where((user) => user.email.eq(email))
    .first();

  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.passwordHash,
  );

  if (!passwordMatches) {
    throw new Error("INVALID_CREDENTIALS");
  }

  if (!user.isActive) {
    throw new Error("ACCOUNT_INACTIVE");
  }

  const token = jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
    },
    env.JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );

  return {
    token,
    tokenType: "Bearer",
    expiresIn: 3600,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      avatarUrl: user.avatarUrl,
    },
  };
}

export async function updateUserProfile(
  userId: number,
  input: UpdateProfileInput,
) {
  if (input.email !== undefined) {
    const existingEmail = await db.orm.public.User
      .where((user) => user.email.eq(input.email!))
      .where((user) => user.id.neq(userId))
      .select("id")
      .first();

    if (existingEmail) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }
  }

  if (input.username !== undefined && input.username !== null) {
    const existingUsername = await db.orm.public.User
      .where((user) => user.username.eq(input.username!))
      .where((user) => user.id.neq(userId))
      .select("id")
      .first();

    if (existingUsername) {
      throw new Error("USERNAME_ALREADY_EXISTS");
    }
  }

  const updateData: {
    name?: string;
    email?: string;
    username?: string | null;
  } = {};

  if (input.name !== undefined) updateData.name = input.name;
  if (input.email !== undefined) updateData.email = input.email;
  if (input.username !== undefined) updateData.username = input.username;

  await db.orm.public.User
    .where((user) => user.id.eq(userId))
    .update(updateData);

  const updatedUser = await db.orm.public.User
    .where((user) => user.id.eq(userId))
    .first();

  if (!updatedUser) {
    throw new Error("USER_NOT_FOUND");
  }

  return {
    id: updatedUser.id,
    email: updatedUser.email,
    username: updatedUser.username,
    name: updatedUser.name,
    avatarUrl: updatedUser.avatarUrl,
    createdAt: updatedUser.createdAt,
  };
}

// Change Password
export async function changeUserPassword(
  userId: number,
  input: ChangePasswordInput,
) {
  const user = await db.orm.public.User
    .where((user) => user.id.eq(userId))
    .first();

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const currentPasswordMatches = await bcrypt.compare(
    input.currentPassword,
    user.passwordHash,
  );

  if (!currentPasswordMatches) {
    throw new Error("CURRENT_PASSWORD_INCORRECT");
  }

  const newPasswordHash = await bcrypt.hash(input.newPassword, 12);

  await db.orm.public.User
    .where((user) => user.id.eq(userId))
    .update({
      passwordHash: newPasswordHash,
    });

  return {
    success: true,
    message: "Password changed successfully.",
  };
}

// Get Notification Preferences
export async function getNotificationPreferences(userId: number) {
  const user = await db.orm.public.User
    .where((user) => user.id.eq(userId))
    .first();

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  return {
    notifyTaskAssignments: user.notifyTaskAssignments,
    notifyTaskUpdates: user.notifyTaskUpdates,
    notifyIssueUpdates: user.notifyIssueUpdates,
    notifyComments: user.notifyComments,
    notifyGitHubActivity: user.notifyGitHubActivity,
  };
}

// Update Notification Preferences
export async function updateNotificationPreferences(
  userId: number,
  input: UpdateNotificationPreferencesInput,
) {
  const user = await db.orm.public.User
    .where((user) => user.id.eq(userId))
    .first();

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const updateData: {
    notifyTaskAssignments?: boolean;
    notifyTaskUpdates?: boolean;
    notifyIssueUpdates?: boolean;
    notifyComments?: boolean;
    notifyGitHubActivity?: boolean;
  } = {};

  if (input.notifyTaskAssignments !== undefined) {
    updateData.notifyTaskAssignments = input.notifyTaskAssignments;
  }

  if (input.notifyTaskUpdates !== undefined) {
    updateData.notifyTaskUpdates = input.notifyTaskUpdates;
  }

  if (input.notifyIssueUpdates !== undefined) {
    updateData.notifyIssueUpdates = input.notifyIssueUpdates;
  }

  if (input.notifyComments !== undefined) {
    updateData.notifyComments = input.notifyComments;
  }

  if (input.notifyGitHubActivity !== undefined) {
    updateData.notifyGitHubActivity = input.notifyGitHubActivity;
  }

  await db.orm.public.User
    .where((user) => user.id.eq(userId))
    .update(updateData);

  return getNotificationPreferences(userId);
}
