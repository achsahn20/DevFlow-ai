import { Prisma, WorkspaceRole } from "@prisma/client";
import { prisma } from "../prisma/client.js";
import { buildDemoInviteToken } from "./auth.service.js";
import { sha256 } from "../utils/crypto.js";
import { ApiError } from "../utils/api-error.js";
import { slugify } from "../utils/slug.js";

export async function createWorkspace(userId: string, input: { name: string; slug?: string; description?: string }) {
  const slug = input.slug ? slugify(input.slug) : slugify(input.name);

  const existing = await prisma.workspace.findUnique({ where: { slug } });
  if (existing) {
    throw new ApiError(409, "SLUG_TAKEN", "Workspace slug is already taken");
  }

  const workspace = await prisma.workspace.create({
    data: {
      name: input.name,
      slug,
      description: input.description,
      ownerId: userId,
      members: {
        create: {
          userId,
          role: WorkspaceRole.OWNER
        }
      }
    }
  });

  return workspace;
}

export async function listWorkspaces(userId: string) {
  const memberships = await prisma.workspaceMember.findMany({
    where: {
      userId,
      status: "active"
    },
    include: {
      workspace: true
    },
    orderBy: {
      joinedAt: "asc"
    }
  });

  return memberships.map((membership) => ({
    id: membership.workspace.id,
    name: membership.workspace.name,
    slug: membership.workspace.slug,
    description: membership.workspace.description,
    role: membership.role
  }));
}

export async function getWorkspace(workspaceId: string, userId: string) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId
      }
    },
    include: {
      workspace: true
    }
  });

  if (!membership) {
    throw new ApiError(404, "INVALID_WORKSPACE", "Workspace not found");
  }

  return {
    workspace: membership.workspace,
    memberRole: membership.role
  };
}

export async function listWorkspaceMembers(workspaceId: string) {
  return prisma.workspaceMember.findMany({
    where: { workspaceId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          avatarUrl: true
        }
      }
    },
    orderBy: {
      joinedAt: "asc"
    }
  });
}

export async function inviteWorkspaceMember(
  workspaceId: string,
  invitedBy: string,
  input: { email: string; role: WorkspaceRole }
) {
  const existing = await prisma.invitation.findFirst({
    where: {
      workspaceId,
      email: input.email,
      status: "PENDING",
      expiresAt: { gt: new Date() }
    }
  });

  if (existing) {
    throw new ApiError(409, "INVALID_INVITE", "An active invitation already exists for this email");
  }

  const rawToken = buildDemoInviteToken();
  const invitation = await prisma.invitation.create({
    data: {
      workspaceId,
      invitedBy,
      email: input.email,
      role: input.role,
      tokenHash: sha256(rawToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    }
  });

  return {
    ...invitation,
    demoInviteToken: rawToken
  };
}

export async function removeWorkspaceMember(workspaceId: string, userId: string) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId
      }
    }
  });

  if (!membership) {
    throw new ApiError(404, "MEMBER_NOT_FOUND", "Workspace member not found");
  }

  if (membership.role === WorkspaceRole.OWNER) {
    throw new ApiError(403, "MISSING_PERMISSIONS", "Workspace owner cannot be removed");
  }

  await prisma.workspaceMember.delete({
    where: { id: membership.id }
  });
}

export async function updateWorkspaceMemberRole(
  workspaceId: string,
  userId: string,
  role: WorkspaceRole
) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId
      }
    }
  });

  if (!membership) {
    throw new ApiError(404, "MEMBER_NOT_FOUND", "Workspace member not found");
  }

  if (membership.role === WorkspaceRole.OWNER) {
    throw new ApiError(403, "CANNOT_CHANGE_OWNER", "Workspace owner role cannot be changed");
  }

  return prisma.workspaceMember.update({
    where: { id: membership.id },
    data: { role }
  });
}

export async function updateWorkspaceSettings(workspaceId: string, settings: Record<string, unknown>) {
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace) {
    throw new ApiError(404, "INVALID_WORKSPACE", "Workspace not found");
  }

  return prisma.workspace.update({
    where: { id: workspaceId },
    data: {
      settings: {
        ...(workspace.settings as Record<string, unknown>),
        ...settings
      } as Prisma.InputJsonValue
    }
  });
}

export async function updateWorkspaceMemberStatus(workspaceId: string, userId: string, status: "active" | "suspended") {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId
      }
    }
  });

  if (!membership) {
    throw new ApiError(404, "MEMBER_NOT_FOUND", "Workspace member not found");
  }

  if (membership.role === WorkspaceRole.OWNER) {
    throw new ApiError(403, "MISSING_PERMISSIONS", "Workspace owner cannot be suspended");
  }

  return prisma.workspaceMember.update({
    where: { id: membership.id },
    data: { status }
  });
}
