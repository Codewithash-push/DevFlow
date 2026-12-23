
import { db } from "../../prisma/db.js";

import type {
  UpdateWorkspaceInput,
  AddWorkspaceMemberInput,
  UpdateWorkspaceMemberRoleInput,
} from "./workspace.schemas.js";

type CreateWorkspaceInput = {
  name: string;
  description?: string | undefined;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function getMembership(userId: number, workspaceId: number) {
  return db.orm.public.WorkspaceMember
    .where((member) => member.userId.eq(userId))
    .where((member) => member.workspaceId.eq(workspaceId))
    .first();
}

async function requireWorkspaceManager(
  userId: number,
  workspaceId: number,
) {
  const membership = await getMembership(userId, workspaceId);

  if (!membership) {
    throw new Error("WORKSPACE_ACCESS_DENIED");
  }

  if (membership.role !== "OWNER" && membership.role !== "ADMIN") {
    throw new Error("WORKSPACE_PERMISSION_DENIED");
  }

  return membership;
}

export async function createWorkspace(
  userId: number,
  input: CreateWorkspaceInput,
) {
  const baseSlug = slugify(input.name) || "workspace";
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await db.orm.public.Workspace
      .where((workspace) => workspace.slug.eq(slug))
      .select("id")
      .first();

    if (!existing) break;

    counter++;
    slug = `${baseSlug}-${counter}`;
  }

  const workspace = await db.orm.public.Workspace.create({
    name: input.name,
    slug,
    description: input.description ?? null,
    createdById: userId,
  });

  const membership = await db.orm.public.WorkspaceMember.create({
    workspaceId: workspace.id,
    userId,
    role: "OWNER",
  });

  return {
    ...workspace,
    role: membership.role,
  };
}

export async function getMyWorkspaces(userId: number) {
  const memberships = await db.orm.public.WorkspaceMember
    .where((member) => member.userId.eq(userId))
    .select("workspaceId", "role")
    .all();

  const workspaces = await Promise.all(
    memberships.map(async (membership) => {
      const workspace = await db.orm.public.Workspace
        .where((item) => item.id.eq(membership.workspaceId))
        .first();

      if (!workspace) return null;

      return {
        ...workspace,
        role: membership.role,
      };
    }),
  );

  return workspaces.filter((workspace) => workspace !== null);
}

export async function getWorkspaceDetails(
  userId: number,
  workspaceId: number,
) {
  const membership = await getMembership(userId, workspaceId);

  if (!membership) {
    throw new Error("WORKSPACE_ACCESS_DENIED");
  }

  const workspace = await db.orm.public.Workspace
    .where((item) => item.id.eq(workspaceId))
    .first();

  if (!workspace) {
    throw new Error("WORKSPACE_NOT_FOUND");
  }

  return {
    ...workspace,
    role: membership.role,
  };
}

export async function updateWorkspace(
  userId: number,
  workspaceId: number,
  input: UpdateWorkspaceInput,
) {
  const membership = await getMembership(userId, workspaceId);

  if (!membership) {
    throw new Error("WORKSPACE_ACCESS_DENIED");
  }

  if (membership.role !== "OWNER" && membership.role !== "ADMIN") {
    throw new Error("WORKSPACE_UPDATE_FORBIDDEN");
  }

  const workspace = await db.orm.public.Workspace
    .where((item) => item.id.eq(workspaceId))
    .first();

  if (!workspace) {
    throw new Error("WORKSPACE_NOT_FOUND");
  }

  const updatedWorkspace = await db.orm.public.Workspace
    .where((item) => item.id.eq(workspaceId))
    .update({
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
    });

  return {
    ...updatedWorkspace,
    role: membership.role,
  };
}

// TEAM MANAGEMENT

export async function getWorkspaceMembers(
  userId: number,
  workspaceId: number,
) {
  const membership = await getMembership(userId, workspaceId);

  if (!membership) {
    throw new Error("WORKSPACE_ACCESS_DENIED");
  }

  const memberships = await db.orm.public.WorkspaceMember
    .where((member) => member.workspaceId.eq(workspaceId))
    .all();

  const members = await Promise.all(
    memberships.map(async (item) => {
      const user = await db.orm.public.User
        .where((account) => account.id.eq(item.userId))
        .select("id", "name", "email", "username", "avatarUrl")
        .first();

      if (!user) return null;

      return {
        ...user,
        role: item.role,
        memberId: item.id,
      };
    }),
  );

  return members.filter((member) => member !== null);
}

export async function addWorkspaceMember(
  userId: number,
  workspaceId: number,
  input: AddWorkspaceMemberInput,
) {
  const manager = await requireWorkspaceManager(userId, workspaceId);

  if (input.role === "ADMIN" && manager.role !== "OWNER") {
    throw new Error("ONLY_OWNER_CAN_ASSIGN_ADMIN");
  }

  const targetUser = await db.orm.public.User
    .where((user) => user.email.eq(input.email))
    .first();

  if (!targetUser) {
    throw new Error("USER_NOT_FOUND");
  }

  const existingMembership = await getMembership(
    targetUser.id,
    workspaceId,
  );

  if (existingMembership) {
    throw new Error("MEMBER_ALREADY_EXISTS");
  }

  const membership = await db.orm.public.WorkspaceMember.create({
    workspaceId,
    userId: targetUser.id,
    role: input.role,
  });

  return {
    id: targetUser.id,
    name: targetUser.name,
    email: targetUser.email,
    username: targetUser.username,
    avatarUrl: targetUser.avatarUrl,
    role: membership.role,
    memberId: membership.id,
  };
}

export async function updateWorkspaceMemberRole(
  userId: number,
  workspaceId: number,
  targetUserId: number,
  input: UpdateWorkspaceMemberRoleInput,
) {
  const manager = await requireWorkspaceManager(userId, workspaceId);

  const targetMembership = await getMembership(
    targetUserId,
    workspaceId,
  );

  if (!targetMembership) {
    throw new Error("MEMBER_NOT_FOUND");
  }

  if (targetMembership.role === "OWNER") {
    throw new Error("OWNER_ROLE_PROTECTED");
  }

  if (
    targetMembership.role === "ADMIN" &&
    manager.role !== "OWNER"
  ) {
    throw new Error("ONLY_OWNER_CAN_MANAGE_ADMIN");
  }

  if (
    input.role === "ADMIN" &&
    manager.role !== "OWNER"
  ) {
    throw new Error("ONLY_OWNER_CAN_ASSIGN_ADMIN");
  }

  const updated = await db.orm.public.WorkspaceMember
    .where((member) => member.id.eq(targetMembership.id))
    .update({
      role: input.role,
    });

  return updated;
}

export async function removeWorkspaceMember(
  userId: number,
  workspaceId: number,
  targetUserId: number,
) {
  const manager = await requireWorkspaceManager(userId, workspaceId);

  const targetMembership = await getMembership(
    targetUserId,
    workspaceId,
  );

  if (!targetMembership) {
    throw new Error("MEMBER_NOT_FOUND");
  }

  if (targetMembership.role === "OWNER") {
    throw new Error("OWNER_ROLE_PROTECTED");
  }

  if (
    targetMembership.role === "ADMIN" &&
    manager.role !== "OWNER"
  ) {
    throw new Error("ONLY_OWNER_CAN_MANAGE_ADMIN");
  }

  await db.orm.public.WorkspaceMember
    .where((member) => member.id.eq(targetMembership.id))
    .delete();

  return {
    success: true,
    removedUserId: targetUserId,
  };
}
