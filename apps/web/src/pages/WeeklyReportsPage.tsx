import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { generateWeeklyReport } from "../services/ai.api";

export function WeeklyReportsPage() {
  const { workspaceId = "", projectId = "" } = useParams();
  const today = new Date().toISOString().slice(0, 10);
  const [weekStart, setWeekStart] = useState(today);
  const [weekEnd, setWeekEnd] = useState(today);

  const reportMutation = useMutation({
    mutationFn: () => generateWeeklyReport({ workspaceId, projectId: projectId || undefined, weekStart, weekEnd })
  });

  return (
    <div className="page-shell grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="glass-panel space-y-4 p-6">
        <h1 className="text-3xl font-semibold text-white">Weekly reports</h1>
        <p className="text-slate-300">Generate stakeholder-friendly reports from live task and code review data.</p>
        <input className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3" type="date" value={weekStart} onChange={(event) => setWeekStart(event.target.value)} />
        <input className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3" type="date" value={weekEnd} onChange={(event) => setWeekEnd(event.target.value)} />
        <button onClick={() => reportMutation.mutate()} className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950">
          Generate report
        </button>
      </div>

      <div className="glass-panel p-6">
        <h2 className="section-title">Generated report</h2>
        <pre className="mt-5 overflow-x-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-slate-950/40 p-5 text-sm text-slate-200">
          {reportMutation.data?.report?.reportMarkdown ?? "No report generated yet."}
        </pre>
      </div>
    </div>
  );
}
