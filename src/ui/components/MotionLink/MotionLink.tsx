"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { SPRING_SNAPPY } from "@/constants/ui";

const AnimatedLink = motion.create(Link);

export function MotionLink({ whileHover, ...props }: ComponentProps<typeof AnimatedLink>) {
  const reducedMotion = useReducedMotion();
  return (
    <AnimatedLink
      {...props}
      whileHover={reducedMotion ? undefined : (whileHover ?? { y: -2 })}
      transition={SPRING_SNAPPY}
    />
  );
}
