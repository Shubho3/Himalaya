"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { MOTION_EASE, MOTION_DURATION } from "./presets";

interface MotionProviderProps {
  children: ReactNode;
}

export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{
        duration: MOTION_DURATION.slow,
        ease: MOTION_EASE.outQuint,
      }}
    >
      {children}
    </MotionConfig>
  );
}
