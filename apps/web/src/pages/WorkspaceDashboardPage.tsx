import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { createProject, getProjects } from "../services/project.api";
import { getWorkspaceAnalytics } from "../services/analytics.api";
import { StatCard } from "../components/StatCard";

export function WorkspaceDashboardPage() {
  const { workspaceId = "" } = useParams();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: "", key: "", description: "" });

  const analyticsQuery = useQuery({
    queryKey: ["analytics", workspaceId],
    queryFn: () => getWorkspaceAnalytics(workspaceId),
    enabled: Boolean(workspaceId)
  });

  const projectsQuery = useQuery({
    queryKey: ["projects", workspaceId],
    queryFn: () => getProjects(workspaceId),
    enabled: Boolean(workspaceId)
  });

  const createProjectMutation = useMutation({
    mutationFn: () => createProject(workspaceId, form),
    onSuccess: () => {
      setForm({ name: "", key: "", description: "" });
      void queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      void queryClient.invalidateQueries({ queryKey: ["analytics", workspaceId] });
    }
  });

  const counts = analyticsQuery.data?.counts;

  return (
    <div className="page-shell space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total tasks" value={counts?.totalTasks ?? 0} />
        <StatCard label="Completed" value={counts?.completedTasks ?? 0} />
        <StatCard label="Pending" value={counts?.pendingTasks ?? 0} />
        <StatCard label="Overdue" value={counts?.overdueTasks ?? 0} />
        <StatCard label="AI findings" value={counts?.bugsFound ?? 0} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="glass-panel p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="section-title">Projects</h2>
            <span className="text-sm text-slate-400">{projectsQuery.data?.length ?? 0} active project spaces</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {(projectsQuery.data ?? []).map((project: any) => (
              <Link
                key={project.id}
                to={`/app/${workspaceId}/projects/${project.id}/board`}
                className="rounded-2xl border border-white/10 bg-slate-950/40 p-5 transition hover:border-cyan-400/40"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-white">{project.name}</h3>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-slate-300">{project.key}</span>
                </div>
                <p className="mt-3 text-sm text-slate-400">{project.description || "No description yet."}</p>
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-cyan-300">{project.status}</p>
              </Link>
            ))}
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            createProjectMutation.mutate();
          }}
          className="glass-panel space-y-4 p-6"
        >
          <h2 className="section-title">Create project</h2>
          <input className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3" placeholder="Project name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          <input className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 uppercase" placeholder="Project key" value={form.key} onChange={(event) => setForm((current) => ({ ...current, key: event.target.value.toUpperCase() }))} />
          <textarea className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3" placeholder="Description" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
          <button className="w-full rounded-2xl bg-white px-4 py-3 font-medium text-slate-950">
            {createProjectMutation.isPending ? "Creating..." : "Create project"}
          </button>
        </form>
      </div>
    </div>
  );
}
