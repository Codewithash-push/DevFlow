
import { db } from "../../prisma/db.js";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "./project.schemas.js";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function verifyWorkspaceMembership(
  userId: number,
  workspaceId: number,
) {
  const membership = await db.orm.public.WorkspaceMember
    .where((member) => member.userId.eq(userId))
    .where((member) => member.workspaceId.eq(workspaceId))
    .first();

  if (!membership) {
    throw new Error("WORKSPACE_ACCESS_DENIED");
  }

  return membership;
}

export async function createProject(
  userId: number,
  workspaceId: number,
  input: CreateProjectInput,
) {
  await verifyWorkspaceMembership(userId, workspaceId);

  const baseSlug = slugify(input.name) || "project";
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await db.orm.public.Project
      .where((project) => project.workspaceId.eq(workspaceId))
      .where((project) => project.slug.eq(slug))
      .select("id")
      .first();

    if (!existing) break;

    counter++;
    slug = `${baseSlug}-${counter}`;
  }

  return db.orm.public.Project.create({
    name: input.name,
    slug,
    description: input.description ?? null,
    status: input.status ?? "PLANNING",
    workspaceId,
    createdById: userId,
  });
}

export async function getWorkspaceProjects(
  userId: number,
  workspaceId: number,
) {
  await verifyWorkspaceMembership(userId, workspaceId);

  return db.orm.public.Project
    .where((project) => project.workspaceId.eq(workspaceId))
    .all();
}

export async function getProjectDetails(
  userId: number,
  workspaceId: number,
  projectId: number,
) {
  await verifyWorkspaceMembership(userId, workspaceId);

  const project = await db.orm.public.Project
    .where((item) => item.id.eq(projectId))
    .where((item) => item.workspaceId.eq(workspaceId))
    .first();

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  return project;
}

export async function updateProject(
  userId: number,
  workspaceId: number,
  projectId: number,
  input: UpdateProjectInput,
) {
  await verifyWorkspaceMembership(userId, workspaceId);

  const existingProject = await db.orm.public.Project
    .where((project) => project.id.eq(projectId))
    .where((project) => project.workspaceId.eq(workspaceId))
    .first();

  if (!existingProject) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  const updateData: {
    name?: string;
    description?: string | null;
    status?: "PLANNING" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED";
  } = {};

  if (input.name !== undefined) {
    updateData.name = input.name;
  }

  if (input.description !== undefined) {
    updateData.description = input.description;
  }

  if (input.status !== undefined) {
    updateData.status = input.status;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_PROJECT_CHANGES");
  }

  return db.orm.public.Project
    .where((project) => project.id.eq(projectId))
    .where((project) => project.workspaceId.eq(workspaceId))
    .update(updateData);
}
