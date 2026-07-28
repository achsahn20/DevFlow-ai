import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { fetchCurrentUser, login } from "../services/auth.api";
import { useAuthStore } from "../store/auth.store";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((state) => state.setSession);
  const setWorkspaces = useAuthStore((state) => state.setWorkspaces);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    try {
      const result = await login(form);
      const current = await fetchCurrentUser();
      setSession({ token: result.accessToken, user: result.user, workspaces: current.workspaces });
      setWorkspaces(current.workspaces);

      const targetWorkspace = current.workspaces[0];
      navigate(location.state?.from?.pathname ?? (targetWorkspace ? `/app/${targetWorkspace.id}` : "/"));
    } catch (submitError: any) {
      setError(submitError?.response?.data?.error?.message ?? "Unable to sign in");
    }
  }

  return (
    <div className="page-shell flex min-h-screen items-center justify-center">
      <form onSubmit={handleSubmit} className="glass-panel w-full max-w-md space-y-5 p-8">
        <div>
          <h1 className="text-3xl font-semibold text-white">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to continue building with DevFlow AI.</p>
        </div>

        <input
          className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-white outline-none"
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
        />
        <input
          className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-white outline-none"
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
        />

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        <button className="w-full rounded-2xl bg-white px-4 py-3 font-medium text-slate-950">Sign in</button>

        <p className="text-sm text-slate-400">
          New here?{" "}
          <Link className="text-cyan-300" to="/signup">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}
