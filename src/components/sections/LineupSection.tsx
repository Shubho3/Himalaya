"use client";

import { useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { formatSpecValue, formatTemplate } from "@/content/storage";
import { resolveAssetSrc } from "@/lib/paths";
import { cn } from "@/lib/cn";
import styles from "./LineupSection.module.css";

export function LineupSection() {
  const { content, visibleModels, addToTruck } = useSiteContent();
  const [selectedIndex, setSelectedIndex] = useState(
    Math.max(0, visibleModels.length - 1),
  );

  const safeIndex = Math.min(selectedIndex, Math.max(0, visibleModels.length - 1));
  const current = visibleModels[safeIndex];
  const maxThrow = Math.max(
    15,
    Math.ceil(Math.max(0, ...visibleModels.map((m) => m.throw)) / 15) * 15,
  );

  const specRows = current
    ? [
        ...content.specs
          .filter((r) => r.show && r.card)
          .map((r) => ({
            label: r.label,
            value: formatSpecValue(r, current as unknown as Record<string, unknown>),
          })),
        ...current.extra.map((e) => ({ label: e.label, value: e.value })),
      ]
    : [];

  const handleAdd = () => {
    if (!current) return;
    addToTruck(current.id, content.order.step || 1);
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className={cn("band", styles.section)} id="coolers">
      <div className="in">
        <div className="lead">
          <h2>{content.coolers.title}</h2>
          <p>{content.coolers.text}</p>
        </div>

        <div
          className={styles.shelf}
          style={{ ["--shelf-count" as string]: Math.max(1, visibleModels.length) }}
        >
          {visibleModels.map((m, i) => {
            const imgSrc = resolveAssetSrc(m.photo);
            return (
              <button
                key={m.id}
                type="button"
                className={styles.shelfBtn}
                aria-label={m.name}
                aria-pressed={i === safeIndex}
                onClick={() => setSelectedIndex(i)}
              >
                <span className={styles.imgWrap}>
                  {imgSrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imgSrc} alt="" />
                  ) : null}
                </span>
                <b className={styles.shelfName}>{m.name}</b>
              </button>
            );
          })}
        </div>

        {current ? (
          <div className={styles.sheet}>
            <div className={styles.cols}>
              <div>
                <h3 className={styles.modelName}>{current.name}</h3>
                <p className={styles.best}>{current.best}</p>
                <p>{current.text}</p>
                <div className={styles.cta}>
                  <button type="button" className="btn" onClick={handleAdd}>
                    {formatTemplate(content.order.add, {
                      step: content.order.step,
                      model: current.name,
                    })}
                  </button>
                </div>
              </div>

              <dl className={styles.specList}>
                {specRows.map((row, idx) => (
                  <div key={`${row.label}-${idx}`} className={styles.specItem}>
                    <dt className={styles.specTerm}>{row.label}</dt>
                    <dd className={styles.specValue}>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className={styles.reach}>
              <b className={styles.reachLabel} aria-live="polite">
                {formatTemplate(content.compare.reach, {
                  model: current.name,
                  throw: current.throw,
                })}
              </b>
              <div className={styles.rail}>
                <div
                  className={styles.air}
                  style={{ transform: `scaleX(${current.throw / maxThrow})` }}
                />
                <div
                  className={styles.tip}
                  style={{ left: `${(current.throw / maxThrow) * 100}%` }}
                />
              </div>
              <div className={styles.ticks}>
                {[0, 1, 2, 3, 4].map((k) => {
                  const tickVal = Number(((maxThrow * k) / 4).toFixed(1));
                  return (
                    <span key={k}>
                      {tickVal}
                      {k % 4 === 0 ? ` ${content.room.unit}` : ""}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
