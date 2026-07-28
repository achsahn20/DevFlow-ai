import type { TaskPriority } from "@devflow-ai/shared";
import { CalendarClock, MessageSquare, Sparkles, UserCircle2 } from "lucide-react";
import { formatDate } from "../../utils/format";
import { cn } from "../../utils/cn";

const priorityStyles: Record<TaskPriority, string> = {
  LOW: "bg-slate-800 text-slate-200",
  MEDIUM: "bg-cyan-500/15 text-cyan-200",
  HIGH: "bg-amber-500/15 text-amber-200",
  URGENT: "bg-rose-500/20 text-rose-200"
};

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    priority: TaskPriority;
    dueAt?: string | null;
    aiGenerated?: boolean;
    assignee?: { fullName?: string | null } | null;
    comments?: Array<{ id: string }>;
  };
}

export function TaskCard({ task }: TaskCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium text-white">{task.title}</h3>
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", priorityStyles[task.priority])}>
          {task.priority}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1">
          <CalendarClock className="h-3.5 w-3.5" />
          {formatDate(task.dueAt)}
        </span>
        <span className="inline-flex items-center gap-1">
          <UserCircle2 className="h-3.5 w-3.5" />
          {task.assignee?.fullName ?? "Unassigned"}
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageSquare className="h-3.5 w-3.5" />
          {task.comments?.length ?? 0}
        </span>
        {task.aiGenerated ? (
          <span className="inline-flex items-center gap-1 text-lime-300">
            <Sparkles className="h-3.5 w-3.5" />
            AI
          </span>
        ) : null}
      </div>
    </div>
  );
}
