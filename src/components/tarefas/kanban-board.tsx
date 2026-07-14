"use client";

import { useState } from "react";
import { TaskCard } from "@/components/tarefas/task-card";
import { usePlanner } from "@/components/layout/planner-provider";
import type { Task, TaskStatus } from "@/types/planner";
import { cn } from "@/lib/cn";

const columns: TaskStatus[] = [
  "Ideias",
  "Para pesquisar",
  "Em andamento",
  "Aguardando decisão",
  "Concluído"
];

export function KanbanBoard({
  tasks,
  onEdit
}: {
  tasks: Task[];
  onEdit: (task: Task) => void;
}) {
  const { moveTask } = usePlanner();
  const [draggedTask, setDraggedTask] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column);

        return (
          <section
            key={column}
            onDragOver={(event) => {
              event.preventDefault();
              setOverColumn(column);
            }}
            onDragLeave={() => setOverColumn(null)}
            onDrop={() => {
              if (draggedTask) {
                moveTask(draggedTask, column);
              }
              setDraggedTask(null);
              setOverColumn(null);
            }}
            className={cn(
              "min-h-40 rounded-card border border-cocoa/10 bg-linen/70 p-3 sm:min-h-64",
              overColumn === column && "border-gold bg-gold/10"
            )}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-ink">{column}</h2>
              <span className="rounded-card bg-ivory px-2 py-1 text-xs font-bold text-muted">
                {columnTasks.length}
              </span>
            </div>
            <div className="grid gap-3">
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  draggable
                  onDragStart={() => setDraggedTask(task.id)}
                  onEdit={() => onEdit(task)}
                  onComplete={() => moveTask(task.id, "Concluído")}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
