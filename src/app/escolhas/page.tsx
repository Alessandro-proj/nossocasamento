"use client";

import { CheckCircle2, HeartHandshake, Images } from "lucide-react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { usePlanner } from "@/components/layout/planner-provider";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Choice } from "@/types/planner";
import { formatCurrency, formatDate } from "@/utils/format";

function ChoiceCard({ choice }: { choice: Choice }) {
  const { data } = usePlanner();
  const inspiration = data.inspirations.find(
    (item) => item.id === choice.inspirationId
  );

  return (
    <article className="overflow-hidden rounded-card border border-white/70 bg-ivory shadow-sm">
      {inspiration ? (
        <img
          src={inspiration.imageUrl}
          alt={choice.name}
          className="h-64 w-full object-cover"
        />
      ) : (
        <div className="grid h-64 place-items-center bg-linen p-8 text-center">
          <Images className="h-10 w-10 text-gold" />
        </div>
      )}
      <div className="p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          <StatusBadge tone={choice.type === "casamento" ? "rose" : "sage"}>
            {choice.type === "casamento" ? "Casamento" : "Casa"}
          </StatusBadge>
          <StatusBadge tone="gold">{choice.status}</StatusBadge>
        </div>
        <h2 className="font-heading text-3xl font-semibold leading-tight text-ink">
          {choice.name}
        </h2>
        <p className="mt-2 text-sm font-semibold text-muted">
          {choice.category} · {formatDate(choice.decidedAt)}
        </p>
        <p className="mt-3 text-sm leading-6 text-muted">{choice.note}</p>
        <div className="mt-4 rounded-card bg-linen p-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
            Valor estimado
          </p>
          <p className="mt-1 font-heading text-3xl font-semibold text-ink">
            {data.settings.showValues
              ? formatCurrency(choice.estimatedValue, data.settings.currency)
              : "••••••"}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function ChoicesPage() {
  const router = useRouter();
  const { data } = usePlanner();
  const weddingChoices = data.choices.filter((choice) => choice.type === "casamento");
  const houseChoices = data.choices.filter((choice) => choice.type === "casa");

  return (
    <AppShell>
      <div className="grid gap-7">
        <PageHeader
          eyebrow="Nossas escolhas"
          title="As decisões que já têm o sim do casal"
          description="Tudo que foi marcado como escolhido fica reunido aqui para consulta rápida."
          actions={
            <Button
              onClick={() => router.push("/inspiracoes")}
              icon={<HeartHandshake className="h-4 w-4" />}
            >
              Revisar mural
            </Button>
          }
        />

        <section>
          <div className="mb-4 flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-gold" />
            <h2 className="font-heading text-4xl font-semibold text-ink">
              Escolhas do casamento
            </h2>
          </div>
          {weddingChoices.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {weddingChoices.map((choice) => (
                <ChoiceCard key={choice.id} choice={choice} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CheckCircle2}
              title="Nenhuma escolha de casamento"
              description="Marque uma inspiração como escolha do casal para ela aparecer aqui."
            />
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-sage" />
            <h2 className="font-heading text-4xl font-semibold text-ink">
              Escolhas da casa
            </h2>
          </div>
          {houseChoices.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {houseChoices.map((choice) => (
                <ChoiceCard key={choice.id} choice={choice} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CheckCircle2}
              title="Nenhuma escolha da casa"
              description="Quando um ambiente tiver escolha oficial, ela aparece nesta seção."
            />
          )}
        </section>
      </div>
    </AppShell>
  );
}
