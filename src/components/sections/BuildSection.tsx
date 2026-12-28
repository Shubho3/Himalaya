"use client";

import { useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import styles from "./BuildSection.module.css";

const HONEYCOMB_PATHS = Array.from(
  { length: 13 },
  (_, i) =>
    `M${22 + i * 17} 22${Array.from(
      { length: 12 },
      (_, j) => `q${j % 2 ? -13 : 13} 9.6 0 19.2`,
    ).join("")}`,
);

const LOUVRE_Y = Array.from({ length: 12 }, (_, i) => 36 + i * 17.5);

export function BuildSection() {
  const { content } = useSiteContent();
  const reducedMotion = useReducedMotion();
  const [openPct, setOpenPct] = useState(0);
  const [activePart, setActivePart] = useState(-1);

  const boxRef = useRef<HTMLDivElement>(null);
  const eRef = useRef(0);
  const etRef = useRef(0);
  const vRef = useRef(0);
  const autoOpenedRef = useRef(false);

  const updateOpen = (nextPct: number) => {
    setOpenPct(nextPct);
    etRef.current = nextPct / 100;
    if (reducedMotion && boxRef.current) {
      eRef.current = etRef.current;
      boxRef.current.style.setProperty("--e", String(eRef.current));
    }
  };

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    let rafId = 0;
    let last = 0;
    let visible = false;

    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - (last || now)) / 1000);
      last = now;
      vRef.current += ((etRef.current - eRef.current) * 170 - vRef.current * 19) * dt;
      eRef.current += vRef.current * dt;
      box.style.setProperty("--e", eRef.current.toFixed(4));
      rafId = window.requestAnimationFrame(tick);
    };

    const loopIo = reducedMotion
      ? null
      : new IntersectionObserver((entries) => {
          const isIn = entries.at(-1)?.isIntersecting ?? false;
          if (isIn && !visible) {
            last = 0;
            rafId = window.requestAnimationFrame(tick);
          } else if (!isIn) {
            window.cancelAnimationFrame(rafId);
          }
          visible = isIn;
        });
    loopIo?.observe(box);

    let timerId: number | undefined;
    const autoIo = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting && !autoOpenedRef.current) {
          autoOpenedRef.current = true;
          if (etRef.current === 0) {
            etRef.current = 0.85;
            if (reducedMotion) {
              eRef.current = 0.85;
              box.style.setProperty("--e", "0.85");
            }
            timerId = window.setTimeout(() => setOpenPct(85), 0);
          }
        }
      },
      { threshold: 0.6 },
    );
    autoIo.observe(box);

    return () => {
      loopIo?.disconnect();
      autoIo.disconnect();
      window.cancelAnimationFrame(rafId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [reducedMotion]);

  return (
    <section className={cn("band", styles.section)} id="build">
      <div className="in">
        <div className="lead">
          <h2>{content.build.title}</h2>
          <p>{content.build.text}</p>
        </div>

        <div className={styles.parts}>
          <div>
            <div className={styles.view}>
              <div
                ref={boxRef}
                className={cn(styles.box, activePart >= 0 && styles.boxPick)}
              >
                {/* Layer 0: Honeycomb pads */}
                <svg
                  className={cn(styles.layer, activePart === 0 && styles.layerOn)}
                  style={{ ["--z" as string]: -1.5 }}
                  viewBox="0 0 250 380"
                  aria-hidden="true"
                >
                  <rect
                    x="8"
                    y="10"
                    width="234"
                    height="250"
                    rx="4"
                    fill="var(--color-pad-base)"
                  />
                  {HONEYCOMB_PATHS.map((d, i) => (
                    <path
                      key={i}
                      d={d}
                      fill="none"
                      stroke="var(--color-pad-line)"
                      strokeWidth="5"
                    />
                  ))}
                  <rect
                    x="8"
                    y="10"
                    width="234"
                    height="250"
                    rx="4"
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="8"
                  />
                </svg>

                {/* Layer 1: Tank and pump */}
                <svg
                  className={cn(styles.layer, activePart === 1 && styles.layerOn)}
                  style={{ ["--z" as string]: -0.5 }}
                  viewBox="0 0 250 380"
                  aria-hidden="true"
                >
                  <rect
                    x="8"
                    y="276"
                    width="234"
                    height="92"
                    rx="10"
                    fill="var(--sky)"
                    stroke="var(--ink)"
                    strokeWidth="6"
                  />
                  <path
                    d="M12 312q29-12 58 0t58 0 58 0 52 0v44q0 8-8 8H20q-8 0-8-8z"
                    fill="var(--color-peak-mid)"
                  />
                  <rect
                    x="176"
                    y="296"
                    width="38"
                    height="50"
                    rx="6"
                    fill="var(--hot)"
                    stroke="var(--ink)"
                    strokeWidth="5"
                  />
                  <path
                    d="M195 296V20H40"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="9"
                  />
                </svg>

                {/* Layer 2: Fan and motor */}
                <svg
                  className={cn(styles.layer, activePart === 2 && styles.layerOn)}
                  style={{ ["--z" as string]: 0.5 }}
                  viewBox="0 0 250 380"
                  aria-hidden="true"
                >
                  <circle
                    cx="125"
                    cy="135"
                    r="112"
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="9"
                  />
                  <g fill="var(--hot)" stroke="var(--ink)" strokeWidth="4">
                    <path
                      id="build-blade"
                      d="M125 125C160 95 160 45 122 34 88 45 88 100 116 137z"
                    />
                    <use href="#build-blade" transform="rotate(90 125 135)" />
                    <use href="#build-blade" transform="rotate(180 125 135)" />
                    <use href="#build-blade" transform="rotate(270 125 135)" />
                  </g>
                  <circle
                    cx="125"
                    cy="135"
                    r="22"
                    fill="#ffffff"
                    stroke="var(--ink)"
                    strokeWidth="6"
                  />
                </svg>

                {/* Layer 3: Cabinet and louvres */}
                <svg
                  className={cn(styles.layer, activePart === 3 && styles.layerOn)}
                  style={{ ["--z" as string]: 1.5 }}
                  viewBox="0 0 250 380"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M14 0h222a14 14 0 0 1 14 14v352a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14V14A14 14 0 0 1 14 0zM22 26v216h206V26z"
                    fill="#ffffff"
                  />
                  {LOUVRE_Y.map((y, i) => (
                    <path
                      key={i}
                      d={`M30 ${y}h190`}
                      stroke="var(--ink)"
                      strokeWidth="8"
                    />
                  ))}
                  <rect
                    x="22"
                    y="26"
                    width="206"
                    height="216"
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="6"
                  />
                  <rect
                    x="119"
                    y="272"
                    width="12"
                    height="80"
                    rx="6"
                    fill="var(--color-peak-mid)"
                  />
                  <circle cx="188" cy="13" r="8" fill="var(--ink)" />
                  <circle cx="212" cy="13" r="8" fill="var(--ink)" />
                  <circle cx="36" cy="390" r="12" fill="var(--ink)" />
                  <circle cx="214" cy="390" r="12" fill="var(--ink)" />
                </svg>
              </div>
            </div>

            <label className={styles.sliderLabel} htmlFor="build-open">
              <span>{content.build.slider}</span>
              <input
                id="build-open"
                type="range"
                min={0}
                max={100}
                value={openPct}
                onChange={(e) => updateOpen(Number(e.target.value))}
              />
            </label>
          </div>

          <ul className={styles.list}>
            {content.build.parts.slice(0, 4).map((part, idx) => {
              const isOn = activePart === idx;
              return (
                <li key={`${part.title}-${idx}`} className={isOn ? styles.itemOn : undefined}>
                  <button
                    type="button"
                    className={styles.itemBtn}
                    aria-expanded={isOn}
                    onClick={() => {
                      const next = isOn ? -1 : idx;
                      setActivePart(next);
                      if (!isOn && openPct < 40) {
                        updateOpen(85);
                      }
                    }}
                  >
                    {part.title}
                  </button>
                  <p className={styles.itemBody}>
                    <span>{part.text}</span>
                  </p>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={styles.notes}>
          {content.build.notes.map((note, idx) => (
            <div key={`${note.title}-${idx}`}>
              <h3>{note.title}</h3>
              <p>{note.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
