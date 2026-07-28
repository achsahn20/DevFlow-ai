import { z } from "zod";
import {
  aiJobStatuses,
  inviteStatuses,
  notificationTypes,
  projectStatuses,
  taskPriorities,
  taskStatuses,
  workspaceRoles
} from "./constants.js";

export const workspaceRoleSchema = z.enum(workspaceRoles);
export const projectStatusSchema = z.enum(projectStatuses);
export const taskStatusSchema = z.enum(taskStatuses);
export const taskPrioritySchema = z.enum(taskPriorities);
export const inviteStatusSchema = z.enum(inviteStatuses);
export const aiJobStatusSchema = z.enum(aiJobStatuses);
export const notificationTypeSchema = z.enum(notificationTypes);

export const userSummarySchema = z.object({
  id: z.string().uuid(),
  fullName: z.string(),
  email: z.string().email(),
  avatarUrl: z.string().url().nullable().optional()
});

export const taskSummarySchema = z.object({
  id: z.string().uuid(),
  taskNumber: z.number().int().nonnegative(),
  title: z.string(),
  description: z.string().nullable().optional(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  category: z.string().nullable().optional(),
  assigneeId: z.string().uuid().nullable().optional(),
  reporterId: z.string().uuid(),
  dueAt: z.string().datetime().nullable().optional(),
  position: z.number(),
  aiGenerated: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export const aiGeneratedTaskSchema = z.object({
  title: z.string().min(3).max(180),
  description: z.string().min(5),
  priority: taskPrioritySchema,
  suggestedDueDate: z.string().date().nullable(),
  category: z.string().min(2).max(60),
  acceptanceCriteria: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1)
});

export const codeReviewIssueSchema = z.object({
  title: z.string(),
  severity: z.enum(["low", "medium", "high", "critical"]),
  lineHint: z.string().optional().default(""),
  reason: z.string(),
  fix: z.string()
});

export const codeReviewResultSchema = z.object({
  summary: z.string(),
  severityScore: z.number().int().min(1).max(10),
  bugsFound: z.array(codeReviewIssueSchema),
  securityIssues: z.array(codeReviewIssueSchema),
  performanceIssues: z.array(codeReviewIssueSchema),
  readabilityIssues: z.array(codeReviewIssueSchema),
  suggestedFixes: z.array(z.string()),
  improvedCode: z.string(),
  limitations: z.array(z.string())
});

export const weeklyReportSchema = z.object({
  summary: z.string(),
  wins: z.array(z.string()),
  risks: z.array(z.string()),
  nextWeekPlan: z.array(z.string()),
  metrics: z.object({
    completedCount: z.number().int().nonnegative(),
    pendingCount: z.number().int().nonnegative(),
    bugsFound: z.number().int().nonnegative()
  }),
  reportMarkdown: z.string()
});

export const projectStatusSummarySchema = z.object({
  health: z.enum(["green", "yellow", "red"]),
  summary: z.string(),
  topRisks: z.array(z.string()),
  nextActions: z.array(z.string())
});
