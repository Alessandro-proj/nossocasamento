"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckSquare,
  Home,
  Images,
  Lightbulb,
  Paintbrush,
  Plus,
  Sofa,
  WalletCards
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { usePlanner } from "@/components/layout/planner-provider";
import { InspirationCard } from "@/components/inspiracoes/inspiration-card";
import { InspirationFormModal } from "@/components/inspiracoes/inspiration-form-modal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Inspiration } from "@/types/planner";
import { formatCurrency } from "@/utils/format";

function DetailList({
  title,
  icon: Icon,
  items
}: {
  title: string;
  icon: LucideIcon;
  items: string[];
}) {
  return (
    <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <Icon className="h-5 w-5 text-gold" />
        <h2 className="font-heading text-3xl font-semibold text-ink">{title}</h2>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.length > 0 ? (
          items.map((item) => (
            <StatusBadge key={item} tone="sage">
              {item}
            </StatusBadge>
          ))
        ) : (
          <p className="text-sm text-muted">Nada registrado ainda.</p>
        )}
      </div>
    </section>
  );
}

export default function HouseRoomDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    data,
    toggleFavorite,
    markInspirationChosen,
    deleteInspiration,
    toggleRoomChecklist
  } = usePlanner();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Inspiration | null>(null);

  const room = data.houseRooms.find((item) => item.slug === params.slug);

  if (!room) {
    return (
      <AppShell>
        <EmptyState
          icon={Home}
          title="Ambiente não encontrado"
          description="Esse ambiente pode ter sido removido ou ainda não foi criado."
        />
      </AppShell>
    );
  }

  const inspirations = data.inspirations.filter((item) => item.roomId === room.id);
  const chosen = inspirations.find((item) => item.chosen);

  return (
    <AppShell>
      <div className="grid gap-7">
        <Button
          variant="ghost"
          className="w-fit"
          onClick={() => router.push("/casa")}
          icon={<ArrowLeft className="h-4 w-4" />}
        >
          Voltar à casa
        </Button>
        <PageHeader
          eyebrow="Detalhe do ambiente"
          title={room.name}
          description={room.notes}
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
            <div className="relative h-60 sm:h-80">
              {room.coverImage ? (
                <img
                  src={room.coverImage}
                  alt={room.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center bg-gradient-to-br from-graphite via-cocoa to-sage p-8 text-center text-white">
                  <div>
                    <p className="font-script text-5xl text-gold sm:text-6xl">Lar</p>
                    <p className="mt-3 font-heading text-4xl font-semibold sm:text-5xl">
                      {room.name}
                    </p>
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5">
                <StatusBadge tone="sage">Estilo: {room.style}</StatusBadge>
                <h2 className="mt-2 font-heading text-3xl font-semibold text-white sm:text-5xl">
                  {room.progress}% planejado
                </h2>
              </div>
            </div>
            <div className="p-5">
              <ProgressBar value={room.progress} />
              <div className="mt-5 flex flex-wrap gap-2">
                {room.colorPalette.map((color) => (
                  <StatusBadge key={color} tone="gold">
                    {color}
                  </StatusBadge>
                ))}
              </div>
            </div>
          </article>

          <aside className="grid gap-4">
            <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
              <h2 className="font-heading text-3xl font-semibold text-ink">
                Nossa escolha atual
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
                  Ainda não há uma escolha oficial para este ambiente.
                </p>
              )}
            </section>
            <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-3">
                <WalletCards className="h-5 w-5 text-gold" />
                <h2 className="font-heading text-3xl font-semibold text-ink">
                  Orçamento previsto
                </h2>
              </div>
              <p className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
                {data.settings.showValues
                  ? formatCurrency(room.budgetEstimated, data.settings.currency)
                  : "••••••"}
              </p>
            </section>
          </aside>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <DetailList title="Móveis" icon={Sofa} items={room.furniture} />
          <DetailList title="Iluminação" icon={Lightbulb} items={room.lighting} />
          <DetailList title="Revestimentos" icon={Paintbrush} items={room.finishes} />
          <DetailList title="Decoração" icon={Home} items={room.decor} />
          <DetailList
            title="Eletrodomésticos"
            icon={CheckSquare}
            items={room.appliances}
          />
          <DetailList
            title="Itens prioritários"
            icon={CheckSquare}
            items={room.priorityItems}
          />
        </section>

        <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
          <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
            Checklist do ambiente
          </h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {room.checklist.length > 0 ? (
              room.checklist.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-3 rounded-card bg-linen p-3 text-sm font-semibold text-ink"
                >
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggleRoomChecklist(room.id, item.id)}
                    className="h-5 w-5 accent-cocoa"
                  />
                  <span className={item.done ? "text-muted line-through" : ""}>
                    {item.title}
                  </span>
                </label>
              ))
            ) : (
              <p className="text-sm text-muted">
                Nenhum item de checklist registrado ainda.
              </p>
            )}
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
              Galeria de referências
            </h2>
          </div>
          {inspirations.length > 0 ? (
            <div className="masonry">
              {inspirations.map((inspiration) => (
                <InspirationCard
                  key={inspiration.id}
                  inspiration={inspiration}
                  categoryLabel={room.name}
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
              title="Nenhuma referência neste ambiente"
              description="Adicione uma imagem para começar a planejar este espaço."
            />
          )}
        </section>
      </div>
      <InspirationFormModal
        open={modalOpen}
        inspiration={editing}
        defaultType="casa"
        defaultRoomId={room.id}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      />
    </AppShell>
  );
}
