"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function Modal({
  open,
  title,
  description,
  children,
  onClose
}: {
  open: boolean;
  title: string;
  description?: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-sm sm:grid sm:place-items-center sm:p-3"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            className="max-h-[88dvh] w-full max-w-3xl overflow-auto rounded-t-card border border-white/70 bg-ivory p-4 shadow-soft sm:max-h-[92vh] sm:rounded-card sm:p-5 lg:max-w-4xl lg:p-7"
          >
            <div className="mb-4 flex items-start justify-between gap-3 sm:mb-5 sm:gap-4">
              <div className="min-w-0">
                <h2 className="font-heading text-2xl font-semibold leading-tight text-ink sm:text-3xl">
                  {title}
                </h2>
                {description ? (
                  <p className="mt-1 text-sm leading-6 text-muted">
                    {description}
                  </p>
                ) : null}
              </div>
              <Button
                type="button"
                variant="ghost"
                className="h-11 min-h-11 w-11 shrink-0 rounded-full bg-linen px-0 text-cocoa shadow-[0_10px_24px_rgba(48,43,40,0.08)] hover:bg-gold/10"
                onClick={onClose}
                aria-label="Fechar"
                title="Fechar"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
