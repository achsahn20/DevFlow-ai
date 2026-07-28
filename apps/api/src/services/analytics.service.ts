import { prisma } from "../prisma/client.js";

export async function getWorkspaceAnalytics(workspaceId: string, projectId?: string) {
  const where = projectId ? { workspaceId, projectId } : { workspaceId };
  const [totalTasks, completedTasks, overdueTasks, openReviews, projects] = await Promise.all([
    prisma.task.count({ where }),
    prisma.task.count({ where: { ...where, status: "DONE" } }),
    prisma.task.count({
      where: {
        ...where,
        dueAt: { lt: new Date() },
        status: { not: "DONE" }
      }
    }),
    prisma.codeReview.count({ where: projectId ? { workspaceId, projectId } : { workspaceId } }),
    prisma.project.count({ where: projectId ? { id: projectId, workspaceId } : { workspaceId } })
  ]);

  return {
    counts: {
      totalTasks,
      completedTasks,
      pendingTasks: totalTasks - completedTasks,
      overdueTasks,
      bugsFound: openReviews,
      projects
    }
  };
}

export async function getOverdueTasks(workspaceId: string, projectId?: string) {
  return prisma.task.findMany({
    where: {
      workspaceId,
      projectId,
      dueAt: { lt: new Date() },
      status: { not: "DONE" }
    },
    orderBy: { dueAt: "asc" }
  });
}

export async function getCompletedTasks(workspaceId: string, rangeDays = 7) {
  const since = new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000);
  return prisma.task.findMany({
    where: {
      workspaceId,
      completedAt: { gte: since }
    },
    orderBy: { completedAt: "desc" }
  });
}

export async function getBugsFound(workspaceId: string, projectId?: string) {
  const reviews = await prisma.codeReview.findMany({
    where: {
      workspaceId,
      projectId
    },
    orderBy: { createdAt: "desc" }
  });

  return {
    items: reviews,
    summary: {
      totalReviews: reviews.length,
      totalBugs: reviews.reduce((sum, review) => sum + ((review.bugs as unknown[])?.length ?? 0), 0)
    }
  };
}
