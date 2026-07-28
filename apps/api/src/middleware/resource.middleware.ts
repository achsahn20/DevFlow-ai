import type { NextFunction, Response } from "express";
import type { WorkspaceRole } from "@devflow-ai/shared";
import { prisma } from "../prisma/client.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { ApiError } from "../utils/api-error.js";
const roleRanks: Record<WorkspaceRole, number> = {
  OWNER: 4,
  ADMIN: 3,
  DEVELOPER: 2,
  VIEWER_CLIENT: 1
};

async function assertResourceRole(req: AuthenticatedRequest, workspaceId: string, minimumRole: WorkspaceRole) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId: req.auth.id
      }
    }
  });

  if (!membership || membership.status !== "active" || roleRanks[membership.role as WorkspaceRole] < roleRanks[minimumRole]) {
    throw new ApiError(403, "MISSING_PERMISSIONS", "You do not have access to this resource");
  }

  req.workspaceContext = { workspaceId, role: membership.role as WorkspaceRole };
}

export function requireProjectRole(minimumRole: WorkspaceRole) {
  return async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const project = await prisma.project.findUnique({
      where: { id: String(req.params.projectId) },
      select: { workspaceId: true }
    });

    if (!project) {
      return next(new ApiError(404, "INVALID_PROJECT", "Project not found"));
    }

    try {
      await assertResourceRole(req, project.workspaceId, minimumRole);
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

export function requireTaskRole(minimumRole: WorkspaceRole) {
  return async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const task = await prisma.task.findUnique({
      where: { id: String(req.params.taskId) },
      select: { workspaceId: true }
    });

    if (!task) {
      return next(new ApiError(404, "INVALID_TASK", "Task not found"));
    }

    try {
      await assertResourceRole(req, task.workspaceId, minimumRole);
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
