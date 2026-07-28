import { api } from "./api";
import type { WorkspaceAnalytics } from "../types/ui";

export async function getWorkspaceAnalytics(workspaceId: string, projectId?: string) {
  const response = await api.get(`/workspaces/${workspaceId}/analytics`, {
    params: { projectId }
  });
  return response.data.data as WorkspaceAnalytics;
}

export async function getOverdueTasks(workspaceId: string, projectId?: string) {
  const response = await api.get(`/workspaces/${workspaceId}/tasks/overdue`, {
    params: { projectId }
  });
  return response.data.data.items;
}

export async function getCompletedTasks(workspaceId: string, range = 7) {
  const response = await api.get(`/workspaces/${workspaceId}/tasks/completed`, {
    params: { range }
  });
  return response.data.data.items;
}

export async function getBugsFound(workspaceId: string, projectId?: string) {
  const response = await api.get(`/workspaces/${workspaceId}/bugs-found`, {
    params: { projectId }
  });
  return response.data.data;
}
