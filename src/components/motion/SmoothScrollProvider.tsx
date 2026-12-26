"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cancelFrame, frame, type FrameData } from "motion/react";
import { ReactLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";

interface SmoothScrollProviderProps {
  children: ReactNode;
}

/**
 * Drives Lenis inside Motion's `frame.setup` step so scroll updates run before
 * Motion's `read` step (zero 1-frame lag on main-thread scroll animations).
 * Lenis 1.3.26+ automatically disables smoothing for prefers-reduced-motion.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<LenisRef>(null);
  const pathname = usePathname();

  useEffect(() => {
    const update = (data: FrameData) => {
      lenisRef.current?.lenis?.raf(data.timestamp);
    };

    frame.setup(update, true);
    return () => cancelFrame(update);
  }, []);

  useEffect(() => {
    // Ensure client-side route transitions always start cleanly at the top.
    lenisRef.current?.lenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return (
    <ReactLenis
      ref={lenisRef}
      root
      options={{
        autoRaf: false,
        lerp: 0.09,
        duration: 1.15,
        smoothWheel: true,
        syncTouch: false,
        anchors: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
