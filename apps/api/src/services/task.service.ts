import { TaskStatus } from "@prisma/client";
import { prisma } from "../prisma/client.js";
import { ApiError } from "../utils/api-error.js";
import { logTaskActivity } from "./activity-log.service.js";

async function getNextTaskNumber(projectId: string) {
  const latest = await prisma.task.findFirst({
    where: { projectId },
    orderBy: { taskNumber: "desc" },
    select: { taskNumber: true }
  });

  return (latest?.taskNumber ?? 0) + 1;
}

export async function createTask(
  projectId: string,
  reporterId: string,
  input: {
    title: string;
    description?: string;
    priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    dueAt?: string;
    assigneeId?: string;
    category?: string;
  }
) {
  const project = await prisma.project.findUnique({
    where: { id: projectId }
  });

  if (!project) {
    throw new ApiError(404, "INVALID_PROJECT", "Project not found");
  }

  const taskNumber = await getNextTaskNumber(projectId);

  const task = await prisma.task.create({
    data: {
      workspaceId: project.workspaceId,
      projectId,
      taskNumber,
      reporterId,
      title: input.title,
      description: input.description,
      priority: input.priority,
      dueAt: input.dueAt ? new Date(input.dueAt) : undefined,
      assigneeId: input.assigneeId,
      category: input.category
    }
  });

  await logTaskActivity({
    workspaceId: project.workspaceId,
    projectId,
    taskId: task.id,
    actorId: reporterId,
    action: "TASK_CREATED",
    newValue: {
      title: task.title,
      status: task.status,
      priority: task.priority
    }
  });

  return task;
}

export async function listTasks(projectId: string, filters: Record<string, string | undefined>) {
  return prisma.task.findMany({
    where: {
      projectId,
      status: filters.status as TaskStatus | undefined,
      priority: filters.priority as never,
      assigneeId: filters.assigneeId,
      dueAt: filters.dueBefore
        ? {
            lte: new Date(filters.dueBefore)
          }
        : undefined,
      OR: filters.search
        ? [
            { title: { contains: filters.search, mode: "insensitive" } },
            { description: { contains: filters.search, mode: "insensitive" } }
          ]
        : undefined
    },
    include: {
      assignee: {
        select: {
          id: true,
          fullName: true,
          avatarUrl: true
        }
      },
      reporter: {
        select: {
          id: true,
          fullName: true
        }
      },
      comments: {
        select: { id: true }
      }
    },
    orderBy: [{ status: "asc" }, { position: "asc" }, { createdAt: "desc" }]
  });
}

export async function updateTask(
  taskId: string,
  actorId: string,
  input: Record<string, string | null | undefined>
) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw new ApiError(404, "INVALID_TASK", "Task not found");
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      title: input.title ?? undefined,
      description: input.description ?? undefined,
      priority: input.priority as never,
      dueAt: input.dueAt ? new Date(input.dueAt) : input.dueAt === null ? null : undefined,
      category: input.category === undefined ? undefined : input.category
    }
  });

  await logTaskActivity({
    workspaceId: existing.workspaceId,
    projectId: existing.projectId,
    taskId: existing.id,
    actorId,
    action: "TASK_UPDATED",
    oldValue: {
      title: existing.title,
      description: existing.description,
      priority: existing.priority
    },
    newValue: {
      title: updated.title,
      description: updated.description,
      priority: updated.priority
    }
  });

  return updated;
}

export async function deleteTask(taskId: string, actorId: string) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw new ApiError(404, "INVALID_TASK", "Task not found");
  }

  await logTaskActivity({
    workspaceId: existing.workspaceId,
    projectId: existing.projectId,
    taskId,
    actorId,
    action: "TASK_DELETED",
    oldValue: {
      title: existing.title,
      status: existing.status
    }
  });

  await prisma.task.delete({ where: { id: taskId } });
}

export async function changeTaskStatus(taskId: string, actorId: string, status: TaskStatus, position?: number) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw new ApiError(404, "INVALID_TASK", "Task not found");
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      status,
      position: position ?? existing.position,
      completedAt: status === "DONE" ? new Date() : null
    }
  });

  await logTaskActivity({
    workspaceId: existing.workspaceId,
    projectId: existing.projectId,
    taskId,
    actorId,
    action: "STATUS_CHANGED",
    oldValue: { status: existing.status },
    newValue: { status: updated.status, position: updated.position }
  });

  return updated;
}

export async function assignTask(taskId: string, actorId: string, assigneeId: string | null) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    throw new ApiError(404, "INVALID_TASK", "Task not found");
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: { assigneeId }
  });

  await logTaskActivity({
    workspaceId: existing.workspaceId,
    projectId: existing.projectId,
    taskId,
    actorId,
    action: "ASSIGNEE_CHANGED",
    oldValue: { assigneeId: existing.assigneeId },
    newValue: { assigneeId: updated.assigneeId }
  });

  return updated;
}

export async function addTaskComment(taskId: string, authorId: string, input: { body: string; mentions?: string[] }) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw new ApiError(404, "INVALID_TASK", "Task not found");
  }

  const comment = await prisma.taskComment.create({
    data: {
      taskId,
      authorId,
      body: input.body,
      mentions: input.mentions ?? []
    },
    include: {
      author: {
        select: {
          id: true,
          fullName: true,
          avatarUrl: true
        }
      }
    }
  });

  await logTaskActivity({
    workspaceId: task.workspaceId,
    projectId: task.projectId,
    taskId,
    actorId: authorId,
    action: "COMMENT_ADDED",
    newValue: {
      commentId: comment.id
    }
  });

  return comment;
}

export async function getTaskActivity(taskId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw new ApiError(404, "INVALID_TASK", "Task not found");
  }

  return prisma.taskActivityLog.findMany({
    where: { taskId },
    include: {
      actor: {
        select: {
          id: true,
          fullName: true,
          avatarUrl: true
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function getTaskById(taskId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      assignee: {
        select: {
          id: true,
          fullName: true,
          avatarUrl: true,
          email: true
        }
      },
      reporter: {
        select: {
          id: true,
          fullName: true,
          email: true
        }
      },
      comments: {
        include: {
          author: {
            select: {
              id: true,
              fullName: true,
              avatarUrl: true
            }
          }
        },
        orderBy: { createdAt: "asc" }
      },
      codeReviews: {
        orderBy: { createdAt: "desc" }
      }
    }
  });

  if (!task) {
    throw new ApiError(404, "INVALID_TASK", "Task not found");
  }

  return task;
}
