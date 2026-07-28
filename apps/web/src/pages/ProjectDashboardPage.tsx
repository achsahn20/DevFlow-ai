import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { getProjects } from "../services/project.api";
import { getTasks } from "../services/task.api";
import { summarizeProject } from "../services/ai.api";
import { StatCard } from "../components/StatCard";

export function ProjectDashboardPage() {
  const { workspaceId = "", projectId = "" } = useParams();

  const projectsQuery = useQuery({
    queryKey: ["projects", workspaceId],
    queryFn: () => getProjects(workspaceId),
    enabled: Boolean(workspaceId)
  });

  const project = (projectsQuery.data ?? []).find((item: any) => item.id === projectId);

  const tasksQuery = useQuery({
    queryKey: ["tasks", projectId],
    queryFn: () => getTasks(projectId),
    enabled: Boolean(projectId)
  });

  const summaryQuery = useQuery({
    queryKey: ["project-summary", projectId],
    queryFn: () => summarizeProject(projectId, { audience: "manager" }),
    enabled: Boolean(projectId)
  });

  const tasks = tasksQuery.data ?? [];

  return (
    <div className="page-shell space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">{project?.key ?? "PROJECT"}</p>
          <h1 className="mt-2 text-4xl font-semibold text-white">{project?.name ?? "Project dashboard"}</h1>
          <p className="mt-3 max-w-3xl text-slate-300">{project?.description ?? "No description yet."}</p>
        </div>
        <Link to={`/app/${workspaceId}/projects/${projectId}/board`} className="rounded-2xl bg-white px-5 py-3 font-medium text-slate-950">
          Open board
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total tasks" value={tasks.length} />
        <StatCard label="Done" value={tasks.filter((task: any) => task.status === "DONE").length} />
        <StatCard label="In review" value={tasks.filter((task: any) => task.status === "IN_REVIEW").length} />
        <StatCard label="Blocked" value={tasks.filter((task: any) => task.status === "BLOCKED").length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="glass-panel p-6">
          <h2 className="section-title">Recent tasks</h2>
          <div className="mt-5 space-y-3">
            {tasks.slice(0, 8).map((task: any) => (
              <Link key={task.id} to={`/app/${workspaceId}/tasks/${task.id}`} className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
                <div>
                  <p className="font-medium text-white">{task.title}</p>
                  <p className="text-sm text-slate-400">{task.status}</p>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-slate-300">{task.priority}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="section-title">AI status summary</h2>
          <p className="mt-4 text-sm uppercase tracking-[0.2em] text-cyan-300">{summaryQuery.data?.health ?? "yellow"}</p>
          <p className="mt-3 text-slate-200">{summaryQuery.data?.summary ?? "Generating status summary..."}</p>
          <div className="mt-5">
            <p className="mb-2 text-sm font-medium text-white">Next actions</p>
            <ul className="space-y-2 text-sm text-slate-300">
              {(summaryQuery.data?.nextActions ?? []).map((item: string) => (
                <li key={item} className="rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
