"use client";

import { Calendar, CheckCircle2, Edit3, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Task } from "@/types/planner";
import { formatDate } from "@/utils/format";

export function TaskCard({
  task,
  onEdit,
  onComplete,
  draggable,
  onDragStart
}: {
  task: Task;
  onEdit: () => void;
  onComplete: () => void;
  draggable?: boolean;
  onDragStart?: () => void;
}) {
  return (
    <article
      draggable={draggable}
      onDragStart={onDragStart}
      className="rounded-card border border-white/70 bg-ivory p-4 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            <StatusBadge tone={task.type === "casamento" ? "rose" : "sage"}>
              {task.type === "casamento" ? "Casamento" : "Casa"}
            </StatusBadge>
            <StatusBadge tone={task.priority === "Urgente" ? "rose" : "gold"}>
              {task.priority}
            </StatusBadge>
          </div>
          <h3 className="text-base font-bold leading-snug text-ink">{task.title}</h3>
        </div>
        {draggable ? <GripVertical className="h-5 w-5 text-muted" /> : null}
      </div>
      <p className="mt-2 text-sm leading-6 text-muted">{task.description}</p>
      <div className="mt-4 grid gap-2 text-xs font-semibold text-muted">
        <span>{task.category}</span>
        <span>{task.responsible}</span>
        <span className="inline-flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          {formatDate(task.dueDate)}
        </span>
      </div>
      {task.notes ? (
        <p className="mt-4 rounded-card bg-linen p-3 text-sm leading-6 text-cocoa">
          {task.notes}
        </p>
      ) : null}
      <div className="mt-4 grid grid-cols-2 gap-2 [&>button]:px-2">
        <Button
          variant="secondary"
          onClick={onEdit}
          icon={<Edit3 className="h-4 w-4" />}
        >
          Editar
        </Button>
        <Button
          variant={task.status === "Concluído" ? "ghost" : "primary"}
          onClick={onComplete}
          icon={<CheckCircle2 className="h-4 w-4" />}
        >
          {task.status === "Concluído" ? "Concluída" : "Concluir"}
        </Button>
      </div>
    </article>
  );
}
