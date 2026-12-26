"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import {
  MOTION_DURATION,
  MOTION_EASE,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion";
import type { CoolerModel } from "@/types";
import styles from "./ModelsShowcaseSection.module.css";

interface ModelsInteractiveGridProps {
  models: CoolerModel[];
  ctaLabel: string;
}

export function ModelsInteractiveGrid({
  models,
  ctaLabel,
}: ModelsInteractiveGridProps) {
  const [activeModel, setActiveModel] = useState<CoolerModel | null>(null);
  const lenis = useLenis();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!activeModel) {
      return;
    }

    lenis?.stop();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveModel(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      lenis?.start();
    };
  }, [activeModel, lenis]);

  return (
    <>
      <StaggerGroup className={styles.grid}>
        {models.map((model) => (
          <StaggerItem key={model.id}>
            <article className={styles.card}>
              <div className={styles.mediaWrap}>
                <Image
                  src={model.image.src}
                  alt={model.image.alt}
                  width={model.image.width}
                  height={model.image.height}
                  sizes="(max-width: 640px) 100vw, (max-width: 960px) 50vw, 33vw"
                  className={styles.image}
                />
              </div>

              <div className={styles.cardHeader}>
                <span className={styles.series}>{model.series}</span>
                <h3 className={styles.name}>{model.name}</h3>
                <p className={styles.bestFor}>{model.bestFor}</p>
              </div>

              <dl className={styles.specStrip}>
                <div className={styles.specPair}>
                  <dt className={styles.specLabel}>Tank</dt>
                  <dd className={styles.specValue}>
                    {model.highlights.tankCapacity}
                  </dd>
                </div>
                <div className={styles.specPair}>
                  <dt className={styles.specLabel}>Room Size</dt>
                  <dd className={styles.specValue}>
                    {model.highlights.roomCoverage}
                  </dd>
                </div>
                <div className={styles.specPair}>
                  <dt className={styles.specLabel}>Air Throw</dt>
                  <dd className={styles.specValue}>
                    {model.highlights.airThrow}
                  </dd>
                </div>
                <div className={styles.specPair}>
                  <dt className={styles.specLabel}>Power</dt>
                  <dd className={styles.specValue}>
                    {model.highlights.powerInput}
                  </dd>
                </div>
              </dl>

              <button
                id={`model-specs-${model.id}`}
                type="button"
                className={styles.specButton}
                onClick={() => setActiveModel(model)}
              >
                {ctaLabel}
              </button>
            </article>
          </StaggerItem>
        ))}
      </StaggerGroup>

      <AnimatePresence>
        {activeModel ? (
          <motion.div
            key="spec-backdrop"
            className={styles.backdrop}
            role="dialog"
            aria-modal="true"
            aria-labelledby="spec-drawer-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.05 : MOTION_DURATION.base,
              ease: MOTION_EASE.inOutCubic,
            }}
            onClick={() => setActiveModel(null)}
          >
            <motion.div
              data-lenis-prevent
              className={styles.drawer}
              initial={{ x: prefersReducedMotion ? 0 : "100%", opacity: prefersReducedMotion ? 0 : 1 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: prefersReducedMotion ? 0 : "100%", opacity: prefersReducedMotion ? 0 : 1 }}
              transition={{
                duration: prefersReducedMotion ? 0.05 : 0.42,
                ease: MOTION_EASE.outQuint,
              }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.drawerTop}>
                <div>
                  <span className={styles.series}>{activeModel.series}</span>
                  <h3 id="spec-drawer-title" className={styles.drawerTitle}>
                    {activeModel.name}
                  </h3>
                </div>
                <button
                  id="spec-drawer-close"
                  type="button"
                  className={styles.closeButton}
                  onClick={() => setActiveModel(null)}
                >
                  Close
                </button>
              </div>

              <div className={styles.drawerImageWrap}>
                <Image
                  src={activeModel.image.src}
                  alt={activeModel.image.alt}
                  width={activeModel.image.width}
                  height={activeModel.image.height}
                  sizes="(max-width: 640px) 100vw, 480px"
                  className={styles.drawerImage}
                />
              </div>

              <p className={styles.drawerSummary}>{activeModel.summary}</p>

              <div>
                <h4 className={styles.subHeading}>Technical Specifications</h4>
                <dl className={styles.drawerSpecList}>
                  {activeModel.specs.map((row) => (
                    <div key={row.label} className={styles.drawerSpecRow}>
                      <dt className={styles.drawerSpecKey}>{row.label}</dt>
                      <dd className={styles.drawerSpecVal}>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h4 className={styles.subHeading}>Key Highlights</h4>
                <ul className={styles.featureList}>
                  {activeModel.features.map((feature) => (
                    <li key={feature} className={styles.featureItem}>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.drawerFooter}>
                <Link
                  id="spec-drawer-inquire"
                  href="#inquire"
                  className={styles.drawerCta}
                  onClick={() => setActiveModel(null)}
                >
                  Request Bulk Quote — {activeModel.name}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
