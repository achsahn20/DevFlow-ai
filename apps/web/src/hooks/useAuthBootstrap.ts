import { useEffect } from "react";
import { fetchCurrentUser } from "../services/auth.api";
import { useAuthStore } from "../store/auth.store";

export function useAuthBootstrap() {
  const token = useAuthStore((state) => state.token);
  const setSession = useAuthStore((state) => state.setSession);
  const setWorkspaces = useAuthStore((state) => state.setWorkspaces);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    if (!token) {
      return;
    }

    void fetchCurrentUser()
      .then((result) => {
        setSession({ token, user: result.user });
        setWorkspaces(result.workspaces);
      })
      .catch(() => {
        clearSession();
      });
  }, [clearSession, setSession, setWorkspaces, token]);
}
