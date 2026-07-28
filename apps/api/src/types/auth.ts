import type { WorkspaceRole } from "@devflow-ai/shared";
import type { Request } from "express";

export interface AuthUser {
  id: string;
  email: string;
}

export interface WorkspaceContext {
  workspaceId: string;
  role: WorkspaceRole;
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthUser;
  workspaceContext?: WorkspaceContext;
}
