import { Router } from "express";
import {
  createWorkspaceController,
  getWorkspaceController,
  inviteWorkspaceMemberController,
  listWorkspaceMembersController,
  listWorkspacesController,
  removeWorkspaceMemberController,
  updateWorkspaceMemberRoleController,
  updateWorkspaceMemberStatusController,
  updateWorkspaceSettingsController
} from "../controllers/workspace.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireWorkspaceRole } from "../middleware/role.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";
import {
  createWorkspaceSchema,
  inviteMemberSchema,
  updateMemberRoleSchema,
  updateMemberStatusSchema,
  updateWorkspaceSettingsSchema
} from "../validators/workspace.schemas.js";
import { asyncHandler } from "../utils/async-handler.js";

export const workspaceRouter = Router();

workspaceRouter.use(authenticate);

workspaceRouter.post("/", validateBody(createWorkspaceSchema), asyncHandler(createWorkspaceController));
workspaceRouter.get("/", asyncHandler(listWorkspacesController));
workspaceRouter.get("/:workspaceId", requireWorkspaceRole("VIEWER_CLIENT"), asyncHandler(getWorkspaceController));
workspaceRouter.get("/:workspaceId/members", requireWorkspaceRole("ADMIN"), asyncHandler(listWorkspaceMembersController));
workspaceRouter.post(
  "/:workspaceId/invitations",
  requireWorkspaceRole("ADMIN"),
  validateBody(inviteMemberSchema),
  asyncHandler(inviteWorkspaceMemberController)
);
workspaceRouter.delete(
  "/:workspaceId/members/:userId",
  requireWorkspaceRole("ADMIN"),
  asyncHandler(removeWorkspaceMemberController)
);
workspaceRouter.patch(
  "/:workspaceId/members/:userId/role",
  requireWorkspaceRole("ADMIN"),
  validateBody(updateMemberRoleSchema),
  asyncHandler(updateWorkspaceMemberRoleController)
);
workspaceRouter.patch(
  "/:workspaceId/settings",
  requireWorkspaceRole("ADMIN"),
  validateBody(updateWorkspaceSettingsSchema),
  asyncHandler(updateWorkspaceSettingsController)
);
workspaceRouter.patch(
  "/:workspaceId/members/:userId/status",
  requireWorkspaceRole("ADMIN"),
  validateBody(updateMemberStatusSchema),
  asyncHandler(updateWorkspaceMemberStatusController)
);
