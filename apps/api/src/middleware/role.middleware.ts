import type { NextFunction, Response } from "express";
import type { WorkspaceRole } from "@devflow-ai/shared";
import { prisma } from "../prisma/client.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { ApiError } from "../utils/api-error.js";
import { asSingleString, optionalSingleString } from "../utils/request.js";

function roleRank(role: WorkspaceRole) {
  const ranks: Record<WorkspaceRole, number> = {
    OWNER: 4,
    ADMIN: 3,
    DEVELOPER: 2,
    VIEWER_CLIENT: 1
  };
  return ranks[role];
}

export function requireWorkspaceRole(minimumRole: WorkspaceRole) {
  return async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(new ApiError(401, "UNAUTHORIZED", "Missing authenticated user"));
    }

    const workspaceId =
      asSingleString(req.params.workspaceId) ||
      asSingleString(req.body.workspaceId) ||
      optionalSingleString(req.query.workspaceId) ||
      "";

    if (!workspaceId) {
      return next(new ApiError(400, "INVALID_WORKSPACE", "Workspace id is required"));
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: req.auth.id
        }
      }
    });

    if (!membership || membership.status !== "active") {
      return next(new ApiError(403, "MISSING_PERMISSIONS", "You are not a member of this workspace"));
    }

    if (roleRank(membership.role as WorkspaceRole) < roleRank(minimumRole)) {
      return next(new ApiError(403, "MISSING_PERMISSIONS", "You do not have access to this workspace action"));
    }

    req.workspaceContext = { workspaceId, role: membership.role as WorkspaceRole };
    return next();
  };
}

export function requireAnyRole(roles: WorkspaceRole[]) {
  return async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(new ApiError(401, "UNAUTHORIZED", "Missing authenticated user"));
    }

    const workspaceId =
      asSingleString(req.params.workspaceId) ||
      asSingleString(req.body.workspaceId) ||
      optionalSingleString(req.query.workspaceId) ||
      "";

    if (!workspaceId) {
      return next(new ApiError(400, "INVALID_WORKSPACE", "Workspace id is required"));
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: req.auth.id
        }
      }
    });

    if (!membership || membership.status !== "active" || !roles.includes(membership.role as WorkspaceRole)) {
      return next(new ApiError(403, "MISSING_PERMISSIONS", "You do not have access to this action"));
    }

    req.workspaceContext = { workspaceId, role: membership.role as WorkspaceRole };
    return next();
  };
}
