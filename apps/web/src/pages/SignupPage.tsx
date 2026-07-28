import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../services/auth.api";
import { createWorkspace } from "../services/workspace.api";
import { useAuthStore } from "../store/auth.store";

export function SignupPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const setWorkspaces = useAuthStore((state) => state.setWorkspaces);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    workspaceName: ""
  });
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    try {
      const result = await signup({
        fullName: form.fullName,
        email: form.email,
        password: form.password
      });

      setSession({ token: result.accessToken, user: result.user, workspaces: [] });

      const workspace = await createWorkspace({
        name: form.workspaceName || `${form.fullName.split(" ")[0]}'s Workspace`
      });

      const workspaces = [
        {
          id: workspace.id,
          name: workspace.name,
          slug: workspace.slug,
          description: workspace.description,
          role: "OWNER" as const
        }
      ];

      setWorkspaces(workspaces);
      setSession({ token: result.accessToken, user: result.user, workspaces });
      navigate(`/app/${workspace.id}`);
    } catch (submitError: any) {
      setError(submitError?.response?.data?.error?.message ?? "Unable to create account");
    }
  }

  return (
    <div className="page-shell flex min-h-screen items-center justify-center">
      <form onSubmit={handleSubmit} className="glass-panel w-full max-w-lg space-y-5 p-8">
        <div>
          <h1 className="text-3xl font-semibold text-white">Build your workspace</h1>
          <p className="mt-2 text-sm text-slate-400">Create your account and launch a production-style engineering workspace.</p>
        </div>

        {["fullName", "email", "workspaceName", "password"].map((field) => (
          <input
            key={field}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-white outline-none"
            placeholder={
              field === "fullName"
                ? "Full name"
                : field === "workspaceName"
                  ? "Workspace name"
                  : field === "email"
                    ? "Email"
                    : "Password"
            }
            type={field === "password" ? "password" : field === "email" ? "email" : "text"}
            value={form[field as keyof typeof form]}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                [field]: event.target.value
              }))
            }
          />
        ))}

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        <button className="w-full rounded-2xl bg-white px-4 py-3 font-medium text-slate-950">Create account</button>

        <p className="text-sm text-slate-400">
          Already have an account?{" "}
          <Link className="text-cyan-300" to="/login">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
