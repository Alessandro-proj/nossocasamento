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
  formCheckboxClassName,
  formInputClassName,
  formTextareaClassName
} from "@/components/ui/form-field";
import { ImageUploader } from "@/components/ui/image-uploader";
import { usePlanner } from "@/components/layout/planner-provider";
import type { Inspiration, PersonName } from "@/types/planner";
import { createId } from "@/utils/id";

const schema = z.object({
  title: z.string().min(3, "Informe um título com pelo menos 3 letras."),
  description: z.string().min(8, "Descreva a inspiração."),
  type: z.enum(["casamento", "casa"]),
  imageUrl: z.string().min(1, "Informe uma URL ou envie uma imagem."),
  storagePath: z.string().optional(),
  sourceUrl: z.string().optional(),
  categoryId: z.string().optional(),
  roomId: z.string().optional(),
  author: z.enum(["Alessandro", "Larissa"]),
  notes: z.string().optional(),
  tags: z.string().optional(),
  estimatedValue: z.coerce.number().min(0).optional(),
  chosen: z.boolean().default(false)
});

type FormValues = z.infer<typeof schema>;

export function InspirationFormModal({
  open,
  inspiration,
  defaultType = "casamento",
  defaultCategoryId,
  defaultRoomId,
  onClose
}: {
  open: boolean;
  inspiration?: Inspiration | null;
  defaultType?: "casamento" | "casa";
  defaultCategoryId?: string;
  defaultRoomId?: string;
  onClose: () => void;
}) {
  const {
    data,
    currentUser,
    coupleId,
    addInspiration,
    updateInspiration
  } = usePlanner();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      type: defaultType,
      imageUrl: "",
      storagePath: "",
      sourceUrl: "",
      categoryId: defaultCategoryId ?? data.weddingCategories[0]?.id,
      roomId: defaultRoomId ?? data.houseRooms[0]?.id,
      author: currentUser?.name ?? "Alessandro",
      notes: "",
      tags: "",
      estimatedValue: 0,
      chosen: false
    }
  });

  const type = watch("type");
  const imageUrl = watch("imageUrl");

  useEffect(() => {
    if (inspiration) {
      reset({
        title: inspiration.title,
        description: inspiration.description,
        type: inspiration.type,
        imageUrl: inspiration.imageUrl,
        storagePath: inspiration.storagePath ?? "",
        sourceUrl: inspiration.sourceUrl ?? "",
        categoryId: inspiration.categoryId,
        roomId: inspiration.roomId,
        author: inspiration.author,
        notes: inspiration.notes,
        tags: inspiration.tags.join(", "),
        estimatedValue: inspiration.estimatedValue ?? 0,
        chosen: inspiration.chosen
      });
      return;
    }

    reset({
      title: "",
      description: "",
      type: defaultType,
      imageUrl: "",
      storagePath: "",
      sourceUrl: "",
      categoryId: defaultCategoryId ?? data.weddingCategories[0]?.id,
      roomId: defaultRoomId ?? data.houseRooms[0]?.id,
      author: currentUser?.name ?? "Alessandro",
      notes: "",
      tags: "",
      estimatedValue: 0,
      chosen: false
    });
  }, [
    currentUser?.name,
    data.houseRooms,
    data.weddingCategories,
    defaultCategoryId,
    defaultRoomId,
    defaultType,
    inspiration,
    reset
  ]);

  function onSubmit(values: FormValues) {
    const tags = values.tags
      ? values.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [];

    if (inspiration) {
      updateInspiration(inspiration.id, {
        title: values.title,
        description: values.description,
        type: values.type,
        imageUrl: values.imageUrl,
        storagePath: values.storagePath || null,
        sourceUrl: values.storagePath ? null : values.imageUrl,
        categoryId: values.type === "casamento" ? values.categoryId : undefined,
        roomId: values.type === "casa" ? values.roomId : undefined,
        author: values.author,
        notes: values.notes ?? "",
        estimatedValue: values.estimatedValue ?? 0,
        chosen: values.chosen,
        tags,
        status: values.chosen ? "Escolhido" : inspiration.status,
        chosenAt: values.chosen ? inspiration.chosenAt ?? new Date().toISOString() : undefined
      });
      onClose();
      return;
    }

    const next: Inspiration = {
      id: createId("insp"),
      title: values.title,
      description: values.description,
      type: values.type,
      imageUrl: values.imageUrl,
      storagePath: values.storagePath || null,
      sourceUrl: values.storagePath ? null : values.imageUrl,
      categoryId: values.type === "casamento" ? values.categoryId : undefined,
      roomId: values.type === "casa" ? values.roomId : undefined,
      author: values.author as PersonName,
      createdAt: new Date().toISOString(),
      notes: values.notes ?? "",
      tags,
      favoritedBy: [],
      chosen: values.chosen,
      chosenAt: values.chosen ? new Date().toISOString() : undefined,
      estimatedValue: values.estimatedValue ?? 0,
      status: values.chosen ? "Escolhido" : "Aguardando orçamento"
    };

    addInspiration(next);
    onClose();
  }

  return (
    <Modal
      open={open}
      title={inspiration ? "Editar inspiração" : "Adicionar inspiração"}
      description="Guarde uma imagem, anotação e contexto para decidir com calma."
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
            Quem adicionou
            <select
              className={formInputClassName}
              {...register("author")}
            >
              <option>Alessandro</option>
              <option>Larissa</option>
            </select>
          </label>
        </div>

        <label className="grid gap-2 text-sm font-semibold text-ink">
          Descrição
          <textarea
            rows={3}
            className={formTextareaClassName}
            {...register("description")}
          />
          {errors.description ? (
            <span className="text-xs text-red-600">
              {errors.description.message}
            </span>
          ) : null}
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
          {type === "casamento" ? (
            <label className="grid gap-2 text-sm font-semibold text-ink md:col-span-2">
              Categoria
              <select
                className={formInputClassName}
                {...register("categoryId")}
              >
                {data.weddingCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label className="grid gap-2 text-sm font-semibold text-ink md:col-span-2">
              Ambiente
              <select
                className={formInputClassName}
                {...register("roomId")}
              >
                {data.houseRooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_180px]">
          <label className="grid gap-2 text-sm font-semibold text-ink md:col-span-2">
            URL da imagem externa
            <input
              className={formInputClassName}
              placeholder="https://..."
              {...register("imageUrl", {
                onChange: () => {
                  setValue("storagePath", "");
                  setValue("sourceUrl", "");
                }
              })}
            />
            {errors.imageUrl ? (
              <span className="text-xs text-red-600">
                {errors.imageUrl.message}
              </span>
            ) : null}
          </label>
        </div>

        <input type="hidden" {...register("storagePath")} />
        <input type="hidden" {...register("sourceUrl")} />

        {coupleId ? (
          <ImageUploader
            coupleId={coupleId}
            category={type === "casamento" ? "wedding" : "house"}
            subfolder={
              type === "casamento"
                ? data.weddingCategories.find(
                    (category) => category.id === watch("categoryId")
                  )?.slug
                : data.houseRooms.find((room) => room.id === watch("roomId"))?.slug
            }
            currentImageUrl={imageUrl}
            onUploadComplete={(result) => {
              setValue("storagePath", result.path, { shouldDirty: true });
              setValue("sourceUrl", "");
              if (result.signedUrl) {
                setValue("imageUrl", result.signedUrl, { shouldValidate: true });
              }
            }}
          />
        ) : null}

        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Prévia"
            className="max-h-64 w-full rounded-card object-cover"
          />
        ) : null}

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-ink">
            Observações
            <textarea
              rows={3}
              className={formTextareaClassName}
              {...register("notes")}
            />
          </label>
          <div className="grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Tags
              <input
                className={formInputClassName}
                placeholder="cozinha, preto, cinza"
                {...register("tags")}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Valor estimado
              <input
                type="number"
                min="0"
                className={formInputClassName}
                {...register("estimatedValue")}
              />
            </label>
          </div>
        </div>

        <label className={formCheckboxClassName}>
          <input type="checkbox" className="h-5 w-5 accent-cocoa" {...register("chosen")} />
          Marcar como escolha do casal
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
            Salvar inspiração
          </Button>
        </div>
      </form>
    </Modal>
  );
}

