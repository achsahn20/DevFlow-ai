import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { getProjects } from "../services/project.api";

export function ProjectsIndexPage() {
  const { workspaceId = "" } = useParams();
  const projectsQuery = useQuery({
    queryKey: ["projects", workspaceId],
    queryFn: () => getProjects(workspaceId),
    enabled: Boolean(workspaceId)
  });

  return (
    <div className="page-shell">
      <div className="mb-6">
        <h1 className="text-4xl font-semibold text-white">Projects</h1>
        <p className="mt-2 text-slate-300">Open a project board, review its status, or launch AI-assisted planning flows.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(projectsQuery.data ?? []).map((project: any) => (
          <div key={project.id} className="glass-panel p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-white">{project.name}</h2>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-slate-300">{project.key}</span>
            </div>
            <p className="mt-3 text-sm text-slate-400">{project.description || "No description yet."}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to={`/app/${workspaceId}/projects/${project.id}`} className="rounded-2xl bg-white px-4 py-2 text-sm font-medium text-slate-950">
                Overview
              </Link>
              <Link to={`/app/${workspaceId}/projects/${project.id}/board`} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
                Board
              </Link>
              <Link to={`/app/${workspaceId}/ai/task-generator/${project.id}`} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
                AI tasks
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
