import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/auth.js";
import {
  getBugsFound,
  getCompletedTasks,
  getOverdueTasks,
  getWorkspaceAnalytics
} from "../services/analytics.service.js";
import { optionalSingleString } from "../utils/request.js";
import { sendSuccess } from "../utils/response.js";

export async function getWorkspaceAnalyticsController(req: AuthenticatedRequest, res: Response) {
  const data = await getWorkspaceAnalytics(String(req.params.workspaceId), optionalSingleString(req.query.projectId));
  sendSuccess(res, data);
}

export async function getOverdueTasksController(req: AuthenticatedRequest, res: Response) {
  const items = await getOverdueTasks(String(req.params.workspaceId), optionalSingleString(req.query.projectId));
  sendSuccess(res, { items });
}

export async function getCompletedTasksController(req: AuthenticatedRequest, res: Response) {
  const range = optionalSingleString(req.query.range);
  const items = await getCompletedTasks(String(req.params.workspaceId), range ? Number(range) : 7);
  sendSuccess(res, { items });
}

export async function getBugsFoundController(req: AuthenticatedRequest, res: Response) {
  const data = await getBugsFound(String(req.params.workspaceId), optionalSingleString(req.query.projectId));
  sendSuccess(res, data);
}
