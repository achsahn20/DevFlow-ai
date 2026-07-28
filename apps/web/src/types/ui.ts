import type { AuthUser, ProjectSummary, WorkspaceSummary } from "@devflow-ai/shared";

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
  workspaces: WorkspaceSummary[];
}

export interface WorkspaceAnalytics {
  counts: {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    overdueTasks: number;
    bugsFound: number;
    projects: number;
  };
}

export interface ProjectWithSummary extends ProjectSummary {
  taskCount?: number;
}
