"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { initialData } from "@/data/initial-data";
import { signInWithEmail, signOut as signOutRemote } from "@/services/auth.service";
import {
  castRemoteVote,
  chooseRemoteInspiration,
  createRemoteBudgetItem,
  createRemoteComment,
  createRemoteHouseRoom,
  createRemoteInspiration,
  createRemoteTask,
  createRemoteTimelineEvent,
  createRemoteWeddingCategory,
  deleteRemoteComment,
  deleteRemoteInspiration,
  loadPlannerSnapshot,
  setRemoteOfficialChoice,
  toggleRemoteFavorite,
  updateRemoteHouseRoom,
  updateRemoteInspiration,
  updateRemoteSettings,
  updateRemoteTask
} from "@/services/planner-data.service";
import type { Database } from "@/types/database.types";
import type { CurrentCouple, ServiceResult } from "@/types/domain";
import type {
  BudgetItem,
  Comment,
  HouseRoom,
  Inspiration,
  PersonName,
  PlannerData,
  Task,
  TaskStatus,
  TimelineEvent,
  User,
  WeddingCategory
} from "@/types/planner";
import { createClient } from "@/utils/supabase/client";

interface PlannerContextValue {
  data: PlannerData;
  currentUser: User | null;
  currentCouple: CurrentCouple | null;
  coupleId: string | null;
  ready: boolean;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<ServiceResult<null>>;
  selectUser: (user: User) => void;
  signOut: () => Promise<void>;
  reload: () => Promise<void>;
  replaceData: (data: PlannerData) => Promise<void>;
  resetData: () => void;
  updateSettings: (settings: Partial<PlannerData["settings"]>) => Promise<void>;
  addInspiration: (inspiration: Inspiration) => Promise<void>;
  updateInspiration: (
    id: string,
    updates: Partial<Inspiration>
  ) => Promise<void>;
  deleteInspiration: (id: string) => Promise<void>;
  toggleFavorite: (id: string, person?: PersonName) => Promise<void>;
  markInspirationChosen: (id: string) => Promise<void>;
  addTask: (task: Task) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  moveTask: (id: string, status: TaskStatus) => Promise<void>;
  addBudgetItem: (item: BudgetItem) => Promise<void>;
  addWeddingCategory: (category: WeddingCategory) => Promise<void>;
  addHouseRoom: (room: HouseRoom) => Promise<void>;
  updateHouseRoom: (id: string, updates: Partial<HouseRoom>) => Promise<void>;
  toggleRoomChecklist: (roomId: string, checklistId: string) => void;
  addTimelineEvent: (event: TimelineEvent) => Promise<void>;
  castVote: (
    voteId: string,
    person: PersonName,
    option: "A" | "B"
  ) => Promise<void>;
  setOfficialVoteChoice: (
    voteId: string,
    inspirationId: string
  ) => Promise<void>;
  addComment: (inspirationId: string, content: string) => Promise<void>;
  deleteComment: (comment: Comment) => Promise<void>;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

function supabaseClientOrNull() {
  try {
    return createClient();
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error(error);
    }
    return null;
  }
}

function showError(message: string) {
  window.alert(message);
}

