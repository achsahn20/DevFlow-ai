import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/auth.js";
import {
  explainCode,
  generateTasksFromNotes,
  generateWeeklyReport,
  reviewCodeWithAi,
  suggestImprovedCode,
  summarizeProjectStatus
} from "../services/ai.service.js";
import { ApiError } from "../utils/api-error.js";
import { optionalSingleString } from "../utils/request.js";
import { sendSuccess } from "../utils/response.js";

export async function generateTasksFromNotesController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const result = await generateTasksFromNotes({
    ...req.body,
    createdBy: req.auth.id
  });
  sendSuccess(res, result, undefined, 201);
}

export async function reviewCodeController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const result = await reviewCodeWithAi({
    ...req.body,
    createdBy: req.auth.id
  });
  sendSuccess(res, result, undefined, 201);
}

export async function suggestImprovedCodeController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const result = await suggestImprovedCode({
    ...req.body,
    createdBy: req.auth.id
  });
  sendSuccess(res, result);
}

export async function explainCodeController(req: AuthenticatedRequest, res: Response) {
  const result = await explainCode(req.body);
  sendSuccess(res, result);
}

export async function generateWeeklyReportController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const result = await generateWeeklyReport({
    ...req.body,
    createdBy: req.auth.id
  });
  sendSuccess(res, result, undefined, 201);
}

export async function summarizeProjectStatusController(req: AuthenticatedRequest, res: Response) {
  const result = await summarizeProjectStatus({
    projectId: String(req.params.projectId),
    audience: (req.body.audience ?? optionalSingleString(req.query.audience)) as "manager" | "client" | "team" | undefined
  });
  sendSuccess(res, result);
}
