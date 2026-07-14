export type PersonName = "Alessandro" | "Larissa";
export type ResponsibleName = PersonName | "Os dois";
export type InspirationType = "casamento" | "casa";
export type WeddingStatus =
  | "Não iniciado"
  | "Pesquisando"
  | "Em decisão"
  | "Escolhido"
  | "Contratado"
  | "Concluído";
export type TaskStatus =
  | "Ideias"
  | "Para pesquisar"
  | "Em andamento"
  | "Aguardando decisão"
  | "Concluído";
export type TaskPriority = "Baixa" | "Média" | "Alta" | "Urgente";
export type BudgetStatus =
  | "Planejado"
  | "Pesquisando"
  | "Orçado"
  | "Pago parcialmente"
  | "Pago"
  | "Cancelado";
export type ChoiceStatus =
  | "Escolhido"
  | "Aguardando orçamento"
  | "Aguardando compra"
  | "Comprado"
  | "Contratado"
  | "Concluído";

export interface User {
  id: string;
  name: PersonName;
  initials: string;
  color: string;
  email?: string;
}

export interface AppSettings {
  coupleName: string;
  relationshipDate: string;
  weddingDate: string;
  weddingYear: string;
  mainPhrase: string;
  coverImage: string;
  currency: string;
  theme: string;
  showValues: boolean;
}

export interface WeddingCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  coverImage: string;
  status: WeddingStatus;
  progress: number;
  budgetEstimated: number;
  notes: string;
  vendors: string[];
}

export interface ChecklistItem {
  id: string;
  title: string;
  done: boolean;
}

export interface HouseRoom {
  id: string;
  slug: string;
  name: string;
  style: string;
  colorPalette: string[];
  coverImage: string;
  progress: number;
  budgetEstimated: number;
  notes: string;
  furniture: string[];
  lighting: string[];
  finishes: string[];
  decor: string[];
  appliances: string[];
  priorityItems: string[];
  checklist: ChecklistItem[];
}

export interface Inspiration {
  id: string;
  title: string;
  description: string;
  type: InspirationType;
  imageUrl: string;
  storagePath?: string | null;
  sourceUrl?: string | null;
  categoryId?: string;
  roomId?: string;
  author: PersonName;
  createdAt: string;
  notes: string;
  tags: string[];
  favoritedBy: PersonName[];
  chosen: boolean;
  chosenAt?: string;
  estimatedValue?: number;
  status: ChoiceStatus;
}

export interface Comment {
  id: string;
  inspirationId: string;
  parentId?: string | null;
  content: string;
  author: PersonName;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Choice {
  id: string;
  inspirationId: string;
  name: string;
  type: InspirationType;
  category: string;
  decidedAt: string;
  note: string;
  estimatedValue: number;
  status: ChoiceStatus;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  type: InspirationType;
  category: string;
  responsible: ResponsibleName;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes: string;
  createdAt: string;
}

export interface BudgetItem {
  id: string;
  type: InspirationType;
  category: string;
  description: string;
  estimatedValue: number;
  realValue: number;
  date: string;
  status: BudgetStatus;
  responsible: ResponsibleName;
  note: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  date: string;
  description: string;
  imageUrl: string;
  specialPhrase: string;
}

export interface Vote {
  id: string;
  question: string;
  optionAId: string;
  optionBId: string;
  votes: Partial<Record<PersonName, "A" | "B">>;
  officialChoiceId?: string;
}

export interface ActivityLog {
  id: string;
  actor: ResponsibleName;
  message: string;
  createdAt: string;
}

export interface PlannerData {
  users: User[];
  settings: AppSettings;
  weddingCategories: WeddingCategory[];
  houseRooms: HouseRoom[];
  inspirations: Inspiration[];
  choices: Choice[];
  tasks: Task[];
  budgetItems: BudgetItem[];
  timelineEvents: TimelineEvent[];
  votes: Vote[];
  comments: Comment[];
  activityLog: ActivityLog[];
}
