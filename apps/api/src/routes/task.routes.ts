import { Router } from "express";
import {
  addCommentController,
  assignTaskController,
  changeTaskStatusController,
  createTaskController,
  deleteTaskController,
  getTaskActivityController,
  getTaskController,
  listTasksController,
  updateTaskController
} from "../controllers/task.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireTaskRole } from "../middleware/resource.middleware.js";
import { validateBody, validateQuery } from "../middleware/validate.middleware.js";
import {
  addCommentSchema,
  assignTaskSchema,
  changeTaskStatusSchema,
  createTaskSchema,
  listTasksQuerySchema,
  updateTaskSchema
} from "../validators/task.schemas.js";
import { asyncHandler } from "../utils/async-handler.js";

export const taskRouter = Router();

taskRouter.use(authenticate);

taskRouter.post("/projects/:projectId/tasks", validateBody(createTaskSchema), asyncHandler(createTaskController));
taskRouter.get("/projects/:projectId/tasks", validateQuery(listTasksQuerySchema), asyncHandler(listTasksController));
taskRouter.get("/tasks/:taskId", requireTaskRole("VIEWER_CLIENT"), asyncHandler(getTaskController));
taskRouter.patch("/tasks/:taskId", requireTaskRole("DEVELOPER"), validateBody(updateTaskSchema), asyncHandler(updateTaskController));
taskRouter.delete("/tasks/:taskId", requireTaskRole("DEVELOPER"), asyncHandler(deleteTaskController));
taskRouter.patch("/tasks/:taskId/status", requireTaskRole("DEVELOPER"), validateBody(changeTaskStatusSchema), asyncHandler(changeTaskStatusController));
taskRouter.patch("/tasks/:taskId/assignee", requireTaskRole("DEVELOPER"), validateBody(assignTaskSchema), asyncHandler(assignTaskController));
taskRouter.post("/tasks/:taskId/comments", requireTaskRole("VIEWER_CLIENT"), validateBody(addCommentSchema), asyncHandler(addCommentController));
taskRouter.get("/tasks/:taskId/activity", requireTaskRole("VIEWER_CLIENT"), asyncHandler(getTaskActivityController));
