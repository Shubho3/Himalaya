import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Section.module.css";

interface SectionProps {
  id?: string;
  children: ReactNode;
  tone?: "default" | "surface";
  compact?: boolean;
  className?: string;
}

export function Section({
  id,
  children,
  tone = "default",
  compact = false,
  className,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        styles.section,
        tone === "surface" && styles.surface,
        compact && styles.compact,
        className,
      )}
    >
      {children}
    </section>
  );
}
