"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { CoupleAvatar } from "@/components/layout/couple-avatar";
import { navigationItems } from "@/components/layout/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { usePlanner } from "@/components/layout/planner-provider";

export function AppSidebar() {
  const pathname = usePathname();
  const { signOut } = usePlanner();

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-72 border-r border-cocoa/10 bg-ivory/90 px-5 py-6 shadow-soft backdrop-blur-xl lg:flex lg:flex-col">
      <Link href="/" className="mb-7 block">
        <CoupleAvatar />
      </Link>
      <nav className="flex flex-1 flex-col gap-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const baseHref = item.href.split("#")[0];
          const active =
            baseHref === "/"
              ? pathname === "/" && !item.href.includes("#")
              : pathname === baseHref || pathname.startsWith(`${baseHref}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-card px-3 py-3 text-sm font-semibold text-muted transition hover:bg-cocoa/10 hover:text-ink",
                active && "bg-ink text-white shadow-soft hover:bg-ink hover:text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-6 rounded-card border border-gold/25 bg-gold/10 p-4">
        <p className="font-script text-3xl text-cocoa">Alessandro & Larissa</p>
        <p className="mt-2 text-xs leading-5 text-muted">
          Um painel particular para guardar decisões, inspirações e próximos
          passos.
        </p>
      </div>
      <Button
        variant="ghost"
        className="mt-4 w-full justify-start"
        onClick={signOut}
        icon={<LogOut className="h-4 w-4" />}
      >
        Trocar perfil
      </Button>
    </aside>
  );
}
