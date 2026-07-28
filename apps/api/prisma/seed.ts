import bcrypt from "bcryptjs";
import { PrismaClient, ProjectStatus, TaskPriority, TaskStatus, WorkspaceRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const ownerPasswordHash = await bcrypt.hash("Password123!", 12);

  const owner = await prisma.user.upsert({
    where: { email: "owner@devflow.local" },
    update: {},
    create: {
      fullName: "DevFlow Owner",
      email: "owner@devflow.local",
      passwordHash: ownerPasswordHash
    }
  });

  const developer = await prisma.user.upsert({
    where: { email: "developer@devflow.local" },
    update: {},
    create: {
      fullName: "Platform Developer",
      email: "developer@devflow.local",
      passwordHash: ownerPasswordHash
    }
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: "devflow-demo" },
    update: {},
    create: {
      name: "DevFlow Demo",
      slug: "devflow-demo",
      description: "Demo workspace for local portfolio runs",
      ownerId: owner.id
    }
  });

  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: owner.id
      }
    },
    update: { role: WorkspaceRole.OWNER, status: "active" },
    create: {
      workspaceId: workspace.id,
      userId: owner.id,
      role: WorkspaceRole.OWNER
    }
  });

  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: developer.id
      }
    },
    update: { role: WorkspaceRole.DEVELOPER, status: "active" },
    create: {
      workspaceId: workspace.id,
      userId: developer.id,
      role: WorkspaceRole.DEVELOPER
    }
  });

  const project = await prisma.project.upsert({
    where: {
      workspaceId_key: {
        workspaceId: workspace.id,
        key: "CORE"
      }
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      createdBy: owner.id,
      name: "Core Platform",
      key: "CORE",
      description: "MVP delivery for authentication, Kanban, and AI review flows.",
      status: ProjectStatus.ACTIVE
    }
  });

  const task = await prisma.task.upsert({
    where: {
      projectId_taskNumber: {
        projectId: project.id,
        taskNumber: 1
      }
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      projectId: project.id,
      taskNumber: 1,
      title: "Implement JWT authentication",
      description: "Create signup, login, refresh, and logout flows.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      reporterId: owner.id,
      assigneeId: developer.id
    }
  });

  await prisma.taskComment.createMany({
    data: [
      {
        taskId: task.id,
        authorId: owner.id,
        body: "Make sure refresh token rotation is included."
      }
    ],
    skipDuplicates: true
  });

  console.log("Seed complete");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
