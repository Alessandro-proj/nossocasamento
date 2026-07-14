"use client";

import { useMemo, useState, type DragEvent } from "react";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/client";
import {
  uploadCoupleImage,
  validateImageFile
} from "@/services/storage.service";
import { cn } from "@/lib/cn";

export type ImageUploaderProps = {
  coupleId: string;
  category: "wedding" | "house" | "timeline" | "profiles";
  subfolder?: string;
  currentImageUrl?: string | null;
  onUploadComplete: (result: { path: string; signedUrl?: string }) => void;
};

export function ImageUploader({
  coupleId,
  category,
  subfolder,
  currentImageUrl,
  onUploadComplete
}: ImageUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const visibleImage = useMemo(
    () => previewUrl ?? currentImageUrl ?? null,
    [currentImageUrl, previewUrl]
  );

  function chooseFile(nextFile?: File) {
    setError(null);
    setSuccess(null);

    if (!nextFile) {
      return;
    }

    const validation = validateImageFile(nextFile);
    if (!validation.success) {
      setError(validation.error);
      return;
    }

    setFile(nextFile);
    setPreviewUrl(URL.createObjectURL(nextFile));
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files[0]);
  }

  async function upload() {
    if (!file) {
      setError("Selecione uma imagem antes de enviar.");
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await uploadCoupleImage(createClient(), {
        coupleId,
        category,
        subfolder,
        file
      });

      if (!result.success) {
        setError(result.error);
        return;
      }

      setSuccess("Imagem enviada com segurança.");
      onUploadComplete(result.data);
    } catch (uploadError) {
      if (process.env.NODE_ENV === "development") {
        console.error(uploadError);
      }
      setError("Não foi possível enviar a imagem.");
    } finally {
      setUploading(false);
    }
  }

  function clear() {
    setFile(null);
    setPreviewUrl(null);
    setError(null);
    setSuccess(null);
  }

  return (
    <div className="grid gap-3">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "grid cursor-pointer gap-3 rounded-card border border-dashed border-gold/35 bg-white/85 p-4 text-sm font-semibold text-cocoa shadow-[0_10px_24px_rgba(48,43,40,0.05)] transition hover:border-gold hover:bg-gold/5 sm:p-5",
          dragging && "border-gold bg-gold/10 ring-4 ring-gold/15"
        )}
      >
        {visibleImage ? (
          <img
            src={visibleImage}
            alt="Prévia da imagem"
            className="max-h-52 w-full rounded-card object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/10 text-gold">
            <ImagePlus className="h-6 w-6" />
          </div>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="grid gap-1">
            <span>Clique para enviar ou arraste uma imagem aqui</span>
            <span className="text-xs font-medium text-muted">
              JPEG, PNG, WebP ou AVIF até 10 MB
            </span>
          </span>
          <span className="inline-flex min-h-10 items-center justify-center gap-2 rounded-card border border-gold/25 bg-linen px-3 text-xs font-bold text-cocoa">
            <UploadCloud className="h-4 w-4 text-gold" />
            Selecionar arquivo
          </span>
        </div>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={(event) => chooseFile(event.target.files?.[0])}
        />
      </label>

      {file ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={upload}
            disabled={uploading}
            icon={
              uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UploadCloud className="h-4 w-4" />
              )
            }
          >
            {uploading ? "Enviando..." : "Enviar imagem"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={clear}
            disabled={uploading}
            icon={<Trash2 className="h-4 w-4" />}
          >
            Remover
          </Button>
        </div>
      ) : null}

      {uploading ? (
        <div className="h-2 overflow-hidden rounded-card bg-parchment">
          <div className="h-full w-2/3 animate-pulse rounded-card bg-gold" />
        </div>
      ) : null}

      {success ? <p className="text-sm font-semibold text-sage">{success}</p> : null}
      {error ? <p className="text-sm font-semibold text-red-600">{error}</p> : null}
    </div>
  );
}
