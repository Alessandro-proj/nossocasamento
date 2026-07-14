"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import {
  formActionsClassName,
  formInputClassName,
  formTextareaClassName
} from "@/components/ui/form-field";
import { usePlanner } from "@/components/layout/planner-provider";
import type { Task } from "@/types/planner";
import { createId } from "@/utils/id";

const schema = z.object({
  title: z.string().min(3, "Informe o título da tarefa."),
  description: z.string().min(4, "Explique o que precisa ser feito."),
  type: z.enum(["casamento", "casa"]),
  category: z.string().min(2, "Informe a categoria."),
  responsible: z.enum(["Alessandro", "Larissa", "Os dois"]),
  dueDate: z.string().min(1, "Informe o prazo."),
  priority: z.enum(["Baixa", "Média", "Alta", "Urgente"]),
  status: z.enum([
    "Ideias",
    "Para pesquisar",
    "Em andamento",
    "Aguardando decisão",
    "Concluído"
  ]),
  notes: z.string().optional()
});

type FormValues = z.infer<typeof schema>;

export function TaskFormModal({
  open,
  task,
  onClose
}: {
  open: boolean;
  task?: Task | null;
  onClose: () => void;
}) {
  const { currentUser, addTask, updateTask } = usePlanner();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      type: "casamento",
      category: "",
      responsible: currentUser?.name ?? "Os dois",
      dueDate: "",
      priority: "Média",
      status: "Ideias",
      notes: ""
    }
  });

  useEffect(() => {
    if (task) {
      reset(task);
      return;
    }

    reset({
      title: "",
      description: "",
      type: "casamento",
      category: "",
      responsible: currentUser?.name ?? "Os dois",
      dueDate: "",
      priority: "Média",
      status: "Ideias",
      notes: ""
    });
  }, [currentUser?.name, reset, task]);

  function onSubmit(values: FormValues) {
    if (task) {
      updateTask(task.id, values);
      onClose();
      return;
    }

    addTask({
      id: createId("task"),
      ...values,
      notes: values.notes ?? "",
      createdAt: new Date().toISOString()
    });
    onClose();
  }

  return (
    <Modal
      open={open}
      title={task ? "Editar tarefa" : "Criar tarefa"}
      description="Transforme decisões em próximos passos claros."
      onClose={onClose}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Título
          <input
            className={formInputClassName}
            {...register("title")}
          />
          {errors.title ? (
            <span className="text-xs text-red-600">{errors.title.message}</span>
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
        <div className="grid gap-4 md:grid-cols-3">
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Prazo
            <input
              type="date"
              className={formInputClassName}
              {...register("dueDate")}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Prioridade
            <select
              className={formInputClassName}
              {...register("priority")}
            >
              <option>Baixa</option>
              <option>Média</option>
              <option>Alta</option>
              <option>Urgente</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Status
            <select
              className={formInputClassName}
              {...register("status")}
            >
              <option>Ideias</option>
              <option>Para pesquisar</option>
              <option>Em andamento</option>
              <option>Aguardando decisão</option>
              <option>Concluído</option>
            </select>
          </label>
        </div>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Observações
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
            Salvar tarefa
          </Button>
        </div>
      </form>
    </Modal>
  );
}

