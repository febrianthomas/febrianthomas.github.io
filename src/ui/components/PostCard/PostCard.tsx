"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { SPRING_SNAPPY } from "@/constants/ui";

export function PostCard({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.article
      whileHover={reducedMotion ? undefined : { scale: 1.03 }}
      transition={SPRING_SNAPPY}
      className="surface-shadow relative overflow-hidden rounded-3xl bg-zinc-100 dark:bg-zinc-900"
    >
      {children}
    </motion.article>
  );
}
