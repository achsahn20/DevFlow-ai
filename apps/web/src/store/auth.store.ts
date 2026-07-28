import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthUser, WorkspaceSummary } from "@devflow-ai/shared";

interface AuthStoreState {
  token: string | null;
  user: AuthUser | null;
  workspaces: WorkspaceSummary[];
  setSession: (payload: { token: string; user: AuthUser; workspaces?: WorkspaceSummary[] }) => void;
  setWorkspaces: (workspaces: WorkspaceSummary[]) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthStoreState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      workspaces: [],
      setSession: ({ token, user, workspaces }) =>
        set((state) => ({
          token,
          user,
          workspaces: workspaces ?? state.workspaces
        })),
      setWorkspaces: (workspaces) => set({ workspaces }),
      clearSession: () => set({ token: null, user: null, workspaces: [] })
    }),
    {
      name: "devflow-auth"
    }
  )
);
