"use client";

import { Heart } from "lucide-react";
import { usePlanner } from "@/components/layout/planner-provider";

export function CoupleAvatar() {
  const { currentUser, data } = usePlanner();

  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-11 w-16 items-center justify-center">
        <span className="absolute left-0 grid h-10 w-10 place-items-center rounded-full border border-white bg-cocoa text-sm font-bold text-white shadow-soft">
          A
        </span>
        <span className="absolute right-0 grid h-10 w-10 place-items-center rounded-full border border-white bg-rose text-sm font-bold text-ink shadow-soft">
          L
        </span>
        <span className="absolute bottom-0 left-1/2 grid h-5 w-5 -translate-x-1/2 place-items-center rounded-full bg-ivory text-gold shadow">
          <Heart className="h-3 w-3 fill-gold" />
        </span>
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-ink">
          {currentUser ? currentUser.name : data.settings.coupleName}
        </p>
        <p className="truncate text-xs text-muted">Do Sim ao Nosso Lar</p>
      </div>
    </div>
  );
}
