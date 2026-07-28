import { Prisma } from "@prisma/client";
import { prisma } from "../prisma/client.js";

interface LogActivityInput {
  workspaceId: string;
  projectId: string;
  taskId: string;
  actorId?: string | null;
  action: string;
  oldValue?: Record<string, unknown> | null;
  newValue?: Record<string, unknown> | null;
  metadata?: Record<string, unknown>;
}

export async function logTaskActivity(input: LogActivityInput) {
  return prisma.taskActivityLog.create({
    data: {
      workspaceId: input.workspaceId,
      projectId: input.projectId,
      taskId: input.taskId,
      actorId: input.actorId ?? null,
      action: input.action,
      oldValue: (input.oldValue ?? undefined) as Prisma.InputJsonValue | undefined,
      newValue: (input.newValue ?? undefined) as Prisma.InputJsonValue | undefined,
      metadata: (input.metadata ?? {}) as Prisma.InputJsonValue
    }
  });
}
