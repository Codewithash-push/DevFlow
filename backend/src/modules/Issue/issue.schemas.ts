
import { z } from "zod";

export const createIssueSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Issue title must contain at least 2 characters")
    .max(120, "Issue title cannot exceed 120 characters"),

  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .optional(),

  projectId: z.number().int().positive(),

  status: z
    .enum(["OPEN", "IN_PROGRESS", "RESOLVED"])
    .optional(),

  priority: z
    .enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"])
    .optional(),

  assigneeId: z
    .number()
    .int()
    .positive()
    .nullable()
    .optional(),

  labels: z
    .array(z.string().trim().min(1).max(30))
    .max(10, "An issue cannot have more than 10 labels")
    .optional(),
});

export const updateIssueSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .optional(),

  description: z
    .string()
    .trim()
    .max(2000)
    .nullable()
    .optional(),

  projectId: z
    .number()
    .int()
    .positive()
    .optional(),

  status: z
    .enum(["OPEN", "IN_PROGRESS", "RESOLVED"])
    .optional(),

  priority: z
    .enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"])
    .optional(),

  assigneeId: z
    .number()
    .int()
    .positive()
    .nullable()
    .optional(),

  labels: z
    .array(z.string().trim().min(1).max(30))
    .max(10)
    .optional(),
});

export type CreateIssueInput = z.infer<typeof createIssueSchema>;
export type UpdateIssueInput = z.infer<typeof updateIssueSchema>;
