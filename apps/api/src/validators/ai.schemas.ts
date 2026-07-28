import { z } from "zod";

export const generateTasksFromNotesSchema = z.object({
  workspaceId: z.string().uuid(),
  projectId: z.string().uuid().optional(),
  notes: z.string().min(10).max(30000),
  context: z.record(z.any()).optional()
});

export const reviewCodeSchema = z.object({
  workspaceId: z.string().uuid(),
  projectId: z.string().uuid().optional(),
  taskId: z.string().uuid().optional(),
  language: z.string().min(2).max(30),
  code: z.string().min(10).max(50000),
  context: z.record(z.any()).optional()
});

export const codeSuggestionSchema = reviewCodeSchema.extend({
  goals: z.array(z.string()).optional()
});

export const explainCodeSchema = reviewCodeSchema.extend({
  question: z.string().max(1000).optional()
});

export const weeklyReportSchemaInput = z.object({
  workspaceId: z.string().uuid(),
  projectId: z.string().uuid().optional(),
  weekStart: z.string().date(),
  weekEnd: z.string().date()
});

export const statusSummarySchemaInput = z.object({
  audience: z.enum(["manager", "client", "team"]).optional()
});
