"use client";

import {
  CalendarHeart,
  CheckCircle2,
  HeartHandshake,
  Home,
  Images,
  ListTodo,
  PiggyBank,
  Settings,
  Sparkles,
  Warehouse
} from "lucide-react";

export const navigationItems = [
  { href: "/", label: "Início", icon: Home },
  { href: "/casamento", label: "Nosso Casamento", icon: CalendarHeart },
  { href: "/casa", label: "Nossa Casa", icon: Warehouse },
  { href: "/inspiracoes", label: "Inspirações", icon: Images },
  { href: "/escolhas", label: "Nossas Escolhas", icon: CheckCircle2 },
  { href: "/financeiro", label: "Planejamento Financeiro", icon: PiggyBank },
  { href: "/tarefas", label: "Tarefas", icon: ListTodo },
  { href: "/historia", label: "Nossa História", icon: HeartHandshake },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
  { href: "/#nosso-sonho", label: "Nosso sonho", icon: Sparkles }
];
