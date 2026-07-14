import type {
  BudgetStatus,
  ChoiceStatus,
  PersonName,
  TaskPriority,
  TaskStatus,
  WeddingStatus
} from "@/types/planner";

export const weddingStatusFromDb: Record<string, WeddingStatus> = {
  not_started: "Não iniciado",
  researching: "Pesquisando",
  deciding: "Em decisão",
  chosen: "Escolhido",
  contracted: "Contratado",
  completed: "Concluído"
};

export const weddingStatusToDb: Record<WeddingStatus, string> = {
  "Não iniciado": "not_started",
  Pesquisando: "researching",
  "Em decisão": "deciding",
  Escolhido: "chosen",
  Contratado: "contracted",
  Concluído: "completed"
};

export const taskColumnFromDb: Record<string, TaskStatus> = {
  ideas: "Ideias",
  research: "Para pesquisar",
  in_progress: "Em andamento",
  awaiting_decision: "Aguardando decisão",
  completed: "Concluído"
};

export const taskColumnToDb: Record<TaskStatus, string> = {
  Ideias: "ideas",
  "Para pesquisar": "research",
  "Em andamento": "in_progress",
  "Aguardando decisão": "awaiting_decision",
  Concluído: "completed"
};

export const taskPriorityFromDb: Record<string, TaskPriority> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  urgent: "Urgente"
};

export const taskPriorityToDb: Record<TaskPriority, string> = {
  Baixa: "low",
  Média: "medium",
  Alta: "high",
  Urgente: "urgent"
};

export const budgetStatusFromDb: Record<string, BudgetStatus> = {
  planned: "Planejado",
  researching: "Pesquisando",
  quoted: "Orçado",
  partially_paid: "Pago parcialmente",
  paid: "Pago",
  cancelled: "Cancelado"
};

export const budgetStatusToDb: Record<BudgetStatus, string> = {
  Planejado: "planned",
  Pesquisando: "researching",
  Orçado: "quoted",
  "Pago parcialmente": "partially_paid",
  Pago: "paid",
  Cancelado: "cancelled"
};

export const choiceStatusFromDb: Record<string, ChoiceStatus> = {
  chosen: "Escolhido",
  awaiting_quote: "Aguardando orçamento",
  awaiting_purchase: "Aguardando compra",
  purchased: "Comprado",
  contracted: "Contratado",
  completed: "Concluído",
  cancelled: "Escolhido"
};

export const choiceStatusToDb: Record<ChoiceStatus, string> = {
  Escolhido: "chosen",
  "Aguardando orçamento": "awaiting_quote",
  "Aguardando compra": "awaiting_purchase",
  Comprado: "purchased",
  Contratado: "contracted",
  Concluído: "completed"
};

export function toPersonName(name: string | null | undefined): PersonName {
  const normalized = (name ?? "").toLowerCase();
  return normalized.includes("larissa") ? "Larissa" : "Alessandro";
}

export function colorForPerson(name: PersonName) {
  return name === "Larissa" ? "#D8B4A0" : "#665348";
}
