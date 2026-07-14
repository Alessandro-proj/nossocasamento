import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { ServiceResult } from "@/types/domain";
import { fail, friendlyError, ok } from "@/services/service-result";

export const mediaBucket = "couple-media";
export const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif"
];
export const maxImageSizeInBytes = 10 * 1024 * 1024;

export function validateImageFile(file: File): ServiceResult<null> {
  if (!allowedImageTypes.includes(file.type)) {
    return fail("Este formato de imagem não é aceito.");
  }

  if (file.size > maxImageSizeInBytes) {
    return fail("A imagem ultrapassa o limite permitido de 10 MB.");
  }

  return ok(null);
}

function safeFileName(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "webp";
  return `${crypto.randomUUID()}.${extension.replace(/[^a-z0-9]/g, "")}`;
}

export async function uploadCoupleImage(
  supabase: SupabaseClient<Database>,
  input: {
    coupleId: string;
    category: "wedding" | "house" | "timeline" | "profiles";
    subfolder?: string;
    file: File;
  }
): Promise<ServiceResult<{ path: string; signedUrl?: string }>> {
  const validation = validateImageFile(input.file);

  if (!validation.success) {
    return validation;
  }

  const folder = input.subfolder
    ? `${input.category}/${input.subfolder.replace(/[^a-z0-9-]/gi, "-")}`
    : input.category;
  const path = `couples/${input.coupleId}/${folder}/${safeFileName(input.file.name)}`;

  const { error } = await supabase.storage
    .from(mediaBucket)
    .upload(path, input.file, {
      cacheControl: "3600",
      contentType: input.file.type,
      upsert: false
    });

  if (error) {
    return fail(friendlyError(error, "Não foi possível enviar a imagem."));
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from(mediaBucket)
    .createSignedUrl(path, 60 * 60);

  if (signedError) {
    return ok({ path });
  }

  return ok({ path, signedUrl: signed.signedUrl });
}
