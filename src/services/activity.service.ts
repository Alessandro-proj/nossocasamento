import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/types/database.types";
import type { ServiceResult } from "@/types/domain";
import { fail, friendlyError, ok } from "@/services/service-result";

export async function logActivity(
  supabase: SupabaseClient<Database>,
  input: {
    coupleId: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    description: string;
    metadata?: Json;
  }
): Promise<ServiceResult<null>> {
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return fail("Sua sessão expirou. Entre novamente.");
  }

  const { error } = await supabase.from("activity_logs").insert({
    couple_id: input.coupleId,
    user_id: user.id,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    description: input.description,
    metadata: input.metadata ?? {}
  });

  if (error) {
    return fail(friendlyError(error, "Não foi possível registrar a atividade."));
  }

  return ok(null);
}
