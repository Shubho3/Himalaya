"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from "./presets";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
  immediate?: boolean;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 20,
  duration = MOTION_DURATION.enter,
  immediate = false,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const initialY = prefersReducedMotion ? 0 : y;

  const transition = {
    duration: prefersReducedMotion ? MOTION_DURATION.fast : duration,
    delay,
    ease: MOTION_EASE.outQuint,
  };

  if (immediate) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, y: initialY }}
        animate={{ opacity: 1, y: 0 }}
        transition={transition}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: initialY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOTION_VIEWPORT}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}
