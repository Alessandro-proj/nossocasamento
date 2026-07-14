import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { ServiceResult } from "@/types/domain";
import { fail, friendlyError, ok } from "@/services/service-result";

export async function signInWithEmail(
  supabase: SupabaseClient<Database>,
  email: string,
  password: string
): Promise<ServiceResult<null>> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return fail(
      friendlyError(
        error,
        "Não foi possível entrar. Verifique o e-mail e a senha."
      )
    );
  }

  return ok(null);
}

export async function signOut(
  supabase: SupabaseClient<Database>
): Promise<ServiceResult<null>> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    return fail(friendlyError(error, "Não foi possível encerrar a sessão."));
  }

  return ok(null);
}
