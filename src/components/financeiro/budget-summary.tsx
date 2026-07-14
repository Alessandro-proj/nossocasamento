import { PiggyBank, WalletCards } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { BudgetItem, InspirationType } from "@/types/planner";
import { formatCurrency } from "@/utils/format";

export function BudgetSummary({
  title,
  type,
  items,
  currency,
  showValues
}: {
  title: string;
  type: InspirationType;
  items: BudgetItem[];
  currency: string;
  showValues: boolean;
}) {
  const scoped = items.filter((item) => item.type === type);
  const planned = scoped.reduce((total, item) => total + item.estimatedValue, 0);
  const spent = scoped.reduce((total, item) => total + item.realValue, 0);
  const reserved = planned * 0.32;
  const remaining = Math.max(0, planned - spent);
  const used = planned > 0 ? Math.round((spent / planned) * 100) : 0;
  const display = (value: number) =>
    showValues ? formatCurrency(value, currency) : "••••••";

  return (
    <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
            Orçamento
          </p>
          <h2 className="font-heading text-3xl font-semibold text-ink">{title}</h2>
        </div>
        <WalletCards className="h-8 w-8 text-gold" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={PiggyBank}
          label="Valor planejado"
          value={display(planned)}
        />
        <MetricCard
          icon={PiggyBank}
          label="Valor reservado"
          value={display(reserved)}
        />
        <MetricCard icon={PiggyBank} label="Valor gasto" value={display(spent)} />
        <MetricCard
          icon={PiggyBank}
          label="Valor restante"
          value={display(remaining)}
        />
      </div>
      <div className="mt-5">
        <div className="mb-2 flex justify-between text-sm font-semibold text-muted">
          <span>Percentual utilizado</span>
          <span>{used}%</span>
        </div>
        <ProgressBar value={used} />
      </div>
    </section>
  );
}
