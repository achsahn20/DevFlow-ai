import { prisma } from "../prisma/client.js";
import { ApiError } from "../utils/api-error.js";

export async function createProject(
  workspaceId: string,
  createdBy: string,
  input: {
    name: string;
    key: string;
    description?: string;
    startDate?: string;
    endDate?: string;
  }
) {
  const existing = await prisma.project.findFirst({
    where: {
      workspaceId,
      key: input.key
    }
  });

  if (existing) {
    throw new ApiError(409, "PROJECT_KEY_EXISTS", "Project key already exists in this workspace");
  }

  return prisma.project.create({
    data: {
      workspaceId,
      createdBy,
      name: input.name,
      key: input.key,
      description: input.description,
      startDate: input.startDate ? new Date(input.startDate) : undefined,
      endDate: input.endDate ? new Date(input.endDate) : undefined
    }
  });
}

export async function listProjects(workspaceId: string) {
  return prisma.project.findMany({
    where: { workspaceId },
    orderBy: { createdAt: "desc" }
  });
}

export async function updateProject(projectId: string, data: Record<string, unknown>) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    throw new ApiError(404, "INVALID_PROJECT", "Project not found");
  }

  return prisma.project.update({
    where: { id: projectId },
    data: {
      ...data,
      startDate: data.startDate ? new Date(String(data.startDate)) : data.startDate === null ? null : undefined,
      endDate: data.endDate ? new Date(String(data.endDate)) : data.endDate === null ? null : undefined
    }
  });
}

export async function deleteProject(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { tasks: true }
  });

  if (!project) {
    throw new ApiError(404, "INVALID_PROJECT", "Project not found");
  }

  const hasActiveTasks = project.tasks.some((task) => task.status !== "DONE");
  if (hasActiveTasks) {
    throw new ApiError(409, "PROJECT_HAS_ACTIVE_TASKS", "Complete or remove active tasks before deleting this project");
  }

  await prisma.project.delete({ where: { id: projectId } });
}
