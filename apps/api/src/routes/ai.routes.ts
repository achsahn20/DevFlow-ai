import { Router } from "express";
import {
  explainCodeController,
  generateTasksFromNotesController,
  generateWeeklyReportController,
  reviewCodeController,
  suggestImprovedCodeController,
  summarizeProjectStatusController
} from "../controllers/ai.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireProjectRole } from "../middleware/resource.middleware.js";
import { requireWorkspaceRole } from "../middleware/role.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import {
  codeSuggestionSchema,
  explainCodeSchema,
  generateTasksFromNotesSchema,
  reviewCodeSchema,
  statusSummarySchemaInput,
  weeklyReportSchemaInput
} from "../validators/ai.schemas.js";
import { asyncHandler } from "../utils/async-handler.js";

export const aiRouter = Router();

aiRouter.use(authenticate);

aiRouter.post("/tasks/from-notes", requireWorkspaceRole("DEVELOPER"), validateBody(generateTasksFromNotesSchema), asyncHandler(generateTasksFromNotesController));
aiRouter.post("/code-review", requireWorkspaceRole("DEVELOPER"), validateBody(reviewCodeSchema), asyncHandler(reviewCodeController));
aiRouter.post("/code-suggestions", requireWorkspaceRole("DEVELOPER"), validateBody(codeSuggestionSchema), asyncHandler(suggestImprovedCodeController));
aiRouter.post("/explain-code", requireWorkspaceRole("DEVELOPER"), validateBody(explainCodeSchema), asyncHandler(explainCodeController));
aiRouter.post("/weekly-reports", requireWorkspaceRole("ADMIN"), validateBody(weeklyReportSchemaInput), asyncHandler(generateWeeklyReportController));
aiRouter.post("/projects/:projectId/status-summary", requireProjectRole("VIEWER_CLIENT"), validateBody(statusSummarySchemaInput), asyncHandler(summarizeProjectStatusController));
