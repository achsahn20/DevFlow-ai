import { Router } from "express";
import {
  createProjectController,
  deleteProjectController,
  listProjectsController,
  updateProjectController
} from "../controllers/project.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireProjectRole } from "../middleware/resource.middleware.js";
import { requireWorkspaceRole } from "../middleware/role.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import { createProjectSchema, updateProjectSchema } from "../validators/project.schemas.js";
import { asyncHandler } from "../utils/async-handler.js";

export const projectRouter = Router();

projectRouter.use(authenticate);

projectRouter.post(
  "/workspaces/:workspaceId/projects",
  requireWorkspaceRole("ADMIN"),
  validateBody(createProjectSchema),
  asyncHandler(createProjectController)
);
projectRouter.get(
  "/workspaces/:workspaceId/projects",
  requireWorkspaceRole("VIEWER_CLIENT"),
  asyncHandler(listProjectsController)
);
projectRouter.patch(
  "/projects/:projectId",
  requireProjectRole("ADMIN"),
  validateBody(updateProjectSchema),
  asyncHandler(updateProjectController)
);
projectRouter.delete("/projects/:projectId", requireProjectRole("ADMIN"), asyncHandler(deleteProjectController));
