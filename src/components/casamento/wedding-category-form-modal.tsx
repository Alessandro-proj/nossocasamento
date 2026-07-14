"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formActionsClassName,
  formInputClassName,
  formTextareaClassName
} from "@/components/ui/form-field";
import { Modal } from "@/components/ui/modal";
import { usePlanner } from "@/components/layout/planner-provider";
import type { WeddingCategory } from "@/types/planner";
import { createId } from "@/utils/id";
import { slugify } from "@/utils/slug";

const schema = z.object({
  name: z.string().min(3, "Informe o nome da categoria."),
  description: z.string().min(8, "Descreva a categoria."),
  coverImage: z.string().optional(),
  status: z.enum([
    "Não iniciado",
    "Pesquisando",
    "Em decisão",
    "Escolhido",
    "Contratado",
    "Concluído"
  ]),
  progress: z.coerce.number().min(0).max(100),
  budgetEstimated: z.coerce.number().min(0),
  notes: z.string().optional(),
  vendors: z.string().optional()
});

type FormValues = z.infer<typeof schema>;

export function WeddingCategoryFormModal({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { data, addWeddingCategory } = usePlanner();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      coverImage: data.settings.coverImage,
      status: "Não iniciado",
      progress: 0,
      budgetEstimated: 0,
      notes: "",
      vendors: ""
    }
  });

  useEffect(() => {
    reset({
      name: "",
      description: "",
      coverImage: data.settings.coverImage,
      status: "Não iniciado",
      progress: 0,
      budgetEstimated: 0,
      notes: "",
      vendors: ""
    });
  }, [data.settings.coverImage, open, reset]);

  function onSubmit(values: FormValues) {
    const category: WeddingCategory = {
      id: createId("wc"),
      slug: slugify(values.name),
      name: values.name,
      description: values.description,
      coverImage: values.coverImage || data.settings.coverImage,
      status: values.status,
      progress: values.progress,
      budgetEstimated: values.budgetEstimated,
      notes: values.notes ?? "",
      vendors: values.vendors
        ? values.vendors
            .split(",")
            .map((vendor) => vendor.trim())
            .filter(Boolean)
        : []
    };
    addWeddingCategory(category);
    onClose();
  }

  return (
    <Modal
      open={open}
      title="Criar categoria do casamento"
      description="Adicione uma nova frente de decisão para o grande dia."
      onClose={onClose}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Nome
          <input
            className={formInputClassName}
            {...register("name")}
          />
          {errors.name ? (
            <span className="text-xs text-red-600">{errors.name.message}</span>
          ) : null}
        </label>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Descrição
          <textarea
            rows={3}
            className={formTextareaClassName}
            {...register("description")}
          />
        </label>
        <div className="grid gap-4 md:grid-cols-3">
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Status
            <select
              className={formInputClassName}
              {...register("status")}
            >
              <option>Não iniciado</option>
              <option>Pesquisando</option>
              <option>Em decisão</option>
              <option>Escolhido</option>
              <option>Contratado</option>
              <option>Concluído</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Progresso
            <input
              type="number"
              min="0"
              max="100"
              className={formInputClassName}
              {...register("progress")}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Orçamento estimado
            <input
              type="number"
              min="0"
              className={formInputClassName}
              {...register("budgetEstimated")}
            />
          </label>
        </div>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Imagem de capa
          <input
            className={formInputClassName}
            {...register("coverImage")}
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Fornecedores pesquisados
          <input
            placeholder="Fornecedor A, fornecedor B"
            className={formInputClassName}
            {...register("vendors")}
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Observações do casal
          <textarea
            rows={3}
            className={formTextareaClassName}
            {...register("notes")}
          />
        </label>
        <div className={formActionsClassName}>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            icon={<Save className="h-4 w-4" />}
          >
            Salvar categoria
          </Button>
        </div>
      </form>
    </Modal>
  );
}

