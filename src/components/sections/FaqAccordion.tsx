"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MOTION_DURATION, MOTION_EASE } from "@/components/motion";
import type { FaqItem } from "@/types";
import styles from "./FaqSection.module.css";

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className={styles.list}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-trigger-${item.id}`;

        return (
          <div key={item.id} className={styles.item}>
            <h3>
              <button
                id={buttonId}
                type="button"
                className={styles.trigger}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
              >
                <span>{item.question}</span>
                <span
                  className={styles.icon}
                  data-open={isOpen}
                  aria-hidden="true"
                />
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={styles.answerWrap}
                  initial={{
                    opacity: 0,
                    y: prefersReducedMotion ? 0 : -6,
                  }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    y: prefersReducedMotion ? 0 : -4,
                  }}
                  transition={{
                    duration: prefersReducedMotion ? 0.05 : MOTION_DURATION.base,
                    ease: MOTION_EASE.outQuint,
                  }}
                >
                  <p className={styles.answer}>{item.answer}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
