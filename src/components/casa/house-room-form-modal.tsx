"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BadgeDollarSign,
  Home,
  Image,
  ListChecks,
  Palette,
  Percent,
  Save,
  Sparkles,
  StickyNote
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FieldLabel,
  formInputClassName,
  formTextareaClassName
} from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { usePlanner } from "@/components/layout/planner-provider";
import type { HouseRoom } from "@/types/planner";
import { createId } from "@/utils/id";
import { slugify } from "@/utils/slug";

const schema = z.object({
  name: z.string().min(2, "Informe o ambiente."),
  style: z.string().min(3, "Informe o estilo desejado."),
  colorPalette: z.string().min(3, "Informe a paleta."),
  coverImage: z.string().optional(),
  progress: z.coerce.number().min(0).max(100),
  budgetEstimated: z.coerce.number().min(0),
  notes: z.string().optional(),
  priorityItems: z.string().optional()
});

type FormValues = z.infer<typeof schema>;

export function HouseRoomFormModal({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { addHouseRoom } = usePlanner();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      style: "",
      colorPalette: "",
      coverImage: "",
      progress: 0,
      budgetEstimated: 0,
      notes: "",
      priorityItems: ""
    }
  });

  useEffect(() => {
    reset({
      name: "",
      style: "",
      colorPalette: "",
      coverImage: "",
      progress: 0,
      budgetEstimated: 0,
      notes: "",
      priorityItems: ""
    });
  }, [open, reset]);

  function splitList(value?: string) {
    return value
      ? value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];
  }

  function onSubmit(values: FormValues) {
    const room: HouseRoom = {
      id: createId("room"),
      slug: slugify(values.name),
      name: values.name,
      style: values.style,
      colorPalette: splitList(values.colorPalette),
      coverImage: values.coverImage ?? "",
      progress: values.progress,
      budgetEstimated: values.budgetEstimated,
      notes: values.notes ?? "",
      furniture: [],
      lighting: [],
      finishes: [],
      decor: [],
      appliances: [],
      priorityItems: splitList(values.priorityItems),
      checklist: splitList(values.priorityItems).map((title) => ({
        id: createId("check"),
        title,
        done: false
      }))
    };
    addHouseRoom(room);
    onClose();
  }

  return (
    <Modal
      open={open}
      title="Criar ambiente da casa"
      description="Adicione um cômodo ou área para planejar materiais, móveis e prioridades."
      onClose={onClose}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4 md:grid-cols-2">
          <FieldLabel label="Ambiente" icon={Home} error={errors.name?.message}>
            <input
              placeholder="Ex.: Sala, cozinha, quarto do casal"
              className={formInputClassName}
              {...register("name")}
            />
          </FieldLabel>

          <FieldLabel label="Estilo desejado" icon={Sparkles}>
            <input
              placeholder="Ex.: Moderno, minimalista, clássico"
              className={formInputClassName}
              {...register("style")}
            />
          </FieldLabel>
        </div>

        <FieldLabel
          label="Paleta de cores"
          icon={Palette}
          error={errors.colorPalette?.message}
        >
          <div className="flex min-h-14 items-center gap-3 rounded-card border border-cocoa/15 bg-white/90 px-4 py-3 shadow-[0_10px_24px_rgba(48,43,40,0.05)] transition focus-within:border-gold focus-within:ring-4 focus-within:ring-gold/15">
            <div className="flex shrink-0 gap-1">
              {["#302b28", "#8b8b8b", "#f1f1f1", "#fffdf9"].map((color) => (
                <span
                  key={color}
                  className="h-7 w-7 rounded-md border border-cocoa/10 shadow-sm"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <input
              placeholder="Ex.: Preto, cinza, branco"
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base font-medium text-ink outline-none placeholder:text-muted/55"
              {...register("colorPalette")}
            />
          </div>
        </FieldLabel>

        <FieldLabel label="Imagem de capa" icon={Image}>
          <input
            placeholder="/images/inspiracoes/..."
            className={formInputClassName}
            {...register("coverImage")}
          />
        </FieldLabel>

        <div className="grid gap-4 md:grid-cols-2">
          <FieldLabel label="Progresso" icon={Percent}>
            <input
              type="number"
              min="0"
              max="100"
              className={formInputClassName}
              {...register("progress")}
            />
          </FieldLabel>

          <FieldLabel label="Orçamento previsto" icon={BadgeDollarSign}>
            <input
              type="number"
              min="0"
              className={formInputClassName}
              {...register("budgetEstimated")}
            />
          </FieldLabel>
        </div>

        <FieldLabel label="Itens prioritários" icon={ListChecks}>
          <input
            placeholder="Ex.: Bancada, iluminação, cadeiras"
            className={formInputClassName}
            {...register("priorityItems")}
          />
        </FieldLabel>

        <FieldLabel label="Observações" icon={StickyNote}>
          <textarea
            rows={3}
            placeholder="Adicione detalhes importantes, ideias ou referências..."
            className={formTextareaClassName}
            {...register("notes")}
          />
        </FieldLabel>

        <div className="mt-2 flex flex-col gap-3 rounded-card border border-gold/10 bg-linen/75 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs font-semibold text-cocoa sm:text-sm">
            <Sparkles className="h-4 w-4 text-gold" />
            Essas informações ajudam no planejamento do lar dos sonhos.
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              icon={<Save className="h-4 w-4" />}
            >
              Criar ambiente
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
