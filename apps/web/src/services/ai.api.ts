import { api } from "./api";

export async function generateTasksFromNotes(input: Record<string, unknown>) {
  const response = await api.post("/ai/tasks/from-notes", input);
  return response.data.data;
}

export async function reviewCode(input: Record<string, unknown>) {
  const response = await api.post("/ai/code-review", input);
  return response.data.data;
}

export async function suggestCode(input: Record<string, unknown>) {
  const response = await api.post("/ai/code-suggestions", input);
  return response.data.data;
}

export async function explainCode(input: Record<string, unknown>) {
  const response = await api.post("/ai/explain-code", input);
  return response.data.data;
}

export async function generateWeeklyReport(input: Record<string, unknown>) {
  const response = await api.post("/ai/weekly-reports", input);
  return response.data.data;
}

export async function summarizeProject(projectId: string, input: Record<string, unknown>) {
  const response = await api.post(`/ai/projects/${projectId}/status-summary`, input);
  return response.data.data;
}
