import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { generateTasksFromNotes } from "../services/ai.api";
import { createTask } from "../services/task.api";

export function AITaskGeneratorPage() {
  const { workspaceId = "", projectId = "" } = useParams();
  const [notes, setNotes] = useState("- build JWT auth\n- create kanban board\n- invite teammates\n- add AI code review");
  const [generatedTasks, setGeneratedTasks] = useState<any[]>([]);

  const generateMutation = useMutation({
    mutationFn: () => generateTasksFromNotes({ workspaceId, projectId: projectId || undefined, notes }),
    onSuccess: (data) => setGeneratedTasks(data.tasks)
  });

  const importMutation = useMutation({
    mutationFn: async () => {
      for (const task of generatedTasks) {
        await createTask(projectId, {
          title: task.title,
          description: task.description,
          priority: task.priority,
          category: task.category
        });
      }
    }
  });

  return (
    <div className="page-shell grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="glass-panel space-y-4 p-6">
        <div>
          <h1 className="text-3xl font-semibold text-white">AI task generator</h1>
          <p className="mt-2 text-slate-300">Turn raw meeting notes, Slack dumps, or founder requests into structured delivery tasks.</p>
        </div>
        <textarea className="min-h-[420px] w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3" value={notes} onChange={(event) => setNotes(event.target.value)} />
        <button onClick={() => generateMutation.mutate()} className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950">
          Generate tasks
        </button>
      </div>

      <div className="glass-panel p-6">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Structured backlog</h2>
          {projectId ? (
            <button onClick={() => importMutation.mutate()} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white">
              Import into project
            </button>
          ) : null}
        </div>
        <div className="mt-5 space-y-3">
          {generatedTasks.map((task) => (
            <div key={task.title} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-white">{task.title}</p>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-slate-300">{task.priority}</span>
              </div>
              <p className="mt-3 text-sm text-slate-300">{task.description}</p>
              <p className="mt-3 text-xs uppercase tracking-[0.2em] text-cyan-300">{task.category}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
