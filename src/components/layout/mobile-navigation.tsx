"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarHeart,
  Home,
  Images,
  ListTodo,
  Menu,
  Warehouse
} from "lucide-react";
import { cn } from "@/lib/cn";

const items = [
  { href: "/", label: "Início", icon: Home },
  { href: "/casamento", label: "Casamento", icon: CalendarHeart },
  { href: "/casa", label: "Casa", icon: Warehouse },
  { href: "/inspiracoes", label: "Mural", icon: Images },
  { href: "/tarefas", label: "Tarefas", icon: ListTodo },
  { href: "/configuracoes", label: "Mais", icon: Menu }
];

export function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-cocoa/10 bg-ivory/95 px-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))] pt-2 shadow-soft backdrop-blur-xl sm:px-2 lg:hidden">
      <div className="grid grid-cols-6 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[3.35rem] flex-col items-center justify-center gap-1 rounded-card px-1 text-[10px] font-semibold leading-none text-muted sm:min-h-14 sm:text-[11px]",
                active && "bg-ink text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
