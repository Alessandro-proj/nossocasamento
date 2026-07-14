"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Eye, EyeOff, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { usePlanner } from "@/components/layout/planner-provider";
import { BudgetFormModal } from "@/components/financeiro/budget-form-modal";
import { BudgetSummary } from "@/components/financeiro/budget-summary";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDate } from "@/utils/format";

const colors = ["#B89A5E", "#D8B4A0", "#A5AD97", "#665348", "#2F3133"];

export default function FinancePage() {
  const { data, updateSettings } = usePlanner();
  const [modalOpen, setModalOpen] = useState(false);

  const categoryData = useMemo(() => {
    const byCategory = new Map<string, number>();
    data.budgetItems.forEach((item) => {
      byCategory.set(
        item.category,
        (byCategory.get(item.category) ?? 0) + item.estimatedValue
      );
    });
    return Array.from(byCategory, ([name, value]) => ({ name, value }));
  }, [data.budgetItems]);

  const plannedVsReal = data.budgetItems.map((item) => ({
    name: item.category,
    planejado: item.estimatedValue,
    realizado: item.realValue
  }));

  const economyData = [...data.budgetItems]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((item, index, list) => ({
      name: formatDate(item.date).slice(0, 6),
      economia: list
        .slice(0, index + 1)
        .reduce((total, budget) => total + budget.estimatedValue - budget.realValue, 0)
    }));

  const display = (value: number) =>
    data.settings.showValues
      ? formatCurrency(value, data.settings.currency)
      : "••••••";

  return (
    <AppShell>
      <div className="grid gap-7">
        <PageHeader
          eyebrow="Planejamento financeiro"
          title="Clareza para cuidar do sonho sem pesar a rotina"
          description="Acompanhe orçamento do casamento e da casa, valores previstos, gastos e status de cada decisão."
          actions={
            <>
              <Button
                variant="secondary"
                onClick={() =>
                  updateSettings({ showValues: !data.settings.showValues })
                }
                icon={
                  data.settings.showValues ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )
                }
              >
                {data.settings.showValues ? "Ocultar valores" : "Exibir valores"}
              </Button>
              <Button
                onClick={() => setModalOpen(true)}
                icon={<Plus className="h-4 w-4" />}
              >
                Novo item
              </Button>
            </>
          }
        />

        <div className="grid gap-4 xl:grid-cols-2">
          <BudgetSummary
            title="Orçamento do casamento"
            type="casamento"
            items={data.budgetItems}
            currency={data.settings.currency}
            showValues={data.settings.showValues}
          />
          <BudgetSummary
            title="Orçamento da casa"
            type="casa"
            items={data.budgetItems}
            currency={data.settings.currency}
            showValues={data.settings.showValues}
          />
        </div>

        <section className="grid gap-4 xl:grid-cols-3">
          <article className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <h2 className="font-heading text-3xl font-semibold text-ink">
              Gastos por categoria
            </h2>
            <div className="mt-4 h-60 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={colors[index % colors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => display(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <h2 className="font-heading text-3xl font-semibold text-ink">
              Planejado versus realizado
            </h2>
            <div className="mt-4 h-60 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={plannedVsReal}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D8" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis hide />
                  <Tooltip formatter={(value) => display(Number(value))} />
                  <Bar dataKey="planejado" fill="#B89A5E" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="realizado" fill="#665348" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
            <h2 className="font-heading text-3xl font-semibold text-ink">
              Evolução da economia
            </h2>
            <div className="mt-4 h-60 sm:h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={economyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDE4D8" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis hide />
                  <Tooltip formatter={(value) => display(Number(value))} />
                  <Line
                    type="monotone"
                    dataKey="economia"
                    stroke="#A5AD97"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#A5AD97" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>
        </section>

        <section className="rounded-card border border-white/70 bg-ivory p-4 shadow-sm sm:p-5">
          <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
            Itens financeiros
          </h2>
          <div className="mt-5 hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-cocoa/10 text-muted">
                  <th className="py-3 pr-3">Categoria</th>
                  <th className="py-3 pr-3">Descrição</th>
                  <th className="py-3 pr-3">Estimado</th>
                  <th className="py-3 pr-3">Real</th>
                  <th className="py-3 pr-3">Data</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 pr-3">Responsável</th>
                  <th className="py-3 pr-3">Observação</th>
                </tr>
              </thead>
              <tbody>
                {data.budgetItems.map((item) => (
                  <tr key={item.id} className="border-b border-cocoa/10">
                    <td className="py-3 pr-3 font-semibold text-ink">
                      {item.category}
                    </td>
                    <td className="py-3 pr-3 text-muted">{item.description}</td>
                    <td className="py-3 pr-3">{display(item.estimatedValue)}</td>
                    <td className="py-3 pr-3">{display(item.realValue)}</td>
                    <td className="py-3 pr-3">{formatDate(item.date)}</td>
                    <td className="py-3 pr-3">
                      <StatusBadge tone="gold">{item.status}</StatusBadge>
                    </td>
                    <td className="py-3 pr-3">{item.responsible}</td>
                    <td className="py-3 pr-3 text-muted">{item.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 grid gap-3 lg:hidden">
            {data.budgetItems.map((item) => (
              <article key={item.id} className="rounded-card bg-linen p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-ink">{item.category}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      {item.description}
                    </p>
                  </div>
                  <StatusBadge tone="gold">{item.status}</StatusBadge>
                </div>
                <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2 sm:gap-3">
                  <span>Estimado: {display(item.estimatedValue)}</span>
                  <span>Real: {display(item.realValue)}</span>
                  <span>{formatDate(item.date)}</span>
                  <span>{item.responsible}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
      <BudgetFormModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </AppShell>
  );
}