function mapCurrentUser(context: CurrentCouple | null): User | null {
  if (!context) {
    return null;
  }

  const user = context.profiles.find((profile) => profile.id === context.user.id);
  const displayName = user?.display_name ?? context.profile.display_name;
  const isLarissa = displayName.toLowerCase().includes("larissa");
  const name: PersonName = isLarissa ? "Larissa" : "Alessandro";

  return {
    id: context.user.id,
    name,
    initials: name.slice(0, 1),
    color: isLarissa ? "#D8B4A0" : "#665348",
    email: context.user.email
  };
}

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [supabase] = useState<SupabaseClient<Database> | null>(
    supabaseClientOrNull
  );
  const [data, setData] = useState<PlannerData>(initialData);
  const [currentCouple, setCurrentCouple] = useState<CurrentCouple | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!supabase) {
      setReady(true);
      setCurrentUser(null);
      setCurrentCouple(null);
      setError(
        "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
      );
      return;
    }

    setLoading(true);
    const result = await loadPlannerSnapshot(supabase);

    if (!result.success) {
      setData(initialData);
      setCurrentUser(null);
      setCurrentCouple(null);
      setError(result.error);
      setReady(true);
      setLoading(false);
      return;
    }

    setData(result.data.data);
    setCurrentCouple(result.data.context);
    setCurrentUser(mapCurrentUser(result.data.context));
    setError(null);
    setReady(true);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(() => {
      void reload();
    });

    return () => subscription.unsubscribe();
  }, [reload, supabase]);

  useEffect(() => {
    if (!supabase || !currentCouple) {
      return;
    }

    const tables = [
      "inspirations",
      "inspiration_favorites",
      "comments",
      "tasks",
      "comparisons",
      "comparison_votes"
    ];
    const channel = supabase.channel(`planner-data:${currentCouple.couple.id}`);

    tables.forEach((table) => {
      channel.on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table
        },
        () => {
          void reload();
        }
      );
    });

    channel.subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [currentCouple, reload, supabase]);

  const runRemote = useCallback(
    async (operation: () => Promise<ServiceResult<null>>) => {
      if (!supabase || !currentCouple) {
        showError("Sua sessão expirou. Entre novamente.");
        return;
      }

      const result = await operation();

      if (!result.success) {
        showError(result.error);
        await reload();
        return;
      }

      await reload();
    },
    [currentCouple, reload, supabase]
  );

  const value = useMemo<PlannerContextValue>(
    () => ({
      data,
      currentUser,
      currentCouple,
      coupleId: currentCouple?.couple.id ?? null,
      ready,
      loading,
      error,
      async login(email, password) {
        if (!supabase) {
          return {
            success: false,
            error:
              "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
          };
        }

        const result = await signInWithEmail(supabase, email, password);

        if (result.success) {
          await reload();
        }

        return result;
      },
      selectUser() {
        showError("Use e-mail e senha para entrar com segurança.");
      },
      async signOut() {
        if (supabase) {
          await signOutRemote(supabase);
        }
        setCurrentUser(null);
        setCurrentCouple(null);
        setData(initialData);
      },
      reload,
      async replaceData(backup) {
        if (!supabase || !currentCouple) {
          showError("Entre novamente antes de importar um backup.");
          return;
        }

        const existingCategoryNames = new Set(
          data.weddingCategories.map((category) => category.name)
        );
        const existingRoomNames = new Set(data.houseRooms.map((room) => room.name));
        const existingTaskTitles = new Set(data.tasks.map((task) => task.title));
        const existingBudgetTitles = new Set(
          data.budgetItems.map((item) => item.description)
        );

        for (const category of backup.weddingCategories) {
          if (!existingCategoryNames.has(category.name)) {
            await createRemoteWeddingCategory(supabase, currentCouple, category);
          }
        }

        for (const room of backup.houseRooms) {
          if (!existingRoomNames.has(room.name)) {
            await createRemoteHouseRoom(supabase, currentCouple, room);
          }
        }

        for (const inspiration of backup.inspirations) {
          if (
            !data.inspirations.some((item) => item.title === inspiration.title)
          ) {
            await createRemoteInspiration(supabase, currentCouple, inspiration);
          }
        }

        for (const task of backup.tasks) {
          if (!existingTaskTitles.has(task.title)) {
            await createRemoteTask(supabase, currentCouple, data, task);
          }
        }

        for (const item of backup.budgetItems) {
          if (!existingBudgetTitles.has(item.description)) {
            await createRemoteBudgetItem(supabase, currentCouple, data, item);
          }
        }

        for (const event of backup.timelineEvents) {
          if (!data.timelineEvents.some((item) => item.title === event.title)) {
            await createRemoteTimelineEvent(supabase, currentCouple, event);
          }
        }

        await reload();
      },
      resetData() {
        showError(
          "A limpeza total dos dados compartilhados deve ser feita no Supabase. Use o backup antes de apagar registros."
        );
      },
      updateSettings(settings) {
        return runRemote(() =>
          updateRemoteSettings(supabase!, currentCouple!, {
            ...data.settings,
            ...settings
          })
        );
      },
      addInspiration(inspiration) {
        return runRemote(() =>
          createRemoteInspiration(supabase!, currentCouple!, inspiration)
        );
      },
      updateInspiration(id, updates) {
        return runRemote(() =>
          updateRemoteInspiration(supabase!, currentCouple!, id, updates)
        );
      },
      deleteInspiration(id) {
        return runRemote(() =>
          deleteRemoteInspiration(supabase!, currentCouple!, id)
        );
      },
      toggleFavorite(id) {
        const inspiration = data.inspirations.find((item) => item.id === id);
        const isFavorited = Boolean(
          currentUser && inspiration?.favoritedBy.includes(currentUser.name)
        );
        return runRemote(() =>
          toggleRemoteFavorite(supabase!, currentCouple!, id, isFavorited)
        );
      },
      markInspirationChosen(id) {
        const inspiration = data.inspirations.find((item) => item.id === id);

        if (!inspiration) {
          return Promise.resolve();
        }

        return runRemote(() =>
          chooseRemoteInspiration(supabase!, currentCouple!, inspiration)
        );
      },
      addTask(task) {
        return runRemote(() =>
          createRemoteTask(supabase!, currentCouple!, data, {
            ...task,
            notes: task.notes ?? ""
          })
        );
      },
      updateTask(id, updates) {
        return runRemote(() =>
          updateRemoteTask(supabase!, currentCouple!, data, id, updates)
        );
      },
      moveTask(id, status) {
        return runRemote(() =>
          updateRemoteTask(supabase!, currentCouple!, data, id, { status })
        );
      },
      addBudgetItem(item) {
        return runRemote(() =>
          createRemoteBudgetItem(supabase!, currentCouple!, data, item)
        );
      },
      addWeddingCategory(category) {
        return runRemote(() =>
          createRemoteWeddingCategory(supabase!, currentCouple!, category)
        );
      },
      addHouseRoom(room) {
        return runRemote(() =>
          createRemoteHouseRoom(supabase!, currentCouple!, room)
        );
      },
      updateHouseRoom(id, updates) {
        return runRemote(() =>
          updateRemoteHouseRoom(supabase!, currentCouple!, id, updates)
        );
      },
      toggleRoomChecklist(roomId, checklistId) {
        setData((current) => ({
          ...current,
          houseRooms: current.houseRooms.map((room) => {
            if (room.id !== roomId) {
              return room;
            }

            return {
              ...room,
              checklist: room.checklist.map((item) =>
                item.id === checklistId ? { ...item, done: !item.done } : item
              )
            };
          })
        }));
      },
      addTimelineEvent(event) {
        return runRemote(() =>
          createRemoteTimelineEvent(supabase!, currentCouple!, event)
        );
      },
      castVote(voteId, _person, option) {
        const vote = data.votes.find((item) => item.id === voteId);

        if (!vote) {
          return Promise.resolve();
        }

        return runRemote(() =>
          castRemoteVote(supabase!, currentCouple!, vote, option)
        );
      },
      setOfficialVoteChoice(voteId, inspirationId) {
        const inspiration = data.inspirations.find(
          (item) => item.id === inspirationId
        );

        if (!inspiration) {
          return Promise.resolve();
        }

        return runRemote(() =>
          setRemoteOfficialChoice(
            supabase!,
            currentCouple!,
            voteId,
            inspiration
          )
        );
      },
      addComment(inspirationId, content) {
        return runRemote(() =>
          createRemoteComment(supabase!, currentCouple!, inspirationId, content)
        );
      },
      deleteComment(comment) {
        if (comment.authorId !== currentUser?.id) {
          showError("Você só pode excluir seus próprios comentários.");
          return Promise.resolve();
        }

        return runRemote(() =>
          deleteRemoteComment(supabase!, currentCouple!, comment.id)
        );
      }
    }),
    [
      currentCouple,
      currentUser,
      data,
      error,
      loading,
      ready,
      reload,
      runRemote,
      supabase
    ]
  );

  return (
    <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
  );
}

export function usePlanner() {
  const context = useContext(PlannerContext);

  if (!context) {
    throw new Error("usePlanner must be used inside PlannerProvider");
  }

  return context;
}

export function useCurrentCouple() {
  const { currentCouple, currentUser, loading, signOut } = usePlanner();

  return {
    user: currentCouple?.user ?? null,
    profile: currentCouple?.profile ?? null,
    couple: currentCouple?.couple ?? null,
    members: currentCouple?.members ?? [],
    loading,
    logout: signOut,
    displayUser: currentUser
  };
}
