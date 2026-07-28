import { taskPrioritySchema, taskStatusSchema } from "@devflow-ai/shared";
import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(3).max(180),
  description: z.string().max(10000).optional(),
  priority: taskPrioritySchema.optional(),
  dueAt: z.string().datetime().optional(),
  assigneeId: z.string().uuid().optional(),
  category: z.string().max(60).optional()
});

export const updateTaskSchema = z.object({
  title: z.string().min(3).max(180).optional(),
  description: z.string().max(10000).optional(),
  priority: taskPrioritySchema.optional(),
  dueAt: z.string().datetime().nullable().optional(),
  category: z.string().max(60).nullable().optional()
});

export const changeTaskStatusSchema = z.object({
  status: taskStatusSchema,
  position: z.number().optional()
});

export const assignTaskSchema = z.object({
  assigneeId: z.string().uuid().nullable()
});

export const addCommentSchema = z.object({
  body: z.string().min(1).max(5000),
  mentions: z.array(z.string().uuid()).optional()
});

export const listTasksQuerySchema = z.object({
  workspaceId: z.string().uuid().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assigneeId: z.string().uuid().optional(),
  search: z.string().optional(),
  dueBefore: z.string().datetime().optional()
});
