import type { Transition } from "motion/react";

/**
 * Shared Motion presets mirroring CSS custom properties in src/styles/tokens.css.
 * Keep every animation anchored to these tokens for cohesive site-wide rhythm.
 */
export const MOTION_EASE = {
  /** Primary entrance curve — mirrors --ease-out-quint */
  outQuint: [0.22, 1, 0.36, 1] as const,
  /** Symmetric transition curve — mirrors --ease-in-out-cubic */
  inOutCubic: [0.65, 0, 0.35, 1] as const,
} as const;

export const MOTION_DURATION = {
  fast: 0.18,
  base: 0.32,
  slow: 0.64,
  enter: 0.72,
} as const;

export const MOTION_SPRING = {
  /** Crisp UI controls, toggles, hover highlights */
  snappy: { type: "spring", stiffness: 420, damping: 34, mass: 0.8 } satisfies Transition,
  /** Calm editorial cards, panels, shared layout indicators */
  gentle: { type: "spring", stiffness: 260, damping: 30, mass: 1 } satisfies Transition,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: "some" as const,
} as const;

export const STAGGER_STEP = {
  tight: 0.05,
  normal: 0.08,
  relaxed: 0.12,
} as const;
