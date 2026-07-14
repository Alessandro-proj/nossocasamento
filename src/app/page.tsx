"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarHeart,
  CheckCircle2,
  ClipboardList,
  Heart,
  Home,
  Images,
  PiggyBank,
  Plus,
  Sparkles
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { usePlanner } from "@/components/layout/planner-provider";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/ui/countdown";
import { MetricCard } from "@/components/ui/metric-card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { DreamMode } from "@/components/presentation/dream-mode";
import { formatCurrency, formatDate } from "@/utils/format";

export default function HomePage() {
  const router = useRouter();
  const { data } = usePlanner();

  const metrics = useMemo(() => {
    const weddingInspirations = data.inspirations.filter(
      (item) => item.type === "casamento"
    );
    const homeInspirations = data.inspirations.filter((item) => item.type === "casa");
    const weddingTasks = data.tasks.filter((task) => task.type === "casamento");
    const doneWeddingTasks = weddingTasks.filter(
      (task) => task.status === "Concluído"
    ).length;
    const plannedWedding = data.budgetItems
      .filter((item) => item.type === "casamento")
      .reduce((total, item) => total + item.estimatedValue, 0);
    const pendingDecisions = data.weddingCategories.filter(
      (category) => !["Escolhido", "Contratado", "Concluído"].includes(category.status)
    ).length;
    const weddingProgress = Math.round(
      data.weddingCategories.reduce((total, item) => total + item.progress, 0) /
        data.weddingCategories.length
    );
    const homeProgress = Math.round(
      data.houseRooms.reduce((total, item) => total + item.progress, 0) /
        data.houseRooms.length
    );

    return {
      weddingInspirations: weddingInspirations.length,
      homeInspirations: homeInspirations.length,
      doneWeddingTasks,
      plannedWedding,
      pendingDecisions,
      weddingProgress,
      homeProgress,
      homeChoices: data.choices.filter((choice) => choice.type === "casa").length
    };
  }, [data]);

  const upcomingTasks = [...data.tasks]
    .filter((task) => task.status !== "Concluído")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);
  const recentInspirations = data.inspirations.slice(0, 4);
  const recentChoices = data.choices.slice(0, 4);

  return (
    <AppShell>
      <div className="grid gap-7">
        <section className="relative min-h-[430px] overflow-hidden rounded-card border border-white/70 bg-ink shadow-soft sm:min-h-[520px]">
          <img
            src={data.settings.coverImage}
            alt="Convite floral elegante de Alessandro e Larissa"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/78 to-ink/20" />
          <div className="relative z-10 grid min-h-[430px] gap-6 p-4 text-white sm:min-h-[520px] sm:p-6 md:p-9 xl:grid-cols-[1.05fr_0.95fr]">
            <div className="flex max-w-3xl flex-col justify-center">
              <p className="font-script text-5xl text-gold sm:text-6xl md:text-7xl">
                Alessandro & Larissa
              </p>
              <h1 className="mt-3 font-heading text-4xl font-semibold leading-tight sm:mt-4 sm:text-5xl md:text-7xl">
                Do Sim ao Nosso Lar
              </h1>
              <p className="mt-4 text-sm leading-6 text-white/82 sm:mt-5 sm:text-lg sm:leading-8">
                {data.settings.mainPhrase}
              </p>
              <div className="mt-5 flex flex-col gap-2 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-3 [&>button]:w-full sm:[&>button]:w-auto">
                <Button
                  onClick={() => router.push("/casamento")}
                  icon={<CalendarHeart className="h-4 w-4" />}
                >
                  Planejar casamento
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => router.push("/casa")}
                  icon={<Home className="h-4 w-4" />}
                >
                  Explorar nossa casa
                </Button>
              </div>
            </div>
            <div className="flex flex-col justify-end gap-4">
              <Countdown
                targetDate={data.settings.weddingDate}
                onDefineDate={() => router.push("/configuracoes")}
              />
              <div className="rounded-card border border-white/20 bg-white/12 p-4 backdrop-blur sm:p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-gold">
                  Tema aprovado
                </p>
                <p className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
                  Floral rosé, verde sálvia e dourado
                </p>
                <p className="mt-2 text-sm leading-6 text-white/72">
                  A primeira imagem virou a referência principal para o clima
                  romântico do app.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-2">
          <article className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
                  Nosso casamento
                </p>
                <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
                  A celebração tomando forma
                </h2>
              </div>
              <Heart className="h-8 w-8 fill-rose text-rose" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricCard
                icon={Images}
                label="Inspirações"
                value={metrics.weddingInspirations}
              />
              <MetricCard
                icon={CheckCircle2}
                label="Tarefas concluídas"
                value={metrics.doneWeddingTasks}
              />
              <MetricCard
                icon={PiggyBank}
                label="Orçamento planejado"
                value={
                  data.settings.showValues
                    ? formatCurrency(metrics.plannedWedding, data.settings.currency)
                    : "••••••"
                }
              />
              <MetricCard
                icon={ClipboardList}
                label="Decisões pendentes"
                value={metrics.pendingDecisions}
              />
            </div>
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm font-semibold text-muted">
                <span>Progresso geral do casamento</span>
                <span>{metrics.weddingProgress}%</span>
              </div>
              <ProgressBar value={metrics.weddingProgress} />
            </div>
            <Button
              className="mt-5 w-full"
              variant="secondary"
              onClick={() => router.push("/casamento")}
              icon={<ArrowRight className="h-4 w-4" />}
            >
              Abrir planejamento
            </Button>
          </article>

          <article className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-sage">
                  Nossa casa
                </p>
                <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
                  Ambientes com identidade
                </h2>
              </div>
              <Home className="h-8 w-8 text-sage" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricCard
                icon={Home}
                label="Ambientes planejados"
                value={data.houseRooms.length}
              />
              <MetricCard
                icon={Images}
                label="Inspirações salvas"
                value={metrics.homeInspirations}
              />
              <MetricCard
                icon={CheckCircle2}
                label="Itens escolhidos"
                value={metrics.homeChoices}
              />
              <MetricCard
                icon={Sparkles}
                label="Compras futuras"
                value={
                  data.budgetItems.filter((item) => item.type === "casa").length
                }
              />
            </div>
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm font-semibold text-muted">
                <span>Progresso geral da casa</span>
                <span>{metrics.homeProgress}%</span>
              </div>
              <ProgressBar value={metrics.homeProgress} />
            </div>
            <Button
              className="mt-5 w-full"
              variant="secondary"
              onClick={() => router.push("/casa")}
              icon={<ArrowRight className="h-4 w-4" />}
            >
              Abrir ambientes
            </Button>
          </article>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="font-heading text-3xl font-semibold text-ink">
                Últimas inspirações
              </h2>
              <Button
                variant="ghost"
                onClick={() => router.push("/inspiracoes")}
                icon={<Plus className="h-4 w-4" />}
              >
                Adicionar
              </Button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {recentInspirations.map((inspiration) => (
                <article
                  key={inspiration.id}
                  className="grid grid-cols-[92px_1fr] gap-3 rounded-card bg-linen p-3 sm:grid-cols-[110px_1fr]"
                >
                  <img
                    src={inspiration.imageUrl}
                    alt={inspiration.title}
                    className="h-24 w-full rounded-card object-cover sm:h-28"
                  />
                  <div>
                    <StatusBadge tone={inspiration.type === "casamento" ? "rose" : "sage"}>
                      {inspiration.type === "casamento" ? "Casamento" : "Casa"}
                    </StatusBadge>
                    <h3 className="mt-2 font-semibold leading-snug text-ink">
                      {inspiration.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">
                      {inspiration.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <h2 className="font-heading text-3xl font-semibold text-ink">
              Próximas tarefas
            </h2>
            <div className="mt-4 grid gap-3">
              {upcomingTasks.map((task) => (
                <article key={task.id} className="rounded-card bg-linen p-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                    <h3 className="font-semibold leading-snug text-ink">
                      {task.title}
                    </h3>
                    <StatusBadge tone={task.priority === "Alta" ? "rose" : "gold"}>
                      {task.priority}
                    </StatusBadge>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-muted">
                    {formatDate(task.dueDate)} · {task.responsible}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <h2 className="font-heading text-3xl font-semibold text-ink">
              Escolhas recentes
            </h2>
            <div className="mt-4 grid gap-3">
              {recentChoices.map((choice) => (
                <article
                  key={choice.id}
                  className="flex flex-col gap-2 rounded-card bg-linen p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                >
                  <div>
                    <p className="font-semibold text-ink">{choice.name}</p>
                    <p className="text-xs text-muted">
                      {choice.category} · {formatDate(choice.decidedAt)}
                    </p>
                  </div>
                  <StatusBadge tone="gold">{choice.status}</StatusBadge>
                </article>
              ))}
            </div>
          </div>
          <div className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <h2 className="font-heading text-3xl font-semibold text-ink">
              Registros do casal
            </h2>
            <div className="mt-4 grid gap-3">
              {data.activityLog.slice(0, 4).map((log) => (
                <article key={log.id} className="rounded-card bg-linen p-3">
                  <p className="text-sm leading-6 text-ink">
                    <strong>{log.actor}</strong> {log.message}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {formatDate(log.createdAt.slice(0, 10))}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <DreamMode />
      </div>
    </AppShell>
  );
}
