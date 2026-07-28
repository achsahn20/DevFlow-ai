import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { TaskStatus } from "@devflow-ai/shared";
import { SortableTaskCard } from "./SortableTaskCard";

interface KanbanColumnProps {
  id: TaskStatus;
  title: string;
  tasks: Array<{
    id: string;
    title: string;
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    dueAt?: string | null;
    aiGenerated?: boolean;
    assignee?: { fullName?: string | null } | null;
    comments?: Array<{ id: string }>;
  }>;
}

export function KanbanColumn({ id, title, tasks }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div className="glass-panel min-h-[420px] p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold text-white">{title}</h3>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-slate-300">{tasks.length}</span>
      </div>
      <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="space-y-3">
          {tasks.map((task) => (
            <SortableTaskCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
