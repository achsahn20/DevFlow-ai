import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/auth.js";
import { createProject, deleteProject, listProjects, updateProject } from "../services/project.service.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess } from "../utils/response.js";

export async function createProjectController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const project = await createProject(String(req.params.workspaceId), req.auth.id, req.body);
  sendSuccess(res, { project }, undefined, 201);
}

export async function listProjectsController(req: AuthenticatedRequest, res: Response) {
  const items = await listProjects(String(req.params.workspaceId));
  sendSuccess(res, { items });
}

export async function updateProjectController(req: AuthenticatedRequest, res: Response) {
  const project = await updateProject(String(req.params.projectId), req.body);
  sendSuccess(res, { project });
}

export async function deleteProjectController(req: AuthenticatedRequest, res: Response) {
  await deleteProject(String(req.params.projectId));
  sendSuccess(res, { message: "Project deleted successfully" });
}
