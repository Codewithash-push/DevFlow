
import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(500).optional(),
});

export const updateWorkspaceSchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    description: z.string().trim().max(500).nullable().optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined || data.description !== undefined,
    {
      message: "At least one workspace field is required",
    },
  );

export const addWorkspaceMemberSchema = z.object({
  email: z.string().trim().email().max(254).transform(
    (value) => value.toLowerCase(),
  ),
  role: z.enum(["ADMIN", "DEVELOPER"]).default("DEVELOPER"),
});

export const updateWorkspaceMemberRoleSchema = z.object({
  role: z.enum(["ADMIN", "DEVELOPER"]),
});

export type UpdateWorkspaceInput = z.infer<
  typeof updateWorkspaceSchema
>;

export type AddWorkspaceMemberInput = z.infer<
  typeof addWorkspaceMemberSchema
>;

export type UpdateWorkspaceMemberRoleInput = z.infer<
  typeof updateWorkspaceMemberRoleSchema
>;
