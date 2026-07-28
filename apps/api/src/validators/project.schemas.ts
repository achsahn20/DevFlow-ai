import { projectStatusSchema } from "@devflow-ai/shared";
import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(2).max(140),
  key: z.string().min(2).max(15).regex(/^[A-Z0-9_]+$/),
  description: z.string().max(5000).optional(),
  startDate: z.string().date().optional(),
  endDate: z.string().date().optional()
});

export const updateProjectSchema = z.object({
  name: z.string().min(2).max(140).optional(),
  description: z.string().max(5000).optional(),
  status: projectStatusSchema.optional(),
  startDate: z.string().date().nullable().optional(),
  endDate: z.string().date().nullable().optional()
});
