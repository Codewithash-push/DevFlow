
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";

import { db } from "../../prisma/db.js";
import { env } from "../../config/env.js";

import type {
  RegisterInput,
  LoginInput,
  UpdateProfileInput,
  ChangePasswordInput,
  UpdateNotificationPreferencesInput,
} from "./auth.schemas.js";

// ============================================
// JWT TOKEN HELPER
// ============================================

function createAuthToken(user: {
  id: number;
  email: string;
}) {
  return jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
    },
    env.JWT_SECRET,
    {
      expiresIn: "1h",
    },
  );
}

function createAuthResponse(user: {
  id: number;
  email: string;
  username: string | null;
  name: string | null;
  avatarUrl: string | null;
}) {
  return {
    token: createAuthToken(user),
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

// ============================================
// REGISTER USER
// ============================================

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

// ============================================
// LOGIN USER
// ============================================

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

  return createAuthResponse(user);
}

// ============================================
// GITHUB USERNAME GENERATOR
// ============================================

async function generateGitHubUsername(
  githubLogin: string,
  isUsernameTaken: (username: string) => Promise<boolean>,
): Promise<string> {
  const baseUsername =
    githubLogin
      .replace(/[^a-zA-Z0-9_]/g, "")
      .slice(0, 24) || "githubuser";

  let username = baseUsername;
  let counter = 1;

  while (true) {
    const existing = await isUsernameTaken(username);

    if (!existing) {
      return username;
    }

    const suffix = `_${counter}`;

    username =
      `${baseUsername.slice(0, 30 - suffix.length)}${suffix}`;

    counter += 1;

    if (counter > 10000) {
      throw new Error("USERNAME_GENERATION_FAILED");
    }
  }
}

// ============================================
// GITHUB LOGIN / SIGNUP
// ============================================

export async function loginOrRegisterWithGitHub(
  profile: {
    id: number;
    login: string;
    avatar_url: string | null;
  },
  verifiedEmail: string,
) {
  const email = verifiedEmail.trim().toLowerCase();

  if (
    !Number.isSafeInteger(profile.id) ||
    profile.id <= 0 ||
    !profile.login.trim() ||
    !email
  ) {
    throw new Error("INVALID_GITHUB_PROFILE");
  }

  // Prepare a random password that cannot be guessed.
  // Hashing is done before opening the database transaction.
  const randomPassword = randomBytes(48).toString("hex");
  const passwordHash = await bcrypt.hash(randomPassword, 12);

  // Both database records are created inside one transaction.
  // If either creation fails, the entire transaction rolls back.
  const authenticatedUser = await db.transaction(async (tx) => {
    // 1. Check whether this GitHub identity already exists.
    const existingIdentity = await tx.orm.public.GitHubIdentity
      .where((identity) => identity.githubUserId.eq(profile.id))
      .first();

    if (existingIdentity) {
      const existingUser = await tx.orm.public.User
        .where((user) => user.id.eq(existingIdentity.userId))
        .first();

      if (!existingUser) {
        throw new Error("GITHUB_IDENTITY_USER_NOT_FOUND");
      }

      if (!existingUser.isActive) {
        throw new Error("ACCOUNT_INACTIVE");
      }

      return existingUser;
    }

    // 2. Never automatically link an existing email account.
    const existingEmailUser = await tx.orm.public.User
      .where((user) => user.email.eq(email))
      .first();

    if (existingEmailUser) {
      throw new Error("EMAIL_ALREADY_REGISTERED_WITHOUT_GITHUB");
    }

    // 3. Generate a unique username using the transaction client.
    const username = await generateGitHubUsername(
      profile.login,
      async (candidate) => {
        const existing = await tx.orm.public.User
          .where((user) => user.username.eq(candidate))
          .select("id")
          .first();

        return Boolean(existing);
      },
    );

    // 4. Create the DevFlow user.
    const newUser = await tx.orm.public.User.create({
      email,
      username,
      name: profile.login,
      avatarUrl: profile.avatar_url,
      passwordHash,
      isEmailVerified: true,
      isActive: true,
    });

    // 5. Create the GitHub identity in the SAME transaction.
    await tx.orm.public.GitHubIdentity.create({
      userId: newUser.id,
      githubUserId: profile.id,
      githubUsername: profile.login,
      githubAvatarUrl: profile.avatar_url,
    });

    return newUser;
  });

  // 6. Return the standard DevFlow authentication response.
  return createAuthResponse(authenticatedUser);
}

// ============================================
// UPDATE USER PROFILE
// ============================================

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

// ============================================
// CHANGE PASSWORD
// ============================================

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

// ============================================
// GET NOTIFICATION PREFERENCES
// ============================================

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

// ============================================
// UPDATE NOTIFICATION PREFERENCES
// ============================================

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
