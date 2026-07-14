import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export const formLabelClassName = "grid gap-2 text-sm font-semibold text-ink";

export const formLabelTextClassName =
  "inline-flex items-center gap-2 text-sm font-semibold text-ink";

export const formInputClassName =
  "min-h-14 w-full rounded-card border border-cocoa/15 bg-white/90 px-4 py-3 text-base font-medium text-ink shadow-[0_10px_24px_rgba(48,43,40,0.05)] outline-none transition placeholder:text-muted/55 focus:border-gold focus:ring-4 focus:ring-gold/15";

export const formTextareaClassName = cn(
  formInputClassName,
  "min-h-28 resize-y leading-6"
);

export const formActionsClassName =
  "mt-2 flex flex-col-reverse gap-3 rounded-card border border-gold/10 bg-linen/75 p-3 sm:flex-row sm:items-center sm:justify-end [&>button]:w-full sm:[&>button]:w-auto";

export const formCheckboxClassName =
  "flex items-center gap-3 rounded-card border border-gold/20 bg-gold/10 p-3 text-sm font-semibold text-cocoa shadow-[0_10px_24px_rgba(184,154,94,0.08)]";

export function FieldLabel({
  label,
  icon: Icon,
  children,
  error,
  className
}: {
  label: string;
  icon?: LucideIcon;
  children: ReactNode;
  error?: string;
  className?: string;
}) {
  return (
    <label className={cn(formLabelClassName, className)}>
      <span className={formLabelTextClassName}>
        {Icon ? <Icon className="h-4 w-4 text-gold" /> : null}
        {label}
      </span>
      {children}
      {error ? <span className="text-xs text-red-600">{error}</span> : null}
    </label>
  );
}
