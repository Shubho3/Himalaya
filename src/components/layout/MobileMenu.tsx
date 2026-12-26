"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { MOTION_DURATION, MOTION_EASE } from "@/components/motion";
import type { NavItem } from "@/types";
import styles from "./Header.module.css";

interface MobileMenuProps {
  items: NavItem[];
}

export function MobileMenu({ items }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const lenis = useLenis();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) {
      return;
    }

    lenis?.stop();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      lenis?.start();
    };
  }, [open, lenis]);

  return (
    <>
      <button
        id="mobile-menu-toggle"
        type="button"
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={styles.menuLine} data-open={open} />
        <span className={styles.menuLine} data-open={open} />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-backdrop"
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.05 : MOTION_DURATION.base,
              ease: MOTION_EASE.inOutCubic,
            }}
            onClick={() => setOpen(false)}
          >
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobile navigation"
              data-lenis-prevent
              className={styles.drawer}
              initial={{ y: prefersReducedMotion ? 0 : -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: prefersReducedMotion ? 0 : -12, opacity: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.05 : MOTION_DURATION.base,
                ease: MOTION_EASE.outQuint,
              }}
              onClick={(event) => event.stopPropagation()}
            >
              <ul className={styles.drawerList}>
                {items.map((item) => (
                  <li key={item.href + item.label}>
                    <Link
                      href={item.href}
                      className={styles.drawerLink}
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className={styles.drawerCtaItem}>
                  <Link
                    id="mobile-nav-inquire"
                    href="#inquire"
                    className={styles.drawerCta}
                    onClick={() => setOpen(false)}
                  >
                    Bulk Quote
                  </Link>
                </li>
              </ul>
            </motion.nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
