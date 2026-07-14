"use client";

import { useState } from "react";
import { Columns3, LayoutGrid, List, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { usePlanner } from "@/components/layout/planner-provider";
import { KanbanBoard } from "@/components/tarefas/kanban-board";
import { TaskCard } from "@/components/tarefas/task-card";
import { TaskFormModal } from "@/components/tarefas/task-form-modal";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Task } from "@/types/planner";
import { formatDate } from "@/utils/format";

type ViewMode = "lista" | "cards" | "kanban";

export default function TasksPage() {
  const { data, updateTask } = usePlanner();
  const [view, setView] = useState<ViewMode>("cards");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const sortedTasks = [...data.tasks].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate)
  );

  return (
    <AppShell>
      <div className="grid gap-7">
        <PageHeader
          eyebrow="Tarefas"
          title="Próximos passos para casamento e casa"
          description="Organize responsabilidades, prazos, prioridades e decisões em andamento."
          actions={
            <Button
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              icon={<Plus className="h-4 w-4" />}
            >
              Nova tarefa
            </Button>
          }
        />

        <section className="grid grid-cols-3 gap-2 rounded-card border border-white/70 bg-ivory p-2 shadow-sm sm:flex sm:flex-wrap sm:p-3">
          <Button
            variant={view === "lista" ? "primary" : "ghost"}
            onClick={() => setView("lista")}
            icon={<List className="h-4 w-4" />}
          >
            Lista
          </Button>
          <Button
            variant={view === "cards" ? "primary" : "ghost"}
            onClick={() => setView("cards")}
            icon={<LayoutGrid className="h-4 w-4" />}
          >
            Cards
          </Button>
          <Button
            variant={view === "kanban" ? "primary" : "ghost"}
            onClick={() => setView("kanban")}
            icon={<Columns3 className="h-4 w-4" />}
          >
            Kanban
          </Button>
        </section>

        {view === "kanban" ? (
          <KanbanBoard
            tasks={data.tasks}
            onEdit={(task) => {
              setEditing(task);
              setModalOpen(true);
            }}
          />
        ) : null}

        {view === "cards" ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sortedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => {
                  setEditing(task);
                  setModalOpen(true);
                }}
                onComplete={() => updateTask(task.id, { status: "Concluído" })}
              />
            ))}
          </section>
        ) : null}

        {view === "lista" ? (
          <section className="rounded-card border border-white/70 bg-ivory p-4 shadow-sm sm:p-5">
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-cocoa/10 text-muted">
                    <th className="py-3 pr-3">Tarefa</th>
                    <th className="py-3 pr-3">Categoria</th>
                    <th className="py-3 pr-3">Responsável</th>
                    <th className="py-3 pr-3">Prazo</th>
                    <th className="py-3 pr-3">Prioridade</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 pr-3">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTasks.map((task) => (
                    <tr key={task.id} className="border-b border-cocoa/10">
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-ink">{task.title}</p>
                        <p className="text-xs text-muted">{task.description}</p>
                      </td>
                      <td className="py-3 pr-3">{task.category}</td>
                      <td className="py-3 pr-3">{task.responsible}</td>
                      <td className="py-3 pr-3">{formatDate(task.dueDate)}</td>
                      <td className="py-3 pr-3">
                        <StatusBadge tone={task.priority === "Urgente" ? "rose" : "gold"}>
                          {task.priority}
                        </StatusBadge>
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge tone={task.status === "Concluído" ? "sage" : "neutral"}>
                          {task.status}
                        </StatusBadge>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            onClick={() => {
                              setEditing(task);
                              setModalOpen(true);
                            }}
                          >
                            Editar
                          </Button>
                          <Button
                            onClick={() =>
                              updateTask(task.id, { status: "Concluído" })
                            }
                          >
                            Concluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="grid gap-3 lg:hidden">
              {sortedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={() => {
                    setEditing(task);
                    setModalOpen(true);
                  }}
                  onComplete={() => updateTask(task.id, { status: "Concluído" })}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
      <TaskFormModal
        open={modalOpen}
        task={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      />
    </AppShell>
  );
}
