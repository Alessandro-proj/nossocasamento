import type { SupabaseClient } from "@supabase/supabase-js";
import { initialData } from "@/data/initial-data";
import {
  budgetStatusFromDb,
  budgetStatusToDb,
  choiceStatusFromDb,
  choiceStatusToDb,
  colorForPerson,
  taskColumnFromDb,
  taskColumnToDb,
  taskPriorityFromDb,
  taskPriorityToDb,
  toPersonName,
  weddingStatusFromDb,
  weddingStatusToDb
} from "@/services/status-maps";
import type { Database, Json, TableInsert } from "@/types/database.types";
import type { CurrentCouple, ServiceResult } from "@/types/domain";
import type {
  AppSettings,
  ActivityLog,
  BudgetItem,
  Choice,
  Comment,
  HouseRoom,
  Inspiration,
  PersonName,
  PlannerData,
  ResponsibleName,
  Task,
  TimelineEvent,
  User,
  Vote,
  WeddingCategory
} from "@/types/planner";
import { fail, friendlyError, ok } from "@/services/service-result";
import { getCurrentCouple } from "@/services/profile.service";
import { logActivity } from "@/services/activity.service";
import { slugify } from "@/utils/slug";

const bucket = "couple-media";

async function signedUrl(
  supabase: SupabaseClient<Database>,
  storagePath: string | null,
  fallback: string | null
) {
  if (!storagePath) {
    return fallback ?? "";
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(storagePath, 60 * 60);

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error(error);
    }
    return fallback ?? "";
  }

  return data.signedUrl;
}

function numberValue(value: number | null | undefined) {
  return Number(value ?? 0);
}

function stringList(value: Json): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}

function personByUserId(
  context: CurrentCouple,
  userId: string | null | undefined
): PersonName {
  const profile = context.profiles.find((item) => item.id === userId);
  return toPersonName(profile?.display_name ?? profile?.first_name);
}

function userIdForPerson(context: CurrentCouple, name: ResponsibleName) {
  if (name === "Os dois") {
    return null;
  }

  return (
    context.profiles.find((profile) => toPersonName(profile.display_name) === name)
      ?.id ?? null
  );
}

function categoryName(categories: WeddingCategory[], id?: string | null) {
  return categories.find((category) => category.id === id)?.name ?? "Casamento";
}

function roomName(rooms: HouseRoom[], id?: string | null) {
  return rooms.find((room) => room.id === id)?.name ?? "Casa";
}

function dbType(type: "casamento" | "casa") {
  return type === "casamento" ? "wedding" : "house";
}

function plannerType(type: "wedding" | "house") {
  return type === "wedding" ? "casamento" : "casa";
}

