import type { AuthUser, WorkspaceSummary } from "@devflow-ai/shared";
import { api } from "./api";

interface AuthPayload {
  user: AuthUser;
  accessToken: string;
}

export async function signup(input: { fullName: string; email: string; password: string }) {
  const response = await api.post("/auth/signup", input);
  return response.data.data as AuthPayload;
}

export async function login(input: { email: string; password: string }) {
  const response = await api.post("/auth/login", input);
  return response.data.data as AuthPayload;
}

export async function logout() {
  await api.post("/auth/logout");
}

export async function fetchCurrentUser() {
  const response = await api.get("/auth/me");
  return response.data.data as { user: AuthUser; workspaces: WorkspaceSummary[] };
}
