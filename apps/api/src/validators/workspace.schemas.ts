import { workspaceRoleSchema } from "@devflow-ai/shared";
import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().max(500).optional()
});

export const inviteMemberSchema = z.object({
  email: z.string().email(),
  role: workspaceRoleSchema
});

export const updateMemberRoleSchema = z.object({
  role: workspaceRoleSchema
});

export const updateWorkspaceSettingsSchema = z.object({
  defaultTaskStatus: z.string().optional(),
  allowViewerComments: z.boolean().optional(),
  branding: z.record(z.any()).optional(),
  aiSettings: z.record(z.any()).optional()
});

export const updateMemberStatusSchema = z.object({
  status: z.enum(["active", "suspended"])
});
