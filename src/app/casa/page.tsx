"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Home, Images, Plus, SwatchBook } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { HouseRoomFormModal } from "@/components/casa/house-room-form-modal";
import { usePlanner } from "@/components/layout/planner-provider";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/ui/metric-card";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";

export default function HousePage() {
  const router = useRouter();
  const { data } = usePlanner();
  const [roomModalOpen, setRoomModalOpen] = useState(false);

  const progress = useMemo(
    () =>
      Math.round(
        data.houseRooms.reduce((total, item) => total + item.progress, 0) /
          data.houseRooms.length
      ),
    [data.houseRooms]
  );

  return (
    <AppShell>
      <div className="grid gap-7">
        <PageHeader
          eyebrow="Nossa casa"
          title="Cada ambiente representa um pedaço da vida que estamos construindo juntos"
          description="Referências, paletas, prioridades e escolhas para transformar casa em lar."
          actions={
            <Button
              onClick={() => setRoomModalOpen(true)}
              icon={<Plus className="h-4 w-4" />}
            >
              Novo ambiente
            </Button>
          }
        />

        <section className="rounded-card border border-white/70 bg-ivory p-5 shadow-sm">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            <MetricCard icon={Home} label="Ambientes" value={data.houseRooms.length} />
            <MetricCard
              icon={Images}
              label="Inspirações salvas"
              value={data.inspirations.filter((item) => item.type === "casa").length}
            />
            <MetricCard
              icon={CheckCircle2}
              label="Itens escolhidos"
              value={data.choices.filter((item) => item.type === "casa").length}
            />
            <MetricCard icon={SwatchBook} label="Progresso geral" value={`${progress}%`} />
          </div>
          <div className="mt-5">
            <ProgressBar value={progress} />
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.houseRooms.map((room) => {
            const inspirations = data.inspirations.filter(
              (item) => item.roomId === room.id
            );
            const chosen = inspirations.filter((item) => item.chosen).length;

            return (
              <article
                key={room.id}
                className="overflow-hidden rounded-card border border-white/70 bg-ivory shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <div className="relative h-48 sm:h-60">
                  {room.coverImage ? (
                    <img
                      src={room.coverImage}
                      alt={room.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center bg-gradient-to-br from-graphite via-cocoa to-sage p-8 text-center text-white">
                      <div>
                        <p className="font-script text-4xl text-gold sm:text-5xl">Lar</p>
                        <p className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">
                          {room.name}
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h2 className="font-heading text-3xl font-semibold text-white sm:text-4xl">
                      {room.name}
                    </h2>
                    <p className="text-sm font-semibold text-white/75">
                      Estilo: {room.style}
                    </p>
                  </div>
                </div>
                <div className="p-4">
                  <div className="mb-4 flex flex-wrap gap-2">
                    {room.colorPalette.map((color) => (
                      <StatusBadge key={color} tone="sage">
                        {color}
                      </StatusBadge>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-card bg-linen p-3">
                      <strong className="text-ink">{inspirations.length}</strong>
                      <p className="text-xs text-muted">inspirações</p>
                    </div>
                    <div className="rounded-card bg-linen p-3">
                      <strong className="text-ink">{chosen}</strong>
                      <p className="text-xs text-muted">itens escolhidos</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="mb-2 flex justify-between text-xs font-semibold text-muted">
                      <span>Planejado</span>
                      <span>{room.progress}%</span>
                    </div>
                    <ProgressBar value={room.progress} />
                  </div>
                  <Button
                    className="mt-4 w-full"
                    variant="secondary"
                    onClick={() => router.push(`/casa/${room.slug}`)}
                    icon={<Home className="h-4 w-4" />}
                  >
                    Abrir ambiente
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      </div>
      <HouseRoomFormModal
        open={roomModalOpen}
        onClose={() => setRoomModalOpen(false)}
      />
    </AppShell>
  );
}
