import { api } from "./api";

export async function createProject(
  workspaceId: string,
  input: { name: string; key: string; description?: string; startDate?: string; endDate?: string }
) {
  const response = await api.post(`/workspaces/${workspaceId}/projects`, input);
  return response.data.data.project;
}

export async function getProjects(workspaceId: string) {
  const response = await api.get(`/workspaces/${workspaceId}/projects`);
  return response.data.data.items;
}

export async function updateProject(projectId: string, input: Record<string, unknown>) {
  const response = await api.patch(`/projects/${projectId}`, input);
  return response.data.data.project;
}
