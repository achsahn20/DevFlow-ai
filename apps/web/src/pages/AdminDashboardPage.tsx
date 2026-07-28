import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getBugsFound, getWorkspaceAnalytics } from "../services/analytics.api";
import { StatCard } from "../components/StatCard";

export function AdminDashboardPage() {
  const { workspaceId = "" } = useParams();
  const analyticsQuery = useQuery({
    queryKey: ["admin-analytics", workspaceId],
    queryFn: () => getWorkspaceAnalytics(workspaceId),
    enabled: Boolean(workspaceId)
  });
  const bugsQuery = useQuery({
    queryKey: ["bugs-found", workspaceId],
    queryFn: () => getBugsFound(workspaceId),
    enabled: Boolean(workspaceId)
  });

  return (
    <div className="page-shell space-y-6">
      <div>
        <h1 className="text-4xl font-semibold text-white">Admin overview</h1>
        <p className="mt-2 text-slate-300">Operational visibility into delivery health, AI findings, and workspace load.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <StatCard label="Projects" value={analyticsQuery.data?.counts.projects ?? 0} />
        <StatCard label="Total tasks" value={analyticsQuery.data?.counts.totalTasks ?? 0} />
        <StatCard label="Completed" value={analyticsQuery.data?.counts.completedTasks ?? 0} />
        <StatCard label="Overdue" value={analyticsQuery.data?.counts.overdueTasks ?? 0} />
        <StatCard label="AI bugs found" value={bugsQuery.data?.summary.totalBugs ?? 0} />
      </div>

      <div className="glass-panel p-6">
        <h2 className="section-title">Recent AI findings</h2>
        <div className="mt-5 space-y-3">
          {(bugsQuery.data?.items ?? []).map((review: any) => (
            <div key={review.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium text-white">{review.language.toUpperCase()} review</p>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-slate-300">
                  Severity {review.severityScore ?? "-"}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-300">{review.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
