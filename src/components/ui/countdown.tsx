"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarHeart } from "lucide-react";
import { Button } from "@/components/ui/button";

function calculate(targetDate: string) {
  const target = new Date(`${targetDate}T00:00:00`).getTime();
  const diff = Math.max(0, target - Date.now());

  return {
    dias: Math.floor(diff / (1000 * 60 * 60 * 24)),
    horas: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutos: Math.floor((diff / (1000 * 60)) % 60),
    segundos: Math.floor((diff / 1000) % 60)
  };
}

export function Countdown({
  targetDate,
  onDefineDate
}: {
  targetDate: string;
  onDefineDate?: () => void;
}) {
  const empty = useMemo(
    () => ({
      dias: 0,
      horas: 0,
      minutos: 0,
      segundos: 0
    }),
    []
  );
  const [time, setTime] = useState(targetDate ? calculate(targetDate) : empty);

  useEffect(() => {
    if (!targetDate) {
      setTime(empty);
      return;
    }

    const interval = window.setInterval(() => {
      setTime(calculate(targetDate));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [empty, targetDate]);

  if (!targetDate) {
    return (
      <div className="rounded-card border border-gold/30 bg-ivory/80 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <CalendarHeart className="mt-1 h-5 w-5 text-gold" />
          <div>
            <p className="font-heading text-xl font-semibold leading-tight text-ink sm:text-2xl">
              A nossa grande data ainda está sendo escolhida.
            </p>
            <p className="mt-1 text-sm leading-6 text-muted">
              Por enquanto, o ano de 2028 fica guardado como promessa.
            </p>
            {onDefineDate ? (
              <Button className="mt-4 w-full sm:w-auto" variant="secondary" onClick={onDefineDate}>
                Definir data do casamento
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
      {Object.entries(time).map(([label, value]) => (
        <div
          key={label}
          className="rounded-card border border-white/65 bg-ivory/80 p-2 text-center shadow-sm sm:p-3"
        >
          <p className="font-heading text-2xl font-semibold text-ink sm:text-3xl">
            {String(value).padStart(2, "0")}
          </p>
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted sm:text-[11px] sm:tracking-[0.18em]">
            {label}
          </p>
        </div>
      ))}
    </div>
  );
}
