"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

interface ParallaxFrameProps {
  children: ReactNode;
  className?: string;
  /** Maximum vertical travel in pixels (default 36). */
  distance?: number;
}

export function ParallaxFrame({
  children,
  className,
  distance = 36,
}: ParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-distance, distance],
  );

  return (
    <div ref={containerRef} className={className} style={{ overflow: "hidden" }}>
      <motion.div style={{ y, willChange: prefersReducedMotion ? "auto" : "transform" }}>
        {children}
      </motion.div>
    </div>
  );
}
