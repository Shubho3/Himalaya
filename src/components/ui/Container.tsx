import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Container.module.css";

interface ContainerProps {
  children: ReactNode;
  as?: ElementType;
  narrow?: boolean;
  className?: string;
}

export function Container({
  children,
  as: Component = "div",
  narrow = false,
  className,
}: ContainerProps) {
  return (
    <Component className={cn(styles.container, narrow && styles.narrow, className)}>
      {children}
    </Component>
  );
}
