import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { addTaskComment, getTask, getTaskActivity, updateTask } from "../services/task.api";
import { formatDate } from "../utils/format";

export function TaskDetailPage() {
  const { taskId = "" } = useParams();
  const queryClient = useQueryClient();
  const [commentBody, setCommentBody] = useState("");

  const taskQuery = useQuery({
    queryKey: ["task", taskId],
    queryFn: () => getTask(taskId),
    enabled: Boolean(taskId)
  });

  const activityQuery = useQuery({
    queryKey: ["task-activity", taskId],
    queryFn: () => getTaskActivity(taskId),
    enabled: Boolean(taskId)
  });

  const updateTaskMutation = useMutation({
    mutationFn: (input: Record<string, unknown>) => updateTask(taskId, input),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["task", taskId] })
  });

  const addCommentMutation = useMutation({
    mutationFn: () => addTaskComment(taskId, { body: commentBody }),
    onSuccess: () => {
      setCommentBody("");
      void queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      void queryClient.invalidateQueries({ queryKey: ["task-activity", taskId] });
    }
  });

  const task = taskQuery.data;

  return (
    <div className="page-shell grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <div className="space-y-6">
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">
                Task #{task?.taskNumber ?? "--"} · {task?.status ?? "Loading"}
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-white">{task?.title ?? "Loading task..."}</h1>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-200">{task?.priority ?? "MEDIUM"}</span>
          </div>

          <textarea
            className="mt-6 min-h-40 w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-slate-100"
            value={task?.description ?? ""}
            onChange={(event) =>
              updateTaskMutation.mutate({
                description: event.target.value
              })
            }
          />

          <div className="mt-4 grid gap-3 md:grid-cols-3 text-sm text-slate-300">
            <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <p className="text-slate-400">Assignee</p>
              <p className="mt-2 font-medium text-white">{task?.assignee?.fullName ?? "Unassigned"}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <p className="text-slate-400">Due date</p>
              <p className="mt-2 font-medium text-white">{formatDate(task?.dueAt)}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <p className="text-slate-400">Reporter</p>
              <p className="mt-2 font-medium text-white">{task?.reporter?.fullName ?? "Unknown"}</p>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6">
          <h2 className="section-title">Comments</h2>
          <div className="mt-5 space-y-4">
            {(task?.comments ?? []).map((comment: any) => (
              <div key={comment.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-white">{comment.author.fullName}</p>
                  <p className="text-xs text-slate-500">{formatDate(comment.createdAt)}</p>
                </div>
                <p className="mt-3 text-sm text-slate-300">{comment.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-3">
            <textarea className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3" placeholder="Add a comment..." value={commentBody} onChange={(event) => setCommentBody(event.target.value)} />
            <button onClick={() => addCommentMutation.mutate()} className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950">
              Add comment
            </button>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6">
        <h2 className="section-title">Activity timeline</h2>
        <div className="mt-5 space-y-3">
          {(activityQuery.data ?? []).map((entry: any) => (
            <div key={entry.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
              <p className="font-medium text-white">{entry.action}</p>
              <p className="mt-2 text-sm text-slate-300">{entry.actor?.fullName ?? "System"}</p>
              <p className="mt-2 text-xs text-slate-500">{formatDate(entry.createdAt)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