export async function loadPlannerSnapshot(
  supabase: SupabaseClient<Database>
): Promise<ServiceResult<{ data: PlannerData; context: CurrentCouple }>> {
  const contextResult = await getCurrentCouple(supabase);

  if (!contextResult.success) {
    return contextResult;
  }

  const context = contextResult.data;
  const coupleId = context.couple.id;

  const [
    settingsResult,
    categoriesResult,
    roomsResult,
    inspirationsResult,
    favoritesResult,
    comparisonsResult,
    votesResult,
    commentsResult,
    choicesResult,
    tasksResult,
    budgetResult,
    timelineResult,
    logsResult
  ] = await Promise.all([
    supabase.from("couple_settings").select("*").eq("couple_id", coupleId).single(),
    supabase
      .from("wedding_categories")
      .select("*")
      .eq("couple_id", coupleId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("house_rooms")
      .select("*")
      .eq("couple_id", coupleId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("inspirations")
      .select("*")
      .eq("couple_id", coupleId)
      .order("created_at", { ascending: false }),
    supabase.from("inspiration_favorites").select("*"),
    supabase
      .from("comparisons")
      .select("*")
      .eq("couple_id", coupleId)
      .order("created_at", { ascending: false }),
    supabase.from("comparison_votes").select("*"),
    supabase
      .from("comments")
      .select("*")
      .eq("couple_id", coupleId)
      .order("created_at", { ascending: true }),
    supabase
      .from("choices")
      .select("*")
      .eq("couple_id", coupleId)
      .order("created_at", { ascending: false }),
    supabase
      .from("tasks")
      .select("*")
      .eq("couple_id", coupleId)
      .order("created_at", { ascending: false }),
    supabase
      .from("budget_items")
      .select("*")
      .eq("couple_id", coupleId)
      .order("created_at", { ascending: false }),
    supabase
      .from("timeline_events")
      .select("*")
      .eq("couple_id", coupleId)
      .order("event_date", { ascending: true }),
    supabase
      .from("activity_logs")
      .select("*")
      .eq("couple_id", coupleId)
      .order("created_at", { ascending: false })
      .limit(60)
  ]);

  if (categoriesResult.error || roomsResult.error || inspirationsResult.error) {
    return fail(
      friendlyError(
        categoriesResult.error ?? roomsResult.error ?? inspirationsResult.error,
        "Não foi possível carregar os dados do casal."
      )
    );
  }

  const users: User[] = context.profiles.map((profile) => {
    const name = toPersonName(profile.display_name);
    return {
      id: profile.id,
      name,
      initials: name.slice(0, 1),
      color: colorForPerson(name)
    };
  });

  const settingsRow = settingsResult.data;
  const settings: AppSettings = {
    coupleName: context.couple.name,
    relationshipDate:
      settingsRow?.relationship_start_date ??
      context.couple.relationship_start_date ??
      initialData.settings.relationshipDate,
    weddingDate:
      settingsRow?.wedding_date ?? context.couple.wedding_date ?? "",
    weddingYear:
      (settingsRow?.wedding_date ?? context.couple.wedding_date ?? "2028").slice(
        0,
        4
      ) || "2028",
    mainPhrase:
      settingsRow?.main_phrase ??
      context.couple.main_phrase ??
      initialData.settings.mainPhrase,
    coverImage:
      settingsRow?.cover_image_url ??
      context.couple.cover_image_url ??
      initialData.settings.coverImage,
    currency: settingsRow?.currency ?? "BRL",
    theme: settingsRow?.theme ?? initialData.settings.theme,
    showValues: settingsRow?.show_financial_values ?? true
  };

  const weddingCategories: WeddingCategory[] = (categoriesResult.data ?? []).map(
    (category) => ({
      id: category.id,
      slug: slugify(category.name),
      name: category.name,
      description: category.description ?? "",
      coverImage: category.cover_image_url ?? settings.coverImage,
      status: weddingStatusFromDb[category.status] ?? "Não iniciado",
      progress: category.progress,
      budgetEstimated: numberValue(category.estimated_budget),
      notes: category.description ?? "",
      vendors: []
    })
  );

  const houseRooms: HouseRoom[] = (roomsResult.data ?? []).map((room) => {
    const fallback = initialData.houseRooms.find(
      (item) => item.name.toLowerCase() === room.name.toLowerCase()
    );

    return {
      id: room.id,
      slug: slugify(room.name),
      name: room.name,
      style: room.style ?? fallback?.style ?? "",
      colorPalette: stringList(room.color_palette),
      coverImage: room.cover_image_url ?? fallback?.coverImage ?? "",
      progress: room.progress,
      budgetEstimated: numberValue(room.estimated_budget),
      notes: room.description ?? fallback?.notes ?? "",
      furniture: fallback?.furniture ?? [],
      lighting: fallback?.lighting ?? [],
      finishes: fallback?.finishes ?? [],
      decor: fallback?.decor ?? [],
      appliances: fallback?.appliances ?? [],
      priorityItems: fallback?.priorityItems ?? [],
      checklist: fallback?.checklist ?? []
    };
  });

  const favorites = favoritesResult.data ?? [];
  const inspirations: Inspiration[] = await Promise.all(
    (inspirationsResult.data ?? []).map(async (inspiration) => ({
      id: inspiration.id,
      title: inspiration.title,
      description: inspiration.description ?? "",
      type: plannerType(inspiration.type),
      imageUrl: await signedUrl(
        supabase,
        inspiration.storage_path,
        inspiration.image_url
      ),
      storagePath: inspiration.storage_path,
      sourceUrl: inspiration.source_url,
      categoryId: inspiration.wedding_category_id ?? undefined,
      roomId: inspiration.house_room_id ?? undefined,
      author: personByUserId(context, inspiration.created_by),
      createdAt: inspiration.created_at,
      notes: inspiration.description ?? "",
      tags: inspiration.tags,
      favoritedBy: favorites
        .filter((favorite) => favorite.inspiration_id === inspiration.id)
        .map((favorite) => personByUserId(context, favorite.user_id)),
      chosen: inspiration.is_couple_choice,
      chosenAt: inspiration.is_couple_choice ? inspiration.updated_at : undefined,
      estimatedValue: numberValue(inspiration.estimated_price),
      status: inspiration.is_couple_choice ? "Escolhido" : "Aguardando orçamento"
    }))
  );

  const choices: Choice[] = (choicesResult.data ?? []).map((choice) => ({
    id: choice.id,
    inspirationId: choice.inspiration_id ?? "",
    name: choice.title,
    type: plannerType(choice.type),
    category:
      choice.type === "wedding"
        ? categoryName(weddingCategories, choice.wedding_category_id)
        : roomName(houseRooms, choice.house_room_id),
    decidedAt: choice.decision_date,
    note: choice.description ?? "",
    estimatedValue: numberValue(choice.estimated_value),
    status: choiceStatusFromDb[choice.status] ?? "Escolhido"
  }));

  const tasks: Task[] = (tasksResult.data ?? []).map((task) => ({
    id: task.id,
    title: task.title,
    description: task.description ?? "",
    type: plannerType(task.type),
    category:
      task.type === "wedding"
        ? categoryName(weddingCategories, task.wedding_category_id)
        : roomName(houseRooms, task.house_room_id),
    responsible: task.assigned_to_both
      ? "Os dois"
      : personByUserId(context, task.assigned_to),
    dueDate: task.due_date ?? "",
    priority: taskPriorityFromDb[task.priority] ?? "Média",
    status: taskColumnFromDb[task.kanban_column] ?? "Ideias",
    notes: "",
    createdAt: task.created_at
  }));

  const budgetItems: BudgetItem[] = (budgetResult.data ?? []).map((item) => ({
    id: item.id,
    type: plannerType(item.type),
    category:
      item.type === "wedding"
        ? categoryName(weddingCategories, item.wedding_category_id)
        : roomName(houseRooms, item.house_room_id),
    description: item.description ?? item.title,
    estimatedValue: numberValue(item.estimated_value),
    realValue: numberValue(item.actual_value),
    date: item.due_date ?? item.payment_date ?? "",
    status: budgetStatusFromDb[item.status] ?? "Planejado",
    responsible: item.responsible_user_id
      ? personByUserId(context, item.responsible_user_id)
      : "Os dois",
    note: item.notes ?? ""
  }));

  const timelineEvents: TimelineEvent[] = await Promise.all(
    (timelineResult.data ?? []).map(async (event) => ({
      id: event.id,
      title: event.title,
      date: event.event_date,
      description: event.description ?? "",
      imageUrl: await signedUrl(supabase, event.storage_path, event.image_url),
      specialPhrase: event.special_phrase ?? ""
    }))
  );

  const comparisonVotes = votesResult.data ?? [];
  const votes: Vote[] = (comparisonsResult.data ?? []).map((comparison) => {
    const selected: Partial<Record<PersonName, "A" | "B">> = {};
    comparisonVotes
      .filter((vote) => vote.comparison_id === comparison.id)
      .forEach((vote) => {
        selected[personByUserId(context, vote.user_id)] =
          vote.selected_inspiration_id === comparison.option_a_inspiration_id
            ? "A"
            : "B";
      });

    return {
      id: comparison.id,
      question: comparison.question ?? comparison.title,
      optionAId: comparison.option_a_inspiration_id,
      optionBId: comparison.option_b_inspiration_id,
      votes: selected,
      officialChoiceId: comparison.winner_inspiration_id ?? undefined
    };
  });

  const comments: Comment[] = (commentsResult.data ?? []).map((comment) => ({
    id: comment.id,
    inspirationId: comment.inspiration_id ?? "",
    parentId: comment.parent_id,
    content: comment.content,
    author: personByUserId(context, comment.created_by),
    authorId: comment.created_by,
    createdAt: comment.created_at,
    updatedAt: comment.updated_at
  }));

  const activityLog: ActivityLog[] = (logsResult.data ?? []).map((log) => ({
    id: log.id,
    actor: log.user_id ? personByUserId(context, log.user_id) : "Os dois",
    message: log.description,
    createdAt: log.created_at
  }));

  return ok({
    context,
    data: {
      users,
      settings,
      weddingCategories,
      houseRooms,
      inspirations,
      choices,
      tasks,
      budgetItems,
      timelineEvents,
      votes,
      comments,
      activityLog
    }
  });
}

export async function updateRemoteSettings(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  settings: Partial<AppSettings>
): Promise<ServiceResult<null>> {
  const { error: coupleError } = await supabase
    .from("couples")
    .update({
      name: settings.coupleName,
      wedding_date: settings.weddingDate,
      relationship_start_date: settings.relationshipDate,
      cover_image_url: settings.coverImage,
      main_phrase: settings.mainPhrase
    })
    .eq("id", context.couple.id);

  if (coupleError) {
    return fail(
      friendlyError(coupleError, "Não foi possível salvar as configurações.")
    );
  }

  const { error } = await supabase.from("couple_settings").upsert(
    {
      couple_id: context.couple.id,
      wedding_date: settings.weddingDate,
      relationship_start_date: settings.relationshipDate,
      main_phrase: settings.mainPhrase,
      cover_image_url: settings.coverImage,
      currency: settings.currency,
      theme: settings.theme,
      show_financial_values: settings.showValues
    },
    { onConflict: "couple_id" }
  );

  if (error) {
    return fail(
      friendlyError(error, "Não foi possível salvar as configurações.")
    );
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "update",
    entityType: "settings",
    description: "atualizou as configurações do casal."
  });

  return ok(null);
}

export async function createRemoteWeddingCategory(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  category: WeddingCategory
): Promise<ServiceResult<null>> {
  const { data, error } = await supabase
    .from("wedding_categories")
    .insert({
      couple_id: context.couple.id,
      name: category.name,
      description: category.description,
      cover_image_url: category.coverImage,
      status: weddingStatusToDb[category.status],
      progress: category.progress,
      estimated_budget: category.budgetEstimated,
      created_by: context.user.id
    })
    .select("id")
    .single();

  if (error) {
    return fail(friendlyError(error, "Não foi possível criar a categoria."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "create",
    entityType: "wedding_category",
    entityId: data.id,
    description: `criou a categoria "${category.name}" no casamento.`
  });

  return ok(null);
}

export async function createRemoteHouseRoom(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  room: HouseRoom
): Promise<ServiceResult<null>> {
  const { data, error } = await supabase
    .from("house_rooms")
    .insert({
      couple_id: context.couple.id,
      name: room.name,
      description: room.notes,
      style: room.style,
      color_palette: room.colorPalette,
      cover_image_url: room.coverImage,
      progress: room.progress,
      estimated_budget: room.budgetEstimated,
      created_by: context.user.id
    })
    .select("id")
    .single();

  if (error) {
    return fail(friendlyError(error, "Não foi possível criar o ambiente."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "create",
    entityType: "house_room",
    entityId: data.id,
    description: `criou o ambiente "${room.name}" na casa.`
  });

  return ok(null);
}

export async function updateRemoteHouseRoom(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  id: string,
  updates: Partial<HouseRoom>
): Promise<ServiceResult<null>> {
  const { error } = await supabase
    .from("house_rooms")
    .update({
      name: updates.name,
      description: updates.notes,
      style: updates.style,
      color_palette: updates.colorPalette,
      cover_image_url: updates.coverImage,
      progress: updates.progress,
      estimated_budget: updates.budgetEstimated
    })
    .eq("id", id);

  if (error) {
    return fail(friendlyError(error, "Não foi possível atualizar o ambiente."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "update",
    entityType: "house_room",
    entityId: id,
    description: "atualizou um ambiente da casa."
  });

  return ok(null);
}

function inspirationPayload(
  context: CurrentCouple,
  inspiration: Inspiration
): TableInsert<"inspirations"> {
  const type = dbType(inspiration.type);

  return {
    couple_id: context.couple.id,
    type,
    wedding_category_id:
      inspiration.type === "casamento" ? inspiration.categoryId ?? null : null,
    house_room_id: inspiration.type === "casa" ? inspiration.roomId ?? null : null,
    title: inspiration.title,
    description: inspiration.description,
    image_url: inspiration.storagePath ? "" : inspiration.imageUrl,
    storage_path: inspiration.storagePath ?? null,
    source_url: inspiration.sourceUrl ?? null,
    tags: inspiration.tags,
    status: inspiration.chosen ? "chosen" : "idea",
    is_couple_choice: inspiration.chosen,
    estimated_price: inspiration.estimatedValue ?? null,
    created_by: context.user.id
  };
}

async function ensureRemoteChoice(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  inspiration: Inspiration,
  inspirationId: string
) {
  const { data: existing } = await supabase
    .from("choices")
    .select("id")
    .eq("inspiration_id", inspirationId)
    .maybeSingle();

  if (existing) {
    return;
  }

  await supabase.from("choices").insert({
    couple_id: context.couple.id,
    type: dbType(inspiration.type),
    inspiration_id: inspirationId,
    wedding_category_id:
      inspiration.type === "casamento" ? inspiration.categoryId ?? null : null,
    house_room_id: inspiration.type === "casa" ? inspiration.roomId ?? null : null,
    title: inspiration.title,
    description: inspiration.notes || inspiration.description,
    estimated_value: inspiration.estimatedValue ?? null,
    status: choiceStatusToDb[inspiration.status] ?? "chosen",
    decided_by: context.user.id
  });
}

export async function createRemoteInspiration(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  inspiration: Inspiration
): Promise<ServiceResult<null>> {
  const { data, error } = await supabase
    .from("inspirations")
    .insert(inspirationPayload(context, inspiration))
    .select("id")
    .single();

  if (error) {
    return fail(friendlyError(error, "Não foi possível salvar a inspiração."));
  }

  if (inspiration.chosen) {
    await ensureRemoteChoice(supabase, context, inspiration, data.id);
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "create",
    entityType: "inspiration",
    entityId: data.id,
    description: `adicionou a inspiração "${inspiration.title}".`
  });

  return ok(null);
}

export async function updateRemoteInspiration(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  id: string,
  updates: Partial<Inspiration>
): Promise<ServiceResult<null>> {
  const updatePayload: Database["public"]["Tables"]["inspirations"]["Update"] = {
    title: updates.title,
    description: updates.description,
    image_url: updates.storagePath ? "" : updates.imageUrl,
    storage_path: updates.storagePath,
    source_url: updates.sourceUrl,
    tags: updates.tags,
    is_couple_choice: updates.chosen,
    estimated_price: updates.estimatedValue,
    status: updates.chosen ? "chosen" : undefined,
    wedding_category_id:
      updates.type === "casamento" ? updates.categoryId ?? null : undefined,
    house_room_id: updates.type === "casa" ? updates.roomId ?? null : undefined,
    type: updates.type ? dbType(updates.type) : undefined
  };

  const { error } = await supabase
    .from("inspirations")
    .update(updatePayload)
    .eq("id", id);

  if (error) {
    return fail(friendlyError(error, "Não foi possível editar a inspiração."));
  }

  if (updates.chosen) {
    const { data: current } = await supabase
      .from("inspirations")
      .select("*")
      .eq("id", id)
      .single();

    if (current) {
      await ensureRemoteChoice(
        supabase,
        context,
        {
          id,
          title: current.title,
          description: current.description ?? "",
          type: plannerType(current.type),
          imageUrl: current.image_url,
          storagePath: current.storage_path,
          sourceUrl: current.source_url,
          categoryId: current.wedding_category_id ?? undefined,
          roomId: current.house_room_id ?? undefined,
          author: personByUserId(context, current.created_by),
          createdAt: current.created_at,
          notes: current.description ?? "",
          tags: current.tags,
          favoritedBy: [],
          chosen: current.is_couple_choice,
          estimatedValue: numberValue(current.estimated_price),
          status: "Escolhido"
        },
        id
      );
    }
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "update",
    entityType: "inspiration",
    entityId: id,
    description: "editou uma inspiração."
  });

  return ok(null);
}

export async function deleteRemoteInspiration(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  id: string
): Promise<ServiceResult<null>> {
  const { error } = await supabase.from("inspirations").delete().eq("id", id);

  if (error) {
    return fail(friendlyError(error, "Não foi possível excluir a inspiração."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "delete",
    entityType: "inspiration",
    entityId: id,
    description: "excluiu uma inspiração."
  });

  return ok(null);
}

export async function toggleRemoteFavorite(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  inspirationId: string,
  isFavorited: boolean
): Promise<ServiceResult<null>> {
  const request = isFavorited
    ? supabase
        .from("inspiration_favorites")
        .delete()
        .eq("inspiration_id", inspirationId)
        .eq("user_id", context.user.id)
    : supabase.from("inspiration_favorites").insert({
        inspiration_id: inspirationId,
        user_id: context.user.id
      });

  const { error } = await request;

  if (error) {
    return fail(friendlyError(error, "Não foi possível atualizar o favorito."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: isFavorited ? "unfavorite" : "favorite",
    entityType: "inspiration",
    entityId: inspirationId,
    description: isFavorited
      ? "removeu uma inspiração dos favoritos."
      : "marcou uma inspiração como favorita."
  });

  return ok(null);
}

export async function chooseRemoteInspiration(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  inspiration: Inspiration
): Promise<ServiceResult<null>> {
  const result = await updateRemoteInspiration(supabase, context, inspiration.id, {
    chosen: true
  });

  if (!result.success) {
    return result;
  }

  await ensureRemoteChoice(supabase, context, inspiration, inspiration.id);

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "choose",
    entityType: "inspiration",
    entityId: inspiration.id,
    description: `escolheu "${inspiration.title}" como decisão do casal.`
  });

  return ok(null);
}

function categoryIds(
  data: PlannerData,
  item: { type: "casamento" | "casa"; category: string }
) {
  if (item.type === "casamento") {
    return {
      weddingCategoryId:
        data.weddingCategories.find((category) => category.name === item.category)
          ?.id ?? null,
      houseRoomId: null
    };
  }

  return {
    weddingCategoryId: null,
    houseRoomId:
      data.houseRooms.find((room) => room.name === item.category)?.id ?? null
  };
}

export async function createRemoteTask(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  data: PlannerData,
  task: Task
): Promise<ServiceResult<null>> {
  const ids = categoryIds(data, task);
  const assignedTo = userIdForPerson(context, task.responsible);
  const { data: inserted, error } = await supabase
    .from("tasks")
    .insert({
      couple_id: context.couple.id,
      type: dbType(task.type),
      wedding_category_id: ids.weddingCategoryId,
      house_room_id: ids.houseRoomId,
      title: task.title,
      description: task.description,
      assigned_to: assignedTo,
      assigned_to_both: task.responsible === "Os dois",
      due_date: task.dueDate || null,
      priority: taskPriorityToDb[task.priority],
      status: task.status === "Concluído" ? "completed" : "pending",
      kanban_column: taskColumnToDb[task.status],
      completed_at:
        task.status === "Concluído" ? new Date().toISOString() : null,
      created_by: context.user.id
    })
    .select("id")
    .single();

  if (error) {
    return fail(friendlyError(error, "Não foi possível salvar a tarefa."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "create",
    entityType: "task",
    entityId: inserted.id,
    description: `criou a tarefa "${task.title}".`
  });

  return ok(null);
}

export async function updateRemoteTask(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  data: PlannerData,
  id: string,
  updates: Partial<Task>
): Promise<ServiceResult<null>> {
  const ids =
    updates.type && updates.category
      ? categoryIds(data, {
          type: updates.type,
          category: updates.category
        })
      : { weddingCategoryId: undefined, houseRoomId: undefined };
  const assignedTo = updates.responsible
    ? userIdForPerson(context, updates.responsible)
    : undefined;

  const { error } = await supabase
    .from("tasks")
    .update({
      type: updates.type ? dbType(updates.type) : undefined,
      wedding_category_id: ids.weddingCategoryId,
      house_room_id: ids.houseRoomId,
      title: updates.title,
      description: updates.description,
      assigned_to: assignedTo,
      assigned_to_both:
        updates.responsible === undefined
          ? undefined
          : updates.responsible === "Os dois",
      due_date: updates.dueDate,
      priority: updates.priority ? taskPriorityToDb[updates.priority] : undefined,
      status: updates.status
        ? updates.status === "Concluído"
          ? "completed"
          : "pending"
        : undefined,
      kanban_column: updates.status ? taskColumnToDb[updates.status] : undefined,
      completed_at:
        updates.status === "Concluído" ? new Date().toISOString() : undefined
    })
    .eq("id", id);

  if (error) {
    return fail(friendlyError(error, "Não foi possível atualizar a tarefa."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "update",
    entityType: "task",
    entityId: id,
    description: "atualizou uma tarefa."
  });

  return ok(null);
}

export async function createRemoteBudgetItem(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  data: PlannerData,
  item: BudgetItem
): Promise<ServiceResult<null>> {
  const ids = categoryIds(data, item);
  const { data: inserted, error } = await supabase
    .from("budget_items")
    .insert({
      couple_id: context.couple.id,
      type: dbType(item.type),
      wedding_category_id: ids.weddingCategoryId,
      house_room_id: ids.houseRoomId,
      title: item.description,
      description: item.description,
      estimated_value: item.estimatedValue,
      actual_value: item.realValue,
      due_date: item.date || null,
      status: budgetStatusToDb[item.status],
      responsible_user_id: userIdForPerson(context, item.responsible),
      notes: item.note,
      created_by: context.user.id
    })
    .select("id")
    .single();

  if (error) {
    return fail(
      friendlyError(error, "Não foi possível salvar o item financeiro.")
    );
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "create",
    entityType: "budget_item",
    entityId: inserted.id,
    description: `registrou o item financeiro "${item.description}".`
  });

  return ok(null);
}

export async function createRemoteTimelineEvent(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  event: TimelineEvent
): Promise<ServiceResult<null>> {
  const { data, error } = await supabase
    .from("timeline_events")
    .insert({
      couple_id: context.couple.id,
      title: event.title,
      event_date: event.date || new Date().toISOString().slice(0, 10),
      description: event.description,
      image_url: event.imageUrl,
      special_phrase: event.specialPhrase,
      created_by: context.user.id
    })
    .select("id")
    .single();

  if (error) {
    return fail(friendlyError(error, "Não foi possível salvar o momento."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "create",
    entityType: "timeline_event",
    entityId: data.id,
    description: `registrou o momento "${event.title}" na história.`
  });

  return ok(null);
}

export async function castRemoteVote(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  vote: Vote,
  option: "A" | "B"
): Promise<ServiceResult<null>> {
  const selected =
    option === "A" ? vote.optionAId : vote.optionBId;
  const { error } = await supabase.from("comparison_votes").upsert(
    {
      comparison_id: vote.id,
      user_id: context.user.id,
      selected_inspiration_id: selected
    },
    { onConflict: "comparison_id,user_id" }
  );

  if (error) {
    return fail(friendlyError(error, "Não foi possível registrar o voto."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "vote",
    entityType: "comparison",
    entityId: vote.id,
    description: `votou na opção ${option}.`
  });

  return ok(null);
}

export async function setRemoteOfficialChoice(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  comparisonId: string,
  inspiration: Inspiration
): Promise<ServiceResult<null>> {
  const { error } = await supabase
    .from("comparisons")
    .update({
      winner_inspiration_id: inspiration.id,
      status: "closed"
    })
    .eq("id", comparisonId);

  if (error) {
    return fail(friendlyError(error, "Não foi possível salvar a comparação."));
  }

  await chooseRemoteInspiration(supabase, context, inspiration);

  return ok(null);
}

export async function createRemoteComment(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  inspirationId: string,
  content: string
): Promise<ServiceResult<null>> {
  const { error } = await supabase.from("comments").insert({
    couple_id: context.couple.id,
    inspiration_id: inspirationId,
    content,
    created_by: context.user.id
  });

  if (error) {
    return fail(friendlyError(error, "Não foi possível salvar o comentário."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "comment",
    entityType: "inspiration",
    entityId: inspirationId,
    description: "comentou em uma inspiração."
  });

  return ok(null);
}

export async function deleteRemoteComment(
  supabase: SupabaseClient<Database>,
  context: CurrentCouple,
  commentId: string
): Promise<ServiceResult<null>> {
  const { error } = await supabase.from("comments").delete().eq("id", commentId);

  if (error) {
    return fail(friendlyError(error, "Não foi possível excluir o comentário."));
  }

  await logActivity(supabase, {
    coupleId: context.couple.id,
    action: "delete",
    entityType: "comment",
    entityId: commentId,
    description: "excluiu um comentário."
  });

  return ok(null);
}
