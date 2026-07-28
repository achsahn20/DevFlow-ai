import type { Response } from "express";
import type { AuthenticatedRequest } from "../types/auth.js";
import {
  addTaskComment,
  assignTask,
  changeTaskStatus,
  createTask,
  deleteTask,
  getTaskActivity,
  getTaskById,
  listTasks,
  updateTask
} from "../services/task.service.js";
import { ApiError } from "../utils/api-error.js";
import { sendSuccess } from "../utils/response.js";

export async function createTaskController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const task = await createTask(String(req.params.projectId), req.auth.id, req.body);
  sendSuccess(res, { task }, undefined, 201);
}

export async function listTasksController(req: AuthenticatedRequest, res: Response) {
  const items = await listTasks(String(req.params.projectId), req.query as Record<string, string | undefined>);
  sendSuccess(res, { items });
}

export async function getTaskController(req: AuthenticatedRequest, res: Response) {
  const task = await getTaskById(String(req.params.taskId));
  sendSuccess(res, { task });
}

export async function updateTaskController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const task = await updateTask(String(req.params.taskId), req.auth.id, req.body);
  sendSuccess(res, { task });
}

export async function deleteTaskController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  await deleteTask(String(req.params.taskId), req.auth.id);
  sendSuccess(res, { message: "Task deleted successfully" });
}

export async function changeTaskStatusController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const task = await changeTaskStatus(String(req.params.taskId), req.auth.id, req.body.status, req.body.position);
  sendSuccess(res, { task });
}

export async function assignTaskController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const task = await assignTask(String(req.params.taskId), req.auth.id, req.body.assigneeId);
  sendSuccess(res, { task });
}

export async function addCommentController(req: AuthenticatedRequest, res: Response) {
  if (!req.auth) {
    throw new ApiError(401, "UNAUTHORIZED", "Missing authenticated user");
  }

  const comment = await addTaskComment(String(req.params.taskId), req.auth.id, req.body);
  sendSuccess(res, { comment }, undefined, 201);
}

export async function getTaskActivityController(req: AuthenticatedRequest, res: Response) {
  const items = await getTaskActivity(String(req.params.taskId));
  sendSuccess(res, { items });
}
