import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
  className
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  detail?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-white/70 bg-ivory/82 p-4 shadow-sm sm:p-5",
        className
      )}
    >
      <div className="mb-4 grid h-10 w-10 place-items-center rounded-card bg-gold/15 text-gold">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold leading-5 text-muted">{label}</p>
      <p className="mt-1 break-words font-heading text-2xl font-semibold leading-tight text-ink sm:text-3xl">
        {value}
      </p>
      {detail ? <p className="mt-1 text-xs leading-5 text-muted">{detail}</p> : null}
    </div>
  );
}
