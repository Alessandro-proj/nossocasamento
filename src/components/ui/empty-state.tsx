import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-card border border-dashed border-cocoa/20 bg-ivory/75 p-8 text-center">
      <Icon className="mx-auto h-10 w-10 text-gold" />
      <h3 className="mt-4 font-heading text-2xl font-semibold text-ink">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted">
        {description}
      </p>
    </div>
  );
}
