import { initialData } from "@/data/initial-data";
import type {
  BudgetItem,
  Inspiration,
  PlannerData,
  Task,
  User
} from "@/types/planner";

const STORAGE_KEY = "do-sim-ao-nosso-lar:data:v1";
const USER_KEY = "do-sim-ao-nosso-lar:user:v1";

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function cloneInitialData(): PlannerData {
  return structuredClone(initialData);
}

function mergeWithInitialData(data: Partial<PlannerData>): PlannerData {
  return {
    ...cloneInitialData(),
    ...data,
    settings: {
      ...initialData.settings,
      ...data.settings
    },
    users: data.users ?? initialData.users,
    weddingCategories: data.weddingCategories ?? initialData.weddingCategories,
    houseRooms: data.houseRooms ?? initialData.houseRooms,
    inspirations: data.inspirations ?? initialData.inspirations,
    choices: data.choices ?? initialData.choices,
    tasks: data.tasks ?? initialData.tasks,
    budgetItems: data.budgetItems ?? initialData.budgetItems,
    timelineEvents: data.timelineEvents ?? initialData.timelineEvents,
    votes: data.votes ?? initialData.votes,
    comments: data.comments ?? initialData.comments,
    activityLog: data.activityLog ?? initialData.activityLog
  };
}

export const storageService = {
  getPlannerData(): PlannerData {
    if (!canUseStorage()) {
      return cloneInitialData();
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      const seeded = cloneInitialData();
      this.savePlannerData(seeded);
      return seeded;
    }

    try {
      return mergeWithInitialData(JSON.parse(raw) as Partial<PlannerData>);
    } catch {
      return cloneInitialData();
    }
  },

  savePlannerData(data: PlannerData) {
    if (canUseStorage()) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  },

  resetPlannerData() {
    const seeded = cloneInitialData();
    this.savePlannerData(seeded);
    return seeded;
  },

  hasLocalPlannerData() {
    return canUseStorage() && window.localStorage.getItem(STORAGE_KEY) !== null;
  },

  readLocalPlannerData() {
    if (!canUseStorage()) {
      return null;
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    try {
      return mergeWithInitialData(JSON.parse(raw) as Partial<PlannerData>);
    } catch {
      return null;
    }
  },

  clearLocalPlannerData() {
    if (canUseStorage()) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  },

  getCurrentUser(): User | null {
    if (!canUseStorage()) {
      return null;
    }

    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },

  setCurrentUser(user: User | null) {
    if (!canUseStorage()) {
      return;
    }

    if (!user) {
      window.localStorage.removeItem(USER_KEY);
      return;
    }

    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  getInspirations() {
    return this.getPlannerData().inspirations;
  },

  saveInspiration(inspiration: Inspiration) {
    const data = this.getPlannerData();
    const exists = data.inspirations.some((item) => item.id === inspiration.id);
    const next = {
      ...data,
      inspirations: exists
        ? data.inspirations.map((item) =>
            item.id === inspiration.id ? inspiration : item
          )
        : [inspiration, ...data.inspirations]
    };
    this.savePlannerData(next);
    return next;
  },

  updateInspiration(id: string, updates: Partial<Inspiration>) {
    const data = this.getPlannerData();
    const next = {
      ...data,
      inspirations: data.inspirations.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      )
    };
    this.savePlannerData(next);
    return next;
  },

  deleteInspiration(id: string) {
    const data = this.getPlannerData();
    const next = {
      ...data,
      inspirations: data.inspirations.filter((item) => item.id !== id),
      choices: data.choices.filter((item) => item.inspirationId !== id)
    };
    this.savePlannerData(next);
    return next;
  },

  getTasks() {
    return this.getPlannerData().tasks;
  },

  saveTask(task: Task) {
    const data = this.getPlannerData();
    const exists = data.tasks.some((item) => item.id === task.id);
    const next = {
      ...data,
      tasks: exists
        ? data.tasks.map((item) => (item.id === task.id ? task : item))
        : [task, ...data.tasks]
    };
    this.savePlannerData(next);
    return next;
  },

  getBudgetItems() {
    return this.getPlannerData().budgetItems;
  },

  saveBudgetItem(item: BudgetItem) {
    const data = this.getPlannerData();
    const exists = data.budgetItems.some((budget) => budget.id === item.id);
    const next = {
      ...data,
      budgetItems: exists
        ? data.budgetItems.map((budget) =>
            budget.id === item.id ? item : budget
          )
        : [item, ...data.budgetItems]
    };
    this.savePlannerData(next);
    return next;
  },

  exportBackup(data?: PlannerData) {
    return JSON.stringify(data ?? this.getPlannerData(), null, 2);
  },

  importBackup(data: PlannerData) {
    const merged = mergeWithInitialData(data);
    this.savePlannerData(merged);
    return merged;
  }
};
