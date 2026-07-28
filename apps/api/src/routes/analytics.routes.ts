import { Router } from "express";
import {
  getBugsFoundController,
  getCompletedTasksController,
  getOverdueTasksController,
  getWorkspaceAnalyticsController
} from "../controllers/analytics.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireWorkspaceRole } from "../middleware/role.middleware.js";
import { asyncHandler } from "../utils/async-handler.js";

export const analyticsRouter = Router();

analyticsRouter.use(authenticate);

analyticsRouter.get("/workspaces/:workspaceId/analytics", requireWorkspaceRole("VIEWER_CLIENT"), asyncHandler(getWorkspaceAnalyticsController));
analyticsRouter.get("/workspaces/:workspaceId/tasks/overdue", requireWorkspaceRole("VIEWER_CLIENT"), asyncHandler(getOverdueTasksController));
analyticsRouter.get("/workspaces/:workspaceId/tasks/completed", requireWorkspaceRole("VIEWER_CLIENT"), asyncHandler(getCompletedTasksController));
analyticsRouter.get("/workspaces/:workspaceId/bugs-found", requireWorkspaceRole("VIEWER_CLIENT"), asyncHandler(getBugsFoundController));
