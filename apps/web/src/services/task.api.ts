import { api } from "./api";

export async function createTask(projectId: string, input: Record<string, unknown>) {
  const response = await api.post(`/projects/${projectId}/tasks`, input);
  return response.data.data.task;
}

export async function getTasks(projectId: string, params?: Record<string, unknown>) {
  const response = await api.get(`/projects/${projectId}/tasks`, { params });
  return response.data.data.items;
}

export async function getTask(taskId: string) {
  const response = await api.get(`/tasks/${taskId}`);
  return response.data.data.task;
}

export async function updateTask(taskId: string, input: Record<string, unknown>) {
  const response = await api.patch(`/tasks/${taskId}`, input);
  return response.data.data.task;
}

export async function changeTaskStatus(taskId: string, input: { status: string; position?: number }) {
  const response = await api.patch(`/tasks/${taskId}/status`, input);
  return response.data.data.task;
}

export async function assignTask(taskId: string, assigneeId: string | null) {
  const response = await api.patch(`/tasks/${taskId}/assignee`, { assigneeId });
  return response.data.data.task;
}

export async function addTaskComment(taskId: string, input: { body: string }) {
  const response = await api.post(`/tasks/${taskId}/comments`, input);
  return response.data.data.comment;
}

export async function getTaskActivity(taskId: string) {
  const response = await api.get(`/tasks/${taskId}/activity`);
  return response.data.data.items;
}
