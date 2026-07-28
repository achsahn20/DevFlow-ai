import { useMemo } from "react";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import type { TaskStatus } from "@devflow-ai/shared";
import { changeTaskStatus, getTasks } from "../services/task.api";
import { KanbanColumn } from "../components/kanban/KanbanColumn";

const columns: Array<{ id: TaskStatus; title: string }> = [
  { id: "TODO", title: "To Do" },
  { id: "IN_PROGRESS", title: "In Progress" },
  { id: "IN_REVIEW", title: "In Review" },
  { id: "DONE", title: "Done" },
  { id: "BLOCKED", title: "Blocked" }
];

export function KanbanBoardPage() {
  const { workspaceId = "", projectId = "" } = useParams();
  const queryClient = useQueryClient();
  const tasksQuery = useQuery({
    queryKey: ["tasks", projectId],
    queryFn: () => getTasks(projectId),
    enabled: Boolean(projectId)
  });

  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) => changeTaskStatus(taskId, { status }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["tasks", projectId] })
  });

  const groupedTasks = useMemo(() => {
    const base = Object.fromEntries(columns.map((column) => [column.id, [] as any[]])) as Record<TaskStatus, any[]>;
    for (const task of tasksQuery.data ?? []) {
      base[task.status as TaskStatus].push(task);
    }
    return base;
  }, [tasksQuery.data]);

  function handleDragEnd(event: DragEndEvent) {
    const taskId = String(event.active.id);
    const status = String(event.over?.id || "") as TaskStatus;
    if (!status || !columns.some((column) => column.id === status)) {
      return;
    }
    statusMutation.mutate({ taskId, status });
  }

  return (
    <div className="page-shell space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold text-white">Kanban board</h1>
          <p className="mt-2 text-slate-300">Drag work across delivery states and keep project flow visible.</p>
        </div>
        <Link to={`/app/${workspaceId}/projects/${projectId}`} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white">
          Project summary
        </Link>
      </div>

      <DndContext onDragEnd={handleDragEnd}>
        <div className="grid gap-4 xl:grid-cols-5">
          {columns.map((column) => (
            <KanbanColumn key={column.id} id={column.id} title={column.title} tasks={groupedTasks[column.id]} />
          ))}
        </div>
      </DndContext>
    </div>
  );
}
