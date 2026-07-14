import { cn } from "@/lib/cn";

const colorByTone = {
  neutral: "border-muted/20 bg-muted/10 text-muted",
  rose: "border-rose/40 bg-rose/15 text-cocoa",
  sage: "border-sage/40 bg-sage/20 text-ink",
  gold: "border-gold/40 bg-gold/15 text-cocoa",
  dark: "border-ink/20 bg-ink/10 text-ink"
};

export function StatusBadge({
  children,
  tone = "neutral",
  className
}: {
  children: React.ReactNode;
  tone?: keyof typeof colorByTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-card border px-2.5 py-1 text-xs font-semibold leading-tight",
        colorByTone[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
