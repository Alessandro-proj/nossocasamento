"use client";

import { useState } from "react";
import { CalendarPlus, Heart, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { TimelineEventFormModal } from "@/components/historia/timeline-event-form-modal";
import { usePlanner } from "@/components/layout/planner-provider";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/ui/countdown";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/utils/format";

export default function HistoryPage() {
  const { data } = usePlanner();
  const [modalOpen, setModalOpen] = useState(false);
  const events = [...data.timelineEvents].sort((a, b) => {
    if (!a.date) return 1;
    if (!b.date) return -1;
    return a.date.localeCompare(b.date);
  });

  return (
    <AppShell>
      <div className="grid gap-7">
        <PageHeader
          eyebrow="Nossa história"
          title="O caminho que trouxe vocês até aqui"
          description="Uma linha do tempo romântica para registrar lembranças, planos e futuros marcos."
          actions={
            <Button
              onClick={() => setModalOpen(true)}
              icon={<Plus className="h-4 w-4" />}
            >
              Novo momento
            </Button>
          }
        />

        <Countdown targetDate={data.settings.weddingDate} />

        <section className="relative grid gap-5">
          <div className="absolute bottom-0 left-5 top-0 hidden w-px bg-gold/40 md:block" />
          {events.map((event, index) => (
            <article
              key={event.id}
              className="relative grid gap-4 rounded-card border border-white/70 bg-ivory p-4 shadow-sm md:ml-14 md:grid-cols-[230px_1fr]"
            >
              <span className="absolute -left-[3.2rem] top-8 hidden h-5 w-5 rounded-full border-4 border-linen bg-gold md:block" />
              <img
                src={event.imageUrl}
                alt={event.title}
                className="h-64 w-full rounded-card object-cover sm:h-52"
              />
              <div className="flex flex-col justify-center">
                <div className="mb-3 flex flex-wrap gap-2">
                  <StatusBadge tone={event.date ? "gold" : "neutral"}>
                    {event.date ? formatDate(event.date) : "Data a definir"}
                  </StatusBadge>
                  <StatusBadge tone={index % 2 === 0 ? "rose" : "sage"}>
                    Memória
                  </StatusBadge>
                </div>
                <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
                  {event.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {event.description}
                </p>
                <p className="mt-4 rounded-card bg-linen p-3 font-script text-2xl text-cocoa sm:text-3xl">
                  {event.specialPhrase}
                </p>
              </div>
            </article>
          ))}
        </section>

        <section className="rounded-card border border-gold/25 bg-gold/10 p-5">
          <div className="flex items-start gap-3">
            <Heart className="mt-1 h-5 w-5 fill-rose text-rose" />
            <div>
              <h2 className="font-heading text-3xl font-semibold text-ink">
                Próximos registros
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Pedido, data oficial, casamento e mudança para o novo lar podem
                ganhar imagens, frases e contagens regressivas quando estiverem
                definidos.
              </p>
              <Button
                className="mt-4 w-full sm:w-auto"
                variant="secondary"
                onClick={() => setModalOpen(true)}
                icon={<CalendarPlus className="h-4 w-4" />}
              >
                Registrar próximo marco
              </Button>
            </div>
          </div>
        </section>
      </div>
      <TimelineEventFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </AppShell>
  );
}
