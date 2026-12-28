"use client";

import { useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { formatSpecValue, getExtraSpecLabels } from "@/content/storage";
import { cn } from "@/lib/cn";
import styles from "./CompareSection.module.css";

export function CompareSection() {
  const { content, visibleModels } = useSiteContent();
  const [hoverCol, setHoverCol] = useState<number | null>(null);
  const [firstPick, setFirstPick] = useState<number>(0);
  const [secondPick, setSecondPick] = useState<number>(
    Math.max(0, visibleModels.length - 1),
  );

  const safeFirst = Math.min(firstPick, Math.max(0, visibleModels.length - 1));
  const safeSecond = Math.min(secondPick, Math.max(0, visibleModels.length - 1));

  const extraLabels = getExtraSpecLabels(visibleModels);
  const rows = [
    ...content.specs
      .filter((r) => r.show)
      .map((r) => ({
        label: r.label,
        cells: visibleModels.map((m) =>
          formatSpecValue(r, m as unknown as Record<string, unknown>),
        ),
      })),
    ...extraLabels.map((label) => ({
      label,
      cells: visibleModels.map(
        (m) => m.extra.find((e) => e.label === label)?.value || "–",
      ),
    })),
  ];

  const isHiddenMobile = (colIdx: number) =>
    colIdx !== safeFirst && colIdx !== safeSecond;

  return (
    <section className={cn("band", styles.section)} id="compare">
      <div className="in">
        <h2>{content.compare.title}</h2>

        <div className={styles.pickMobile}>
          <label htmlFor="compare-a">
            <span>{content.compare.first}</span>
            <select
              id="compare-a"
              value={safeFirst}
              onChange={(e) => setFirstPick(Number(e.target.value))}
            >
              {visibleModels.map((m, i) => (
                <option key={m.id} value={i}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="compare-b">
            <span>{content.compare.second}</span>
            <select
              id="compare-b"
              value={safeSecond}
              onChange={(e) => setSecondPick(Number(e.target.value))}
            >
              {visibleModels.map((m, i) => (
                <option key={m.id} value={i}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className={styles.tableWrap}>
          <table
            className={styles.table}
            style={
              visibleModels.length > 5
                ? { minWidth: `${visibleModels.length * 150}px` }
                : undefined
            }
            onPointerLeave={() => setHoverCol(null)}
          >
            <thead>
              <tr>
                <th scope="col">{content.compare.model}</th>
                {visibleModels.map((m, i) => (
                  <th
                    key={m.id}
                    scope="col"
                    className={cn(
                      hoverCol === i + 1 && styles.hl,
                      isHiddenMobile(i) && styles.hide,
                    )}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setHoverCol(i + 1);
                    }}
                  >
                    {m.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {row.cells.map((cell, i) => (
                    <td
                      key={`${row.label}-${visibleModels[i]?.id ?? i}`}
                      className={cn(
                        hoverCol === i + 1 && styles.hl,
                        isHiddenMobile(i) && styles.hide,
                      )}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") setHoverCol(i + 1);
                      }}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
