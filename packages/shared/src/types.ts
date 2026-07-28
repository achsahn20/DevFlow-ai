import type {
  aiJobStatuses,
  inviteStatuses,
  notificationTypes,
  projectStatuses,
  taskPriorities,
  taskStatuses,
  workspaceRoles
} from "./constants.js";

export type WorkspaceRole = (typeof workspaceRoles)[number];
export type ProjectStatus = (typeof projectStatuses)[number];
export type TaskStatus = (typeof taskStatuses)[number];
export type TaskPriority = (typeof taskPriorities)[number];
export type InviteStatus = (typeof inviteStatuses)[number];
export type AiJobStatus = (typeof aiJobStatuses)[number];
export type NotificationType = (typeof notificationTypes)[number];

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
}

export interface WorkspaceSummary {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  role: WorkspaceRole;
}

export interface ProjectSummary {
  id: string;
  workspaceId: string;
  name: string;
  key: string;
  description?: string | null;
  status: ProjectStatus;
  startDate?: string | null;
  endDate?: string | null;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
