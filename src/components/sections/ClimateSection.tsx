"use client";

import { useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { formatTemplate } from "@/content/storage";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { estimateCooling, temperatureColor } from "@/lib/cooling";
import { resolveAssetSrc } from "@/lib/paths";
import { cn } from "@/lib/cn";
import styles from "./ClimateSection.module.css";

interface AirParticle {
  x: number;
  y: number;
  v: number;
}

export function ClimateSection() {
  const { content } = useSiteContent();
  const reducedMotion = useReducedMotion();
  const [tempOverride, setTempOverride] = useState<number | null>(null);
  const [humOverride, setHumOverride] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const tempC = tempOverride ?? content.climate.startTemp;
  const humidity = humOverride ?? content.climate.startHum;
  const result = estimateCooling(tempC, humidity, content.climate.efficiency);
  const verdictTemplate =
    result.tier === "good"
      ? content.climate.good
      : result.tier === "ok"
        ? content.climate.ok
        : content.climate.poor;
  const padSrc = resolveAssetSrc(content.climate.photo);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const hotColor =
      getComputedStyle(document.documentElement).getPropertyValue("--color-air-hot").trim() ||
      "#d9805f";

    let ctx: CanvasRenderingContext2D | null = null;
    let w = 0;
    let h = 0;
    let dots: AirParticle[] = [];

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = Array.from({ length: Math.round(w / 16) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        v: 0.6 + Math.random() * 0.8,
      }));
    };

    const draw = (dt: number, t: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      const padLeft = img.offsetLeft;
      const padRight = padLeft + img.offsetWidth;

      for (let i = 0; i < dots.length; i++) {
        const p = dots[i]!;
        p.x += p.v * dt * w * 0.16;
        if (p.x > w + 30) {
          p.x = -30;
          p.y = Math.random() * h;
        }
        if (p.x > padLeft - 26 && p.x < padRight) continue;
        const isHot = p.x < padLeft;
        const y = p.y + (isHot ? Math.sin(t * 5 + i) * 7 : 0);
        ctx.strokeStyle = isHot ? hotColor : "#ffffff";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, y);
        if (isHot) {
          ctx.quadraticCurveTo(p.x + 9, y - 9, p.x + 18, y);
        } else {
          ctx.lineTo(p.x + 26 * p.v, y);
        }
        ctx.stroke();
      }
    };

    size();
    const ro = new ResizeObserver(() => {
      size();
      if (reducedMotion) draw(0, 0);
    });
    ro.observe(canvas);

    if (reducedMotion) {
      draw(0, 0);
      return () => ro.disconnect();
    }

    let rafId = 0;
    let last = 0;
    let visible = false;

    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - (last || now)) / 1000);
      last = now;
      draw(dt, now / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver((entries) => {
      const isIn = entries.at(-1)?.isIntersecting ?? false;
      if (isIn && !visible) {
        last = 0;
        rafId = window.requestAnimationFrame(tick);
      } else if (!isIn) {
        window.cancelAnimationFrame(rafId);
      }
      visible = isIn;
    });
    io.observe(canvas);

    return () => {
      ro.disconnect();
      io.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <section className={cn("band", styles.section)} id="climate">
      <div className={styles.headWrap}>
        <div className="in">
          <div className="lead">
            <h2>{content.climate.title}</h2>
            <p>{content.climate.text}</p>
          </div>
          <div className={styles.days}>
            {content.climate.days.map((day, idx) => (
              <button
                key={`${day.label}-${idx}`}
                type="button"
                className={styles.dayBtn}
                onClick={() => {
                  setTempOverride(day.temp);
                  setHumOverride(day.humidity);
                }}
              >
                {day.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.wx}>
        <div
          className={styles.pane}
          style={{ backgroundColor: temperatureColor(result.tempIn) }}
        >
          <span className={styles.paneLabel}>{content.climate.inLabel}</span>
          <b className={styles.tempNum}>{result.tempIn}°</b>
        </div>
        {padSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={imgRef}
            className={styles.padImg}
            src={padSrc}
            alt="Wet honeycomb cooling pad"
          />
        ) : (
          <div ref={imgRef} />
        )}
        <div
          className={cn(styles.pane, styles.paneRight)}
          style={{ backgroundColor: temperatureColor(result.tempOutRaw) }}
        >
          <span className={styles.paneLabel}>{content.climate.outLabel}</span>
          <b className={styles.tempNum}>{result.tempOut}°</b>
        </div>
        <canvas ref={canvasRef} className={styles.dots} aria-hidden="true" />
      </div>

      <div className={styles.ctl}>
        <div className={styles.ctlGrid}>
          <label className={styles.ctlLabel} htmlFor="climate-tmp">
            <span>{content.climate.tempLabel}</span>
            <input
              id="climate-tmp"
              type="range"
              min={28}
              max={48}
              value={tempC}
              onChange={(e) => setTempOverride(Number(e.target.value))}
            />
          </label>
          <label className={styles.ctlLabel} htmlFor="climate-hum">
            <span>{content.climate.humLabel}</span> <span>{humidity}%</span>
            <input
              id="climate-hum"
              type="range"
              min={10}
              max={90}
              value={humidity}
              onChange={(e) => setHumOverride(Number(e.target.value))}
            />
          </label>
          <div className={styles.verdictWrap}>
            <p className={styles.verdict} aria-live="polite">
              {formatTemplate(verdictTemplate, { drop: result.drop })}
            </p>
            <p className={cn("small", styles.note)}>{content.climate.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
