"use client";

import { useMemo, useState } from "react";
import { Filter, Images, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { usePlanner } from "@/components/layout/planner-provider";
import { ImageComparison } from "@/components/inspiracoes/image-comparison";
import { InspirationCard } from "@/components/inspiracoes/inspiration-card";
import { InspirationFormModal } from "@/components/inspiracoes/inspiration-form-modal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formInputClassName } from "@/components/ui/form-field";
import { PageHeader } from "@/components/ui/page-header";
import type { Inspiration, InspirationType, PersonName } from "@/types/planner";

type FilterState = {
  type: "todos" | InspirationType;
  category: string;
  favorite: "todos" | PersonName;
  chosen: "todos" | "escolhidos";
  author: "todos" | PersonName;
};

export default function InspirationsPage() {
  const {
    data,
    toggleFavorite,
    markInspirationChosen,
    deleteInspiration
  } = usePlanner();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Inspiration | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    type: "todos",
    category: "todos",
    favorite: "todos",
    chosen: "todos",
    author: "todos"
  });

  function categoryLabel(inspiration: Inspiration) {
    if (inspiration.type === "casamento") {
      return (
        data.weddingCategories.find((item) => item.id === inspiration.categoryId)
          ?.name ?? "Casamento"
      );
    }

    return (
      data.houseRooms.find((item) => item.id === inspiration.roomId)?.name ??
      "Casa"
    );
  }

  const categories = useMemo(
    () => [
      ...data.weddingCategories.map((item) => ({
        id: item.id,
        label: item.name
      })),
      ...data.houseRooms.map((item) => ({
        id: item.id,
        label: item.name
      }))
    ],
    [data.houseRooms, data.weddingCategories]
  );

  const inspirations = data.inspirations.filter((inspiration) => {
    if (filters.type !== "todos" && inspiration.type !== filters.type) {
      return false;
    }

    if (
      filters.category !== "todos" &&
      inspiration.categoryId !== filters.category &&
      inspiration.roomId !== filters.category
    ) {
      return false;
    }

    if (
      filters.favorite !== "todos" &&
      !inspiration.favoritedBy.includes(filters.favorite)
    ) {
      return false;
    }

    if (filters.chosen === "escolhidos" && !inspiration.chosen) {
      return false;
    }

    if (filters.author !== "todos" && inspiration.author !== filters.author) {
      return false;
    }

    return true;
  });

  return (
    <AppShell>
      <div className="grid gap-7">
        <PageHeader
          eyebrow="Inspirações"
          title="Um mural para guardar tudo que conversa com o sonho de vocês"
          description="Filtre por casamento, casa, ambientes, favoritos, escolhidos e por quem adicionou."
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

        <section className="rounded-card border border-white/70 bg-ivory p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-ink">
            <Filter className="h-4 w-4 text-gold" />
            Filtros do mural
          </div>
          <div className="grid gap-3 md:grid-cols-5">
            <select
              className={formInputClassName}
              value={filters.type}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  type: event.target.value as FilterState["type"]
                }))
              }
            >
              <option value="todos">Todos os tipos</option>
              <option value="casamento">Casamento</option>
              <option value="casa">Casa</option>
            </select>
            <select
              className={formInputClassName}
              value={filters.category}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  category: event.target.value
                }))
              }
            >
              <option value="todos">Categoria ou ambiente</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
            <select
              className={formInputClassName}
              value={filters.favorite}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  favorite: event.target.value as FilterState["favorite"]
                }))
              }
            >
              <option value="todos">Todos os favoritos</option>
              <option value="Alessandro">Favoritos de Alessandro</option>
              <option value="Larissa">Favoritos de Larissa</option>
            </select>
            <select
              className={formInputClassName}
              value={filters.chosen}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  chosen: event.target.value as FilterState["chosen"]
                }))
              }
            >
              <option value="todos">Todas as decisões</option>
              <option value="escolhidos">Escolhidos</option>
            </select>
            <select
              className={formInputClassName}
              value={filters.author}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  author: event.target.value as FilterState["author"]
                }))
              }
            >
              <option value="todos">Todos os autores</option>
              <option value="Alessandro">Alessandro adicionou</option>
              <option value="Larissa">Larissa adicionou</option>
            </select>
          </div>
        </section>

        <ImageComparison />

        {inspirations.length > 0 ? (
          <section className="masonry">
            {inspirations.map((inspiration) => (
              <InspirationCard
                key={inspiration.id}
                inspiration={inspiration}
                categoryLabel={categoryLabel(inspiration)}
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
          </section>
        ) : (
          <EmptyState
            icon={Images}
            title="Nenhuma inspiração encontrada"
            description="Ajuste os filtros ou adicione uma nova referência para o casal."
          />
        )}
      </div>

      <InspirationFormModal
        open={modalOpen}
        inspiration={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      />
    </AppShell>
  );
}
