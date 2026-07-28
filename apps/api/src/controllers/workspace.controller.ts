import type { Response } from "express";
import { WorkspaceRole } from "@prisma/client";
import type { AuthenticatedRequest } from "../types/auth.js";
import {
  createWorkspace,
  getWorkspace,
  inviteWorkspaceMember,
  listWorkspaceMembers,
  listWorkspaces,
  removeWorkspaceMember,
  updateWorkspaceMemberRole,
  updateWorkspaceMemberStatus,
  updateWorkspaceSettings
} from "../services/workspace.service.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess } from "../utils/response.js";

export async function createWorkspaceController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const workspace = await createWorkspace(req.auth.id, req.body);
  sendSuccess(res, { workspace }, undefined, 201);
}

export async function listWorkspacesController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const items = await listWorkspaces(req.auth.id);
  sendSuccess(res, { items });
}

export async function getWorkspaceController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const result = await getWorkspace(String(req.params.workspaceId), req.auth.id);
  sendSuccess(res, result);
}

export async function listWorkspaceMembersController(req: AuthenticatedRequest, res: Response) {
  const items = await listWorkspaceMembers(String(req.params.workspaceId));
  sendSuccess(res, { items });
}

export async function inviteWorkspaceMemberController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const invitation = await inviteWorkspaceMember(
    String(req.params.workspaceId),
    req.auth.id,
    {
      ...req.body,
      role: req.body.role as WorkspaceRole
    }
  );
  sendSuccess(res, { invitation }, undefined, 201);
}

export async function removeWorkspaceMemberController(req: AuthenticatedRequest, res: Response) {
  await removeWorkspaceMember(String(req.params.workspaceId), String(req.params.userId));
  sendSuccess(res, { message: "Member removed successfully" });
}

export async function updateWorkspaceMemberRoleController(req: AuthenticatedRequest, res: Response) {
  const member = await updateWorkspaceMemberRole(
    String(req.params.workspaceId),
    String(req.params.userId),
    req.body.role as WorkspaceRole
  );
  sendSuccess(res, { member });
}

export async function updateWorkspaceSettingsController(req: AuthenticatedRequest, res: Response) {
  const workspace = await updateWorkspaceSettings(String(req.params.workspaceId), req.body);
  sendSuccess(res, { workspace });
}

export async function updateWorkspaceMemberStatusController(req: AuthenticatedRequest, res: Response) {
  const member = await updateWorkspaceMemberStatus(String(req.params.workspaceId), String(req.params.userId), req.body.status);
  sendSuccess(res, { member });
}
