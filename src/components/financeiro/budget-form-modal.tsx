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
import type { BudgetItem } from "@/types/planner";
import { createId } from "@/utils/id";

const schema = z.object({
  type: z.enum(["casamento", "casa"]),
  category: z.string().min(2, "Informe a categoria."),
  description: z.string().min(3, "Informe a descrição."),
  estimatedValue: z.coerce.number().min(0),
  realValue: z.coerce.number().min(0),
  date: z.string().min(1, "Informe a data."),
  status: z.enum([
    "Planejado",
    "Pesquisando",
    "Orçado",
    "Pago parcialmente",
    "Pago",
    "Cancelado"
  ]),
  responsible: z.enum(["Alessandro", "Larissa", "Os dois"]),
  note: z.string().optional()
});

type FormValues = z.infer<typeof schema>;

export function BudgetFormModal({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { currentUser, addBudgetItem } = usePlanner();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "casamento",
      category: "",
      description: "",
      estimatedValue: 0,
      realValue: 0,
      date: "",
      status: "Planejado",
      responsible: currentUser?.name ?? "Os dois",
      note: ""
    }
  });

  useEffect(() => {
    reset({
      type: "casamento",
      category: "",
      description: "",
      estimatedValue: 0,
      realValue: 0,
      date: "",
      status: "Planejado",
      responsible: currentUser?.name ?? "Os dois",
      note: ""
    });
  }, [currentUser?.name, open, reset]);

  function onSubmit(values: FormValues) {
    const item: BudgetItem = {
      id: createId("budget"),
      ...values,
      note: values.note ?? ""
    };
    addBudgetItem(item);
    onClose();
  }

  return (
    <Modal
      open={open}
      title="Cadastrar item financeiro"
      description="Registre orçamentos, pagamentos e previsões sem complicar a rotina."
      onClose={onClose}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4 md:grid-cols-3">
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Tipo
            <select
              className={formInputClassName}
              {...register("type")}
            >
              <option value="casamento">Casamento</option>
              <option value="casa">Casa</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Categoria
            <input
              className={formInputClassName}
              {...register("category")}
            />
            {errors.category ? (
              <span className="text-xs text-red-600">
                {errors.category.message}
              </span>
            ) : null}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Responsável
            <select
              className={formInputClassName}
              {...register("responsible")}
            >
              <option>Alessandro</option>
              <option>Larissa</option>
              <option>Os dois</option>
            </select>
          </label>
        </div>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Descrição
          <input
            className={formInputClassName}
            {...register("description")}
          />
        </label>
        <div className="grid gap-4 md:grid-cols-4">
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Estimado
            <input
              type="number"
              min="0"
              className={formInputClassName}
              {...register("estimatedValue")}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Real
            <input
              type="number"
              min="0"
              className={formInputClassName}
              {...register("realValue")}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Data
            <input
              type="date"
              className={formInputClassName}
              {...register("date")}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Status
            <select
              className={formInputClassName}
              {...register("status")}
            >
              <option>Planejado</option>
              <option>Pesquisando</option>
              <option>Orçado</option>
              <option>Pago parcialmente</option>
              <option>Pago</option>
              <option>Cancelado</option>
            </select>
          </label>
        </div>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Observação
          <textarea
            rows={3}
            className={formTextareaClassName}
            {...register("note")}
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
            Salvar item
          </Button>
        </div>
      </form>
    </Modal>
  );
}

