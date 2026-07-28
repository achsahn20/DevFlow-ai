import { api } from "./api";

export async function createWorkspace(input: { name: string; slug?: string; description?: string }) {
  const response = await api.post("/workspaces", input);
  return response.data.data.workspace;
}

export async function getWorkspace(workspaceId: string) {
  const response = await api.get(`/workspaces/${workspaceId}`);
  return response.data.data;
}

export async function getWorkspaceMembers(workspaceId: string) {
  const response = await api.get(`/workspaces/${workspaceId}/members`);
  return response.data.data.items;
}

export async function inviteWorkspaceMember(workspaceId: string, input: { email: string; role: string }) {
  const response = await api.post(`/workspaces/${workspaceId}/invitations`, input);
  return response.data.data.invitation;
}

export async function updateWorkspaceSettings(workspaceId: string, input: Record<string, unknown>) {
  const response = await api.patch(`/workspaces/${workspaceId}/settings`, input);
  return response.data.data.workspace;
}
