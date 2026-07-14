"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarHeart,
  CheckCircle2,
  ClipboardList,
  Heart,
  Images,
  Plus
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { WeddingCategoryFormModal } from "@/components/casamento/wedding-category-form-modal";
import { usePlanner } from "@/components/layout/planner-provider";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/ui/countdown";
import { MetricCard } from "@/components/ui/metric-card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/utils/format";

export default function WeddingPage() {
  const router = useRouter();
  const { data } = usePlanner();
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  const progress = useMemo(
    () =>
      Math.round(
        data.weddingCategories.reduce((total, item) => total + item.progress, 0) /
          data.weddingCategories.length
      ),
    [data.weddingCategories]
  );

  const plannedBudget = data.budgetItems
    .filter((item) => item.type === "casamento")
    .reduce((total, item) => total + item.estimatedValue, 0);

  return (
    <AppShell>
      <div className="grid gap-7">
        <PageHeader
          eyebrow="Nosso casamento"
          title="Cada decisão deixa o sim mais perto"
          description="Uma visão romântica e organizada das categorias, fornecedores, inspirações e tarefas do grande dia."
          actions={
            <Button
              onClick={() => setCategoryModalOpen(true)}
              icon={<Plus className="h-4 w-4" />}
            >
              Nova categoria
            </Button>
          }
        />

        <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              <MetricCard
                icon={CalendarHeart}
                label="Data prevista"
                value={data.settings.weddingDate ? formatDate(data.settings.weddingDate) : data.settings.weddingYear}
                detail={data.settings.weddingDate ? "Contagem ativa" : "Dia e mês a definir"}
              />
              <MetricCard
                icon={Images}
                label="Inspirações"
                value={
                  data.inspirations.filter((item) => item.type === "casamento")
                    .length
                }
              />
              <MetricCard
                icon={ClipboardList}
                label="Tarefas"
                value={data.tasks.filter((task) => task.type === "casamento").length}
              />
              <MetricCard
                icon={CheckCircle2}
                label="Orçamento"
                value={
                  data.settings.showValues
                    ? formatCurrency(plannedBudget, data.settings.currency)
                    : "••••••"
                }
              />
            </div>
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm font-semibold text-muted">
                <span>Progresso geral do casamento</span>
                <span>{progress}%</span>
              </div>
              <ProgressBar value={progress} />
            </div>
          </div>
          <Countdown
            targetDate={data.settings.weddingDate}
            onDefineDate={() => router.push("/configuracoes")}
          />
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.weddingCategories.map((category) => {
            const ideas = data.inspirations.filter(
              (item) => item.categoryId === category.id
            ).length;
            const tasks = data.tasks.filter(
              (task) => task.category === category.name
            ).length;

            return (
              <article
                key={category.id}
                className="overflow-hidden rounded-card border border-white/70 bg-ivory shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <div className="relative h-48 sm:h-56">
                  <img
                    src={category.coverImage}
                    alt={category.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <StatusBadge tone="gold">{category.status}</StatusBadge>
                    <h2 className="mt-2 font-heading text-2xl font-semibold leading-tight text-white sm:text-3xl">
                      {category.name}
                    </h2>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-sm leading-6 text-muted">
                    {category.description}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-card bg-linen p-3">
                      <Images className="mb-2 h-4 w-4 text-gold" />
                      <strong className="text-ink">{ideas}</strong>
                      <p className="text-xs text-muted">ideias</p>
                    </div>
                    <div className="rounded-card bg-linen p-3">
                      <ClipboardList className="mb-2 h-4 w-4 text-gold" />
                      <strong className="text-ink">{tasks}</strong>
                      <p className="text-xs text-muted">tarefas</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="mb-2 flex justify-between text-xs font-semibold text-muted">
                      <span>Progresso</span>
                      <span>{category.progress}%</span>
                    </div>
                    <ProgressBar value={category.progress} />
                  </div>
                  <Button
                    className="mt-4 w-full"
                    variant="secondary"
                    onClick={() => router.push(`/casamento/${category.slug}`)}
                    icon={<Heart className="h-4 w-4" />}
                  >
                    Abrir categoria
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      </div>
      <WeddingCategoryFormModal
        open={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
      />
    </AppShell>
  );
}
