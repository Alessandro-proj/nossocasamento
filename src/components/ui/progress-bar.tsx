"use client";

import { motion } from "framer-motion";

export function ProgressBar({ value }: { value: number }) {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div className="h-2 overflow-hidden rounded-card bg-parchment">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${safeValue}%` }}
        transition={{ duration: 0.65, ease: "easeOut" }}
        className="h-full rounded-card bg-gradient-to-r from-gold via-rose to-sage"
      />
    </div>
  );
}
