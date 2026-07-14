"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ClipboardList, Images, Plus, WalletCards } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { usePlanner } from "@/components/layout/planner-provider";
import { InspirationCard } from "@/components/inspiracoes/inspiration-card";
import { InspirationFormModal } from "@/components/inspiracoes/inspiration-form-modal";
import { TaskCard } from "@/components/tarefas/task-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Inspiration } from "@/types/planner";
import { formatCurrency } from "@/utils/format";

export default function WeddingCategoryDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    data,
    toggleFavorite,
    markInspirationChosen,
    deleteInspiration,
    updateTask
  } = usePlanner();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Inspiration | null>(null);

  const category = data.weddingCategories.find(
    (item) => item.slug === params.slug
  );

  if (!category) {
    return (
      <AppShell>
        <EmptyState
          icon={Images}
          title="Categoria não encontrada"
          description="Essa categoria pode ter sido removida ou ainda não foi criada."
        />
      </AppShell>
    );
  }

  const inspirations = data.inspirations.filter(
    (item) => item.categoryId === category.id
  );
  const chosen = inspirations.find((item) => item.chosen);
  const tasks = data.tasks.filter((task) => task.category === category.name);

  return (
    <AppShell>
      <div className="grid gap-7">
        <Button
          variant="ghost"
          className="w-fit"
          onClick={() => router.push("/casamento")}
          icon={<ArrowLeft className="h-4 w-4" />}
        >
          Voltar ao casamento
        </Button>
        <PageHeader
          eyebrow="Detalhe da categoria"
          title={category.name}
          description={category.description}
          actions={
            <Button
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
              icon={<Plus className="h-4 w-4" />}
            >
              Adicionar inspiração
            </Button>
          }
        />

        <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <article className="overflow-hidden rounded-card border border-white/70 bg-ivory shadow-sm">
            <div className="relative h-60 sm:h-72">
              <img
                src={category.coverImage}
                alt={category.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-3 sm:bottom-5 sm:left-5 sm:right-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4">
                <div>
                  <StatusBadge tone="gold">{category.status}</StatusBadge>
                  <h2 className="mt-2 font-heading text-3xl font-semibold text-white sm:text-4xl">
                    {category.progress}% planejado
                  </h2>
                </div>
                <div className="rounded-card bg-white/15 p-3 text-white backdrop-blur sm:p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-gold">
                    Orçamento estimado
                  </p>
                  <p className="font-heading text-2xl font-semibold sm:text-3xl">
                    {data.settings.showValues
                      ? formatCurrency(
                          category.budgetEstimated,
                          data.settings.currency
                        )
                      : "••••••"}
                  </p>
                </div>
              </div>
            </div>
            <div className="p-5">
              <ProgressBar value={category.progress} />
              <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-4">
                <div className="rounded-card bg-linen p-3 sm:p-4">
                  <Images className="mb-2 h-5 w-5 text-gold" />
                  <p className="font-heading text-2xl font-semibold text-ink sm:text-3xl">
                    {inspirations.length}
                  </p>
                  <p className="text-sm text-muted">inspirações</p>
                </div>
                <div className="rounded-card bg-linen p-3 sm:p-4">
                  <ClipboardList className="mb-2 h-5 w-5 text-gold" />
                  <p className="font-heading text-2xl font-semibold text-ink sm:text-3xl">
                    {tasks.length}
                  </p>
                  <p className="text-sm text-muted">tarefas</p>
                </div>
                <div className="rounded-card bg-linen p-3 sm:p-4">
                  <WalletCards className="mb-2 h-5 w-5 text-gold" />
                  <p className="font-heading text-2xl font-semibold text-ink sm:text-3xl">
                    {category.vendors.length}
                  </p>
                  <p className="text-sm text-muted">fornecedores</p>
                </div>
              </div>
            </div>
          </article>

          <aside className="grid gap-4">
            <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
              <h2 className="font-heading text-3xl font-semibold text-ink">
                Escolha atual
              </h2>
              {chosen ? (
                <div className="mt-4">
                  <img
                    src={chosen.imageUrl}
                    alt={chosen.title}
                    className="h-52 w-full rounded-card object-cover"
                  />
                  <h3 className="mt-3 font-semibold text-ink">{chosen.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    {chosen.notes || chosen.description}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm leading-6 text-muted">
                  Ainda não existe uma escolha oficial para esta categoria.
                </p>
              )}
            </section>
            <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
              <h2 className="font-heading text-3xl font-semibold text-ink">
                Fornecedores pesquisados
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {category.vendors.length > 0 ? (
                  category.vendors.map((vendor) => (
                    <StatusBadge key={vendor} tone="sage">
                      {vendor}
                    </StatusBadge>
                  ))
                ) : (
                  <p className="text-sm text-muted">
                    Nenhum fornecedor registrado ainda.
                  </p>
                )}
              </div>
              <p className="mt-4 rounded-card bg-linen p-3 text-sm leading-6 text-cocoa">
                {category.notes}
              </p>
            </section>
          </aside>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
              Galeria de inspirações
            </h2>
          </div>
          {inspirations.length > 0 ? (
            <div className="masonry">
              {inspirations.map((inspiration) => (
                <InspirationCard
                  key={inspiration.id}
                  inspiration={inspiration}
                  categoryLabel={category.name}
                  onFavorite={() => toggleFavorite(inspiration.id)}
                  onChoose={() => markInspirationChosen(inspiration.id)}
                  onEdit={() => {
                    setEditing(inspiration);
                    setModalOpen(true);
                  }}
                  onDelete={() => {
                    if (window.confirm("Excluir esta inspiração?")) {
                      deleteInspiration(inspiration.id);
                    }
                  }}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Images}
              title="Nenhuma inspiração nesta categoria"
              description="Adicione a primeira referência para começar o mural."
            />
          )}
        </section>

        <section>
          <h2 className="mb-4 font-heading text-3xl font-semibold text-ink sm:text-4xl">
            Tarefas relacionadas
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => router.push("/tarefas")}
                onComplete={() => updateTask(task.id, { status: "Concluído" })}
              />
            ))}
          </div>
        </section>
      </div>
      <InspirationFormModal
        open={modalOpen}
        inspiration={editing}
        defaultType="casamento"
        defaultCategoryId={category.id}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      />
    </AppShell>
  );
}
