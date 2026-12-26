import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Button.module.css";

interface ButtonLinkProps {
  id?: string;
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  external?: boolean;
  className?: string;
}

export function ButtonLink({
  id,
  href,
  children,
  variant = "primary",
  external = false,
  className,
}: ButtonLinkProps) {
  const classes = cn(styles.button, styles[variant], className);

  if (
    external ||
    href.startsWith("http") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  ) {
    return (
      <a
        id={id}
        href={href}
        target={href.startsWith("http") || external ? "_blank" : undefined}
        rel={href.startsWith("http") || external ? "noopener noreferrer" : undefined}
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <Link id={id} href={href} className={classes}>
      {children}
    </Link>
  );
}
