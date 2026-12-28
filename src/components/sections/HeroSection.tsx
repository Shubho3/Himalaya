"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { shadeHex } from "@/lib/contrast";
import { resolveAssetSrc } from "@/lib/paths";
import { cn } from "@/lib/cn";
import styles from "./HeroSection.module.css";

interface RibbonPoint {
  x: number;
  y: number;
  px: number;
  py: number;
}

interface Ribbon {
  ax: number;
  ay: number;
  segLen: number;
  colors: readonly [string, string];
  points: RibbonPoint[];
}

interface GrilleBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

const SPEED_ANGLES = [-125, -45, 45, 125] as const;
const RAD_MULTIPLIERS = [0, 0.42, 1.05, 1.05] as const;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function readCssToken(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

export function HeroSection() {
  const { content } = useSiteContent();
  const reducedMotion = useReducedMotion();
  const [speed, setSpeed] = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const unitRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const fanRef = useRef<HTMLDivElement>(null);
  const bladesRef = useRef<SVGSVGElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);

  const speedRef = useRef(0);
  const windRef = useRef(0);
  const touchedRef = useRef(false);
  const grilleRef = useRef<GrilleBox | null>(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const radRef = useRef(0);
  const spinRef = useRef(0);
  const mouseRef = useRef<{ x: number; y: number } | null>(null);
  const ribbonsRef = useRef<Ribbon[]>([]);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const colorsRef = useRef<Array<readonly [string, string]>>([]);
  const grabRef = useRef<{ moved: boolean; x: number; y: number } | null>(null);

  const heroData = content.hero;
  const heroPhotoSrc = resolveAssetSrc(heroData.photo);
  const speedLabels = [heroData.off, heroData.low, heroData.medium, heroData.high];

  const syncPalette = useCallback(() => {
    const white = "#ffffff";
    const green = readCssToken("--color-ribbon-green", "#5fae8a");
    const coral = readCssToken("--color-ribbon-coral", "#ec8f74");
    const whiteBack = readCssToken("--color-ribbon-white-back", "#d5e1ec");
    const palette = [content.look.pink, white, green, content.look.blue, coral];
    colorsRef.current = palette.map((hex) => [
      hex,
      hex === white ? whiteBack : shadeHex(hex, 0.8),
    ]);
    ribbonsRef.current.forEach((r, idx) => {
      const pair = colorsRef.current[idx % colorsRef.current.length];
      if (pair) r.colors = pair;
    });
  }, [content.look.pink, content.look.blue]);

  const placeScene = useCallback(() => {
    const heroEl = heroRef.current;
    const unitEl = unitRef.current;
    const imgEl = imgRef.current;
    const fanEl = fanRef.current;
    const canvas = canvasRef.current;
    if (!heroEl || !unitEl || !imgEl || !fanEl || !canvas || !heroEl.clientWidth) {
      return;
    }

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctxRef.current = ctx;
    sizeRef.current = { w, h };

    const heroRect = heroEl.getBoundingClientRect();
    const imgRect = imgEl.getBoundingClientRect();
    const unitRect = unitEl.getBoundingClientRect();
    const g: GrilleBox = {
      x: imgRect.left - heroRect.left + (imgRect.width * heroData.gx) / 100,
      y: imgRect.top - heroRect.top + (imgRect.height * heroData.gy) / 100,
      w: (imgRect.width * heroData.gw) / 100,
      h: (imgRect.height * heroData.gh) / 100,
    };
    grilleRef.current = g;

    fanEl.style.top = `${imgRect.top - unitRect.top + (imgRect.height * heroData.gy) / 100}px`;
    fanEl.style.height = `${(imgRect.height * heroData.gh) / 100}px`;
    fanEl.style.left = `${heroData.gx}%`;
    fanEl.style.width = `${heroData.gw}%`;

    heroEl.style.setProperty("--gx", `${g.x + g.w / 2}px`);
    heroEl.style.setProperty("--gy", `${g.y + g.h / 2}px`);

    const baseLen = clamp(w * 0.3, 170, 440);
    const segs = 22;
    const fallbackPair: readonly [string, string] = [content.look.pink, shadeHex(content.look.pink, 0.8)];

    ribbonsRef.current = Array.from({ length: 11 }, (_, k) => {
      const length = baseLen * (0.62 + 0.38 * (((k * 7) % 11) / 10));
      const ax = g.x + g.w * (0.12 + 0.8 * (((k * 5) % 11) / 10));
      const ay = g.y + g.h * (0.06 + (0.86 * k) / 10);
      const colors = colorsRef.current[k % colorsRef.current.length] ?? fallbackPair;
      return {
        ax,
        ay,
        segLen: length / segs,
        colors,
        points: Array.from({ length: segs + 1 }, (_, i) => ({
          x: ax + (i % 2),
          y: ay + (i * length) / segs,
          px: ax,
          py: ay + (i * length) / segs,
        })),
      };
    });
  }, [heroData.gx, heroData.gy, heroData.gw, heroData.gh, content.look.pink]);

  const stepPhysics = useCallback((dt: number, t: number) => {
    const g = grilleRef.current;
    const heroEl = heroRef.current;
    if (!g || !heroEl) return;

    const targetSpeed = speedRef.current;
    windRef.current += (targetSpeed - windRef.current) * Math.min(1, dt * 2.2);
    const wind = windRef.current;

    const { w, h } = sizeRef.current;
    const far =
      Math.hypot(Math.max(g.x + g.w / 2, w - g.x), Math.max(g.y + g.h / 2, h - g.y)) +
      40;
    const radMul = RAD_MULTIPLIERS[targetSpeed] ?? 0;
    radRef.current += (radMul * far - radRef.current) * Math.min(1, dt * 1.9);
    heroEl.style.setProperty(
      "--r",
      `${radRef.current < 2 ? 0 : radRef.current.toFixed(1)}px`,
    );

    spinRef.current += wind * 430 * dt;
    if (bladesRef.current) {
      bladesRef.current.style.rotate = `${spinRef.current}deg`;
    }

    const mouse = mouseRef.current;
    const ribbons = ribbonsRef.current;
    for (let k = 0; k < ribbons.length; k++) {
      const r = ribbons[k]!;
      const gust = 1 + 0.35 * Math.sin(t * 2.3 + k * 1.7) + 0.2 * Math.sin(t * 5.1 + k);
      const pts = r.points;

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]!;
        if (i === 0) {
          p.x = r.ax;
          p.y = r.ay;
          continue;
        }
        let fx = wind * 760 * gust * (1 - (0.25 * i) / 22);
        let fy =
          900 - wind * 250 + wind * 300 * Math.sin(t * (4 + wind * 1.5) - i * 0.3 + k * 2.1);
        if (mouse) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 90 && dist > 0.001) {
            fx += (dx / dist) * (90 - dist) * 70;
            fy += (dy / dist) * (90 - dist) * 70;
          }
        }
        const vx = (p.x - p.px) * 0.965;
        const vy = (p.y - p.py) * 0.965;
        p.px = p.x;
        p.py = p.y;
        p.x += vx + fx * dt * dt;
        p.y += vy + fy * dt * dt;
      }

      for (let i = 2; i < pts.length - 1; i++) {
        const a = pts[i - 1]!;
        const b = pts[i]!;
        const c = pts[i + 1]!;
        b.x += ((a.x + c.x) / 2 - b.x) * 0.35;
        b.y += ((a.y + c.y) / 2 - b.y) * 0.35;
      }

      for (let iter = 0; iter < 14; iter++) {
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1]!;
          const b = pts[i]!;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const diff = (dist - r.segLen) / dist;
          if (i === 1) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += (dx * diff) / 2;
            a.y += (dy * diff) / 2;
            b.x -= (dx * diff) / 2;
            b.y -= (dy * diff) / 2;
          }
        }
      }
    }
  }, []);

  const paintRibbons = useCallback((t: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const { w, h } = sizeRef.current;
    ctx.clearRect(0, 0, w, h);

    const wind = windRef.current;
    const ribbons = ribbonsRef.current;
    for (let k = 0; k < ribbons.length; k++) {
      const r = ribbons[k]!;
      const pts = r.points;
      const edges = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)]!;
        const b = pts[Math.min(pts.length - 1, i + 1)]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const twist = Math.cos(i * 0.27 + k + t * wind * 1.2 * (i / 22));
        const halfW = (Math.abs(twist) * 0.75 + 0.25) * 7;
        return [
          p.x - (dy / dist) * halfW,
          p.y + (dx / dist) * halfW,
          p.x + (dy / dist) * halfW,
          p.y - (dx / dist) * halfW,
          twist,
        ] as const;
      });

      for (let i = 1; i < edges.length; i++) {
        const a = edges[i - 1]!;
        const b = edges[i]!;
        const color = b[4] > 0 ? r.colors[0] : r.colors[1];
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.lineTo(b[2], b[3]);
        ctx.lineTo(a[2], a[3]);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      ctx.fillStyle = r.colors[1];
      ctx.beginPath();
      ctx.arc(r.ax, r.ay, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, []);

  const drawStillFrame = useCallback(() => {
    windRef.current = speedRef.current;
    for (let i = 0; i < 240; i++) {
      stepPhysics(1 / 60, i / 60);
    }
    paintRibbons(4);
  }, [stepPhysics, paintRibbons]);

  const applySpeed = useCallback(
    (nextSpeed: number, userTriggered: boolean) => {
      const clamped = clamp(Math.round(nextSpeed), 0, 3);
      if (userTriggered) touchedRef.current = true;
      speedRef.current = clamped;
      setSpeed(clamped);
      if (reducedMotion) {
        drawStillFrame();
      }
    },
    [reducedMotion, drawStillFrame],
  );

  // Sync ribbon colors whenever look palette changes
  useEffect(() => {
    syncPalette();
    if (reducedMotion && grilleRef.current) {
      paintRibbons(4);
    }
  }, [syncPalette, reducedMotion, paintRibbons]);

  // Set up geometry, ResizeObserver, initial auto-ramp, and IntersectionObserver-gated rAF loop
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    syncPalette();
    placeScene();

    let timerId: number | undefined;
    let rafId = 0;
    let visible = false;
    let lastTime = 0;

    if (reducedMotion) {
      const initial = clamp(Math.round(heroData.startSpeed), 0, 3);
      speedRef.current = initial;
      // Draw static frame immediately (defer React state update to avoid sync setState in effect)
      drawStillFrame();
      timerId = window.setTimeout(() => {
        if (!touchedRef.current) setSpeed(initial);
      }, 0);
    } else {
      const tick = (now: number) => {
        const dt = Math.min(0.034, (now - (lastTime || now)) / 1000);
        const t = now / 1000;
        lastTime = now;
        if (dt > 0) {
          stepPhysics(dt / 2, t);
          stepPhysics(dt / 2, t);
        }
        paintRibbons(t);
        rafId = window.requestAnimationFrame(tick);
      };

      const io = new IntersectionObserver((entries) => {
        const isIn = entries.at(-1)?.isIntersecting ?? false;
        if (isIn && !visible) {
          lastTime = 0;
          rafId = window.requestAnimationFrame(tick);
        } else if (!isIn) {
          window.cancelAnimationFrame(rafId);
        }
        visible = isIn;
      });
      io.observe(heroEl);

      timerId = window.setTimeout(() => {
        if (!touchedRef.current) {
          applySpeed(clamp(Math.round(heroData.startSpeed), 0, 3), false);
        }
      }, 1100);

      const ro = new ResizeObserver(() => {
        if (
          heroEl.clientWidth !== sizeRef.current.w ||
          heroEl.clientHeight !== sizeRef.current.h
        ) {
          placeScene();
        }
      });
      ro.observe(heroEl);

      return () => {
        io.disconnect();
        ro.disconnect();
        window.cancelAnimationFrame(rafId);
        if (timerId !== undefined) window.clearTimeout(timerId);
      };
    }

    const ro = new ResizeObserver(() => {
      if (
        heroEl.clientWidth !== sizeRef.current.w ||
        heroEl.clientHeight !== sizeRef.current.h
      ) {
        placeScene();
        drawStillFrame();
      }
    });
    ro.observe(heroEl);

    return () => {
      ro.disconnect();
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [
    syncPalette,
    placeScene,
    stepPhysics,
    paintRibbons,
    drawStillFrame,
    reducedMotion,
    heroData.startSpeed,
    applySpeed,
  ]);

  const handleImageLoad = () => {
    const img = imgRef.current;
    const unit = unitRef.current;
    if (img && unit && img.naturalWidth > 0 && img.naturalHeight > 0) {
      unit.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`;
    }
    placeScene();
    if (reducedMotion) drawStillFrame();
  };

  const handleKnobPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grabRef.current = { moved: false, x: e.clientX, y: e.clientY };
  };

  const handleKnobPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const grab = grabRef.current;
    const knob = knobRef.current;
    if (!grab || !knob) return;
    if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 6) {
      grab.moved = true;
    }
    if (!grab.moved) return;
    const rect = knob.getBoundingClientRect();
    const angle =
      Math.atan2(
        e.clientX - rect.left - rect.width / 2,
        -(e.clientY - rect.top - rect.height / 2),
      ) * 57.3;
    let best = 0;
    SPEED_ANGLES.forEach((v, i) => {
      if (Math.abs(v - angle) < Math.abs(SPEED_ANGLES[best]! - angle)) {
        best = i;
      }
    });
    if (best !== speedRef.current) {
      applySpeed(best, true);
    }
  };

  const handleKnobPointerUp = () => {
    if (grabRef.current && !grabRef.current.moved) {
      applySpeed((speedRef.current + 1) % 4, true);
    }
    grabRef.current = null;
  };

  const handleKnobKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const deltaMap: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
    };
    const delta = deltaMap[e.key];
    if (delta !== undefined) {
      e.preventDefault();
      applySpeed(speedRef.current + delta, true);
    }
  };

  return (
    <section
      ref={heroRef}
      id="home"
      className={styles.hero}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse" && heroRef.current) {
          const rect = heroRef.current.getBoundingClientRect();
          mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        }
      }}
      onPointerLeave={() => {
        mouseRef.current = null;
      }}
    >
      {/* Desert heat scene */}
      <svg
        className={styles.scene}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <rect width="1440" height="900" fill="var(--hot)" />
        <circle cx="1130" cy="200" r="150" fill="var(--color-sun-ring)" />
        <circle cx="1130" cy="200" r="104" fill="var(--color-sun-core)" />
        <path
          d="M0 640C180 560 330 600 520 650S900 560 1100 600s240 30 340-10v310H0z"
          fill="var(--color-dune-far)"
        />
        <path
          d="M0 720c220-70 420 40 660 10s420-90 780-20v190H0z"
          fill="var(--color-dune-mid)"
        />
        <path
          d="M0 720c220-70 420 40 660 10-190 60-400 10-660 60z"
          fill="var(--color-dune-light)"
        />
        <g fill="var(--color-cactus)">
          <path d="M1290 720V560a14 14 0 0 1 28 0v44h20v-28a11 11 0 0 1 22 0v50h-42v94zM1290 660h-34v-46a10 10 0 0 0-20 0v66h54z" />
        </g>
        <path d="M0 812h1440v88H0z" fill="var(--color-sand-ground)" />
      </svg>

      {/* Alpine cool scene revealed from grille */}
      <svg
        className={cn(styles.scene, styles.sceneCool)}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <rect width="1440" height="900" fill="var(--sky)" />
        <circle cx="1130" cy="200" r="104" fill="var(--white)" />
        <g fill="var(--color-cloud)">
          <path d="M80 160h190a26 26 0 0 0 0-52h-20a44 44 0 0 0-84-8 34 34 0 0 0-54 10H80a25 25 0 0 0 0 50zM700 120h150a22 22 0 0 0 0-44h-14a36 36 0 0 0-68-6 26 26 0 0 0-40 6h-28a22 22 0 0 0 0 44z" />
        </g>
        <path
          d="M0 720 190 640l110 50 170-90 130 70 90-50 60 60 190-270 120 130 70-60 310 260v200H0z"
          fill="var(--color-peak-far)"
        />
        <path
          d="m940 410 120 130-44-8-30 40-44-46-36 40-36-26z"
          fill="var(--white)"
        />
        <path
          d="M0 780 200 710l170 60 210-90 240 70 240-130 180 90 200-80v290H0z"
          fill="var(--color-peak-mid)"
        />
        <g fill="var(--color-pine)">
          <path
            id="hero-pine"
            d="M40 815l34-70h-14l28-56h-12l26-56 26 56h-12l28 56h-14l34 70z"
          />
          <use href="#hero-pine" x="150" y="10" />
          <use href="#hero-pine" x="560" y="6" />
          <use href="#hero-pine" x="1120" />
          <use href="#hero-pine" x="1220" y="12" />
          <use href="#hero-pine" x="900" y="14" />
        </g>
        <path d="M0 812h1440v88H0z" fill="var(--color-snow-ground)" />
      </svg>

      <canvas ref={canvasRef} className={styles.rib} aria-hidden="true" />

      <div className={styles.grid}>
        <div className={styles.say}>
          <h1 className={styles.title}>{heroData.title}</h1>
          <p className={styles.text}>{heroData.text}</p>
          <div className={styles.cta}>
            <a className="btn" href="#order">
              {heroData.button}
            </a>
            <a className="btn btn-alt" href="#room">
              {heroData.button2}
            </a>
          </div>
        </div>

        <div className={styles.stage}>
          <div ref={unitRef} className={styles.unit}>
            {heroPhotoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={imgRef}
                className={styles.unitImg}
                src={heroPhotoSrc}
                alt={heroData.alt}
                onLoad={handleImageLoad}
              />
            ) : null}
            <div ref={fanRef} className={styles.fan} aria-hidden="true">
              <svg
                ref={bladesRef}
                className={styles.blades}
                viewBox="-50 -50 100 100"
              >
                <g fill="var(--color-blade)">
                  <path
                    id="hero-blade"
                    d="M0-6C14-20 12-40-4-46-18-42-20-18-6 0z"
                  />
                  <use href="#hero-blade" transform="rotate(90)" />
                  <use href="#hero-blade" transform="rotate(180)" />
                  <use href="#hero-blade" transform="rotate(270)" />
                </g>
                <circle r="8" fill="var(--color-blade)" />
              </svg>
            </div>
          </div>

          <div className={styles.dial}>
            <div
              ref={knobRef}
              className={styles.knob}
              role="slider"
              tabIndex={0}
              aria-label="Fan speed"
              aria-valuemin={0}
              aria-valuemax={3}
              aria-valuenow={speed}
              aria-valuetext={speedLabels[speed] ?? heroData.off}
              style={{ rotate: `${SPEED_ANGLES[speed] ?? -125}deg` }}
              onPointerDown={handleKnobPointerDown}
              onPointerMove={handleKnobPointerMove}
              onPointerUp={handleKnobPointerUp}
              onPointerCancel={() => {
                grabRef.current = null;
              }}
              onKeyDown={handleKnobKeyDown}
            />
            <button
              type="button"
              className={cn(styles.speedBtn, styles.btnOff)}
              aria-pressed={speed === 0}
              onClick={() => applySpeed(0, true)}
            >
              {heroData.off}
            </button>
            <button
              type="button"
              className={cn(styles.speedBtn, styles.btnLow)}
              aria-pressed={speed === 1}
              onClick={() => applySpeed(1, true)}
            >
              {heroData.low}
            </button>
            <button
              type="button"
              className={cn(styles.speedBtn, styles.btnMedium)}
              aria-pressed={speed === 2}
              onClick={() => applySpeed(2, true)}
            >
              {heroData.medium}
            </button>
            <button
              type="button"
              className={cn(styles.speedBtn, styles.btnHigh)}
              aria-pressed={speed === 3}
              onClick={() => applySpeed(3, true)}
            >
              {heroData.high}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
