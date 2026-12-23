
import { z } from "zod";

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(254)
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must not exceed 72 characters"),

  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must not exceed 30 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can contain letters, numbers and underscores only",
    )
    .optional(),

  name: z.string().trim().min(1).max(100).optional(),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(254)
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1, "Password is required")
    .max(72, "Invalid email or password"),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),

    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .max(254)
      .transform((value) => value.toLowerCase())
      .optional(),

    username: z
      .string()
      .trim()
      .min(3)
      .max(30)
      .regex(/^[a-zA-Z0-9_]+$/)
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.email !== undefined ||
      data.username !== undefined,
    {
      message: "At least one profile field is required",
    },
  );

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required")
      .max(72, "Invalid current password"),

    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(72, "New password must not exceed 72 characters"),

    confirmPassword: z
      .string()
      .min(1, "Please confirm your new password")
      .max(72, "Invalid confirmation password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirm password do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

// Notification Preferences Validation
export const updateNotificationPreferencesSchema = z
  .object({
    notifyTaskAssignments: z.boolean().optional(),
    notifyTaskUpdates: z.boolean().optional(),
    notifyIssueUpdates: z.boolean().optional(),
    notifyComments: z.boolean().optional(),
    notifyGitHubActivity: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one notification preference is required",
    },
  );

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export type UpdateNotificationPreferencesInput = z.infer<
  typeof updateNotificationPreferencesSchema
>;
