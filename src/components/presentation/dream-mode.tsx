"use client";

import { useEffect, useMemo, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { usePlanner } from "@/components/layout/planner-provider";

export function DreamMode() {
  const { data } = usePlanner();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const slides = useMemo(
    () =>
      data.inspirations.slice(0, 8).map((inspiration) => ({
        title: inspiration.title,
        text: inspiration.description,
        image: inspiration.imageUrl,
        phrase: inspiration.chosen
          ? "Uma escolha que já tem lugar na história de vocês."
          : "Uma ideia guardada para conversar com carinho."
      })),
    [data.inspirations]
  );

  useEffect(() => {
    if (!open || slides.length === 0) {
      return;
    }

    const interval = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 4200);

    return () => window.clearInterval(interval);
  }, [open, slides.length]);

  const slide = slides[index];

  return (
    <section id="nosso-sonho" className="rounded-card border border-gold/25 bg-ink p-5 text-white shadow-soft">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-script text-4xl text-gold">Nosso sonho</p>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-white/70">
            Um modo de apresentação para rever fotos do casamento, inspirações da
            casa e escolhas favoritas com transições suaves.
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => setOpen(true)}
          icon={<Maximize2 className="h-4 w-4" />}
        >
          Abrir apresentação
        </Button>
      </div>

      <AnimatePresence>
        {open && slide ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-ink text-white"
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/55 to-transparent" />
            <Button
              variant="secondary"
              className="absolute right-5 top-5 z-10 h-11 min-h-11 w-11 px-0"
              onClick={() => setOpen(false)}
              aria-label="Fechar apresentação"
              title="Fechar apresentação"
            >
              <X className="h-5 w-5" />
            </Button>
            <div className="relative z-10 flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16 md:px-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.title}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -28 }}
                  transition={{ duration: 0.55 }}
                >
                  <p className="font-script text-6xl text-gold md:text-7xl">
                    Do Sim ao Nosso Lar
                  </p>
                  <h2 className="mt-6 font-heading text-5xl font-semibold leading-tight md:text-7xl">
                    {slide.title}
                  </h2>
                  <p className="mt-5 text-lg leading-8 text-white/82">
                    {slide.text}
                  </p>
                  <p className="mt-8 border-l border-gold pl-5 text-xl italic leading-8 text-white/90">
                    {slide.phrase}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
