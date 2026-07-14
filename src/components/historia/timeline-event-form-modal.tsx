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
import type { TimelineEvent } from "@/types/planner";
import { createId } from "@/utils/id";

const schema = z.object({
  title: z.string().min(3, "Informe o título."),
  date: z.string().optional(),
  description: z.string().min(8, "Descreva o momento."),
  imageUrl: z.string().optional(),
  specialPhrase: z.string().min(3, "Escreva uma frase especial.")
});

type FormValues = z.infer<typeof schema>;

export function TimelineEventFormModal({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { data, addTimelineEvent } = usePlanner();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      date: "",
      description: "",
      imageUrl: data.settings.coverImage,
      specialPhrase: ""
    }
  });

  useEffect(() => {
    reset({
      title: "",
      date: "",
      description: "",
      imageUrl: data.settings.coverImage,
      specialPhrase: ""
    });
  }, [data.settings.coverImage, open, reset]);

  function onSubmit(values: FormValues) {
    const event: TimelineEvent = {
      id: createId("time"),
      title: values.title,
      date: values.date ?? "",
      description: values.description,
      imageUrl: values.imageUrl || data.settings.coverImage,
      specialPhrase: values.specialPhrase
    };
    addTimelineEvent(event);
    onClose();
  }

  return (
    <Modal
      open={open}
      title="Adicionar momento"
      description="Registre uma data, uma lembrança ou uma etapa que vocês querem acompanhar."
      onClose={onClose}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4 md:grid-cols-2">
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
            Data
            <input
              type="date"
              className={formInputClassName}
              {...register("date")}
            />
          </label>
        </div>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Descrição
          <textarea
            rows={3}
            className={formTextareaClassName}
            {...register("description")}
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Imagem
          <input
            className={formInputClassName}
            {...register("imageUrl")}
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-ink">
          Frase especial
          <input
            className={formInputClassName}
            {...register("specialPhrase")}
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
            Salvar momento
          </Button>
        </div>
      </form>
    </Modal>
  );
}

