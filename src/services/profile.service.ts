import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import type { CurrentCouple, ServiceResult } from "@/types/domain";
import { fail, friendlyError, ok } from "@/services/service-result";

export async function getCurrentCouple(
  supabase: SupabaseClient<Database>
): Promise<ServiceResult<CurrentCouple>> {
  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return fail("Sua sessão expirou. Entre novamente.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return fail(
      friendlyError(profileError, "Não foi possível carregar o perfil.")
    );
  }

  const { data: membership, error: membershipError } = await supabase
    .from("couple_members")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (membershipError || !membership) {
    return fail(
      friendlyError(
        membershipError,
        "Este usuário ainda não foi associado ao casal."
      )
    );
  }

  const { data: couple, error: coupleError } = await supabase
    .from("couples")
    .select("*")
    .eq("id", membership.couple_id)
    .single();

  if (coupleError || !couple) {
    return fail(friendlyError(coupleError, "Não foi possível carregar o casal."));
  }

  const { data: members, error: membersError } = await supabase
    .from("couple_members")
    .select("*")
    .eq("couple_id", couple.id)
    .order("created_at", { ascending: true });

  if (membersError || !members) {
    return fail(
      friendlyError(membersError, "Não foi possível carregar os membros.")
    );
  }

  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("*")
    .in(
      "id",
      members.map((member) => member.user_id)
    );

  if (profilesError || !profiles) {
    return fail(
      friendlyError(profilesError, "Não foi possível carregar os perfis.")
    );
  }

  return ok({
    user,
    profile,
    couple,
    members,
    profiles
  });
}
