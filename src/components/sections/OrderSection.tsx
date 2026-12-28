"use client";

import { useEffect, useRef, useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import {
  formatSpecValue,
  formatTemplate,
  readStoredEnquiries,
  writeStoredEnquiries,
} from "@/content/storage";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { resolveAssetSrc } from "@/lib/paths";
import { cn } from "@/lib/cn";
import styles from "./OrderSection.module.css";

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function createEnquiryRecord(input: {
  name: string;
  phone: string;
  city: string;
  buyer: string;
  order: string;
  total: number;
}) {
  return {
    id: Date.now(),
    at: new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    name: input.name,
    phone: input.phone,
    city: input.city,
    buyer: input.buyer,
    order: input.order,
    total: input.total,
    status: "New" as const,
    note: "",
  };
}

function Wheel({ cx }: { cx: number }) {
  return (
    <g className={styles.wheel}>
      <circle cx={cx} cy="356" r="42" fill="var(--ink)" />
      <circle cx={cx} cy="356" r="23" fill="#ffffff" />
      <circle cx={cx} cy="356" r="9" fill="var(--pink)" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <circle
          key={deg}
          cx={(cx + 16 * Math.cos((deg * Math.PI) / 180)).toFixed(2)}
          cy={(356 + 16 * Math.sin((deg * Math.PI) / 180)).toFixed(2)}
          r="3"
          fill="var(--ink)"
        />
      ))}
    </g>
  );
}

function Flower({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <circle
          key={deg}
          cx={(x + 9 * Math.cos((deg * Math.PI) / 180)).toFixed(2)}
          cy={(y + 9 * Math.sin((deg * Math.PI) / 180)).toFixed(2)}
          r="6"
          fill={color}
        />
      ))}
      <circle cx={x} cy={y} r="5" fill="var(--hot)" />
    </g>
  );
}

export function OrderSection() {
  const { content, visibleModels, setQuantity, getQuantity } = useSiteContent();
  const reducedMotion = useReducedMotion();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [buyerOverride, setBuyerOverride] = useState<string | null>(null);
  const [badFields, setBadFields] = useState<Record<string, boolean>>({});
  const [errorMsg, setErrorMsg] = useState("");
  const [driving, setDriving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [summaryText, setSummaryText] = useState("");

  const doneRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    };
  }, []);

  const step = content.order.step > 0 ? content.order.step : 1;
  const buyer =
    buyerOverride && content.order.buyers.includes(buyerOverride)
      ? buyerOverride
      : (content.order.buyers[0] ?? "");

  const modelQuantities = visibleModels.map((m) => getQuantity(m.id, m.order));
  const totalUnits = modelQuantities.reduce((sum, n) => sum + n, 0);
  const crates = modelQuantities.flatMap((n, i) =>
    Array<number>(Math.ceil(n / step)).fill(i),
  );
  const drawnCount = Math.min(crates.length, 42);

  const litresSpec = content.specs.find((r) => r.key === "litres");
  const waDigits = content.contact.whatsapp.replace(/\D/g, "");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const invalid: Record<string, boolean> = {};
    const missingLabels: string[] = [];

    if (!name.trim()) {
      invalid.fn = true;
      missingLabels.push(content.order.errName);
    }
    if (phone.replace(/\D/g, "").length < 10) {
      invalid.fp = true;
      missingLabels.push(content.order.errPhone);
    }
    if (!city.trim()) {
      invalid.fc = true;
      missingLabels.push(content.order.errCity);
    }

    setBadFields(invalid);

    if (totalUnits <= 0) {
      setErrorMsg(content.order.errEmpty);
      const firstQty = document.getElementById("order-qty-0");
      firstQty?.focus();
      return;
    }

    if (missingLabels.length > 0) {
      setErrorMsg(`Add ${missingLabels.join(", ")}.`);
      if (invalid.fn) nameRef.current?.focus();
      else if (invalid.fp) phoneRef.current?.focus();
      else if (invalid.fc) cityRef.current?.focus();
      return;
    }

    setErrorMsg("");
    const orderLines = visibleModels
      .map((m, i) => {
        const q = modelQuantities[i] ?? 0;
        return q > 0 ? `${q} × ${m.name} (${m.finish})\n` : "";
      })
      .join("");

    const msg = `${name.trim()}, ${phone.trim()}\n${formatTemplate(
      content.order.deliver,
      { city: city.trim() },
    )}\n${formatTemplate(content.order.buyingFor, { buyer })}\n\n${orderLines}${formatTemplate(
      content.order.total,
      { total: totalUnits },
    )}`;

    setSummaryText(msg);

    const list = readStoredEnquiries();
    const record = createEnquiryRecord({
      name: name.trim(),
      phone: phone.trim(),
      city: city.trim(),
      buyer,
      order: visibleModels
        .map((m, i) => {
          const q = modelQuantities[i] ?? 0;
          return q > 0 ? `${q} × ${m.name}` : "";
        })
        .filter(Boolean)
        .join(", "),
      total: totalUnits,
    });
    writeStoredEnquiries([record, ...list]);

    setDriving(true);
    timerRef.current = window.setTimeout(
      () => {
        setSubmitted(true);
        doneRef.current?.focus({ preventScroll: true });
      },
      reducedMotion ? 0 : 900,
    );
  };

  return (
    <section className={cn("band", styles.section)} id="order">
      <div className="in">
        <div className="lead">
          <h2>{content.order.title}</h2>
          <p className={styles.truckLine} aria-live="polite">
            {totalUnits > 0
              ? `${formatTemplate(content.order.loaded, { total: totalUnits })}${
                  crates.length > 42 ? content.order.more : ""
                }`
              : content.order.empty}
          </p>
        </div>

        <div className={styles.road}>
          <svg
            className={cn(styles.truck, driving && styles.truckGo)}
            viewBox="0 0 1000 400"
            role="img"
            aria-label="Delivery truck showing the coolers in your order"
          >
            <ellipse cx="500" cy="394" rx="450" ry="9" fill="var(--ink)" opacity="0.25" />
            <path d="M40 60h640v14H40z" fill="var(--pink)" />
            <path
              d="M52 74h616v182H52z"
              fill="color-mix(in srgb, var(--blue) 78%, #000000)"
            />

            <g>
              {crates.slice(0, drawnCount).map((modelIdx, k) => {
                const m = visibleModels[modelIdx];
                if (!m) return null;
                const x = 64 + (k % 14) * 42.6;
                const y = 196 - Math.floor(k / 14) * 59;
                const s = clamp(0.62 + m.litres / 290, 0.7, 1);
                return (
                  <g
                    key={`${k}-${m.id}`}
                    className={reducedMotion ? undefined : styles.crate}
                  >
                    <g transform={`translate(${x} ${y + 56 - 56 * s}) scale(${s})`}>
                      <rect
                        width="37"
                        height="53"
                        rx="3"
                        fill={m.dark ? "var(--color-cooler-dark-alt)" : "#ffffff"}
                      />
                      <path
                        d="M5 9h27M5 15h27M5 21h27M5 27h27"
                        stroke={m.dark ? "var(--sky)" : "var(--ink)"}
                        strokeWidth="3"
                      />
                      <path
                        d="M18.5 35v13"
                        stroke="var(--color-peak-mid)"
                        strokeWidth="3"
                      />
                      <path d="M4 53h7v3H4zM26 53h7v3h-7z" fill="var(--hot)" />
                    </g>
                  </g>
                );
              })}
            </g>

            <path d="M40 60h16v200H40zM664 60h16v200h-16z" fill="var(--pink)" />
            <path d="M34 252h652v66H34z" fill="var(--blue)" />
            <path d="M34 252h652v8H34zM34 310h652v8H34z" fill="#ffffff" />
            <text
              x="360"
              y="299"
              textAnchor="middle"
              fill="var(--hot)"
              style={{
                fontFamily: "var(--font-devanagari)",
                fontWeight: 800,
                fontSize: "40px",
              }}
            >
              {content.brand.script}
            </text>

            <Flower x={230} y={285} color="var(--pink)" />
            <Flower x={490} y={285} color="var(--pink)" />
            <Flower x={100} y={285} color="#ffffff" />
            <Flower x={620} y={285} color="#ffffff" />

            <path
              d="M694 318V96q0-26 26-26h130q22 0 32 20l46 98q32 6 32 36v94z"
              fill="var(--color-truck-cab)"
            />
            <path d="M694 90q0-20 26-20h130q22 0 32 20l6 12H694z" fill="var(--hot)" />
            <path d="M706 70h170l-10-26H716z" fill="var(--blue)" />
            <path
              d="M716 44h150"
              stroke="#ffffff"
              strokeWidth="5"
              strokeDasharray="6 10"
            />
            <path
              d="M800 116h72l34 74H800z"
              fill="var(--sky)"
              stroke="#ffffff"
              strokeWidth="7"
            />
            <path
              d="M716 116h62v74h-62z"
              fill="var(--sky)"
              stroke="#ffffff"
              strokeWidth="7"
            />
            <path d="M694 224h266v14H694z" fill="#ffffff" />
            <path
              d="M932 246h26v28h-26z"
              fill="var(--hot)"
              stroke="#ffffff"
              strokeWidth="4"
            />
            <path d="M684 302h290v22H684z" fill="var(--ink)" />
            <Flower x={750} y={272} color="#ffffff" />
            <Flower x={880} y={272} color="var(--hot)" />
            <Wheel cx={150} />
            <Wheel cx={256} />
            <Wheel cx={820} />
          </svg>
        </div>

        <div className={styles.desk}>
          <div>
            <h3 className={styles.deskHeading}>{content.order.howMany}</h3>
            <div>
              {visibleModels.map((m, i) => {
                const imgSrc = resolveAssetSrc(m.photo);
                const val = modelQuantities[i] ?? 0;
                const tankLabel = litresSpec
                  ? formatSpecValue(litresSpec, m as unknown as Record<string, unknown>)
                  : `${m.litres} L`;
                return (
                  <div key={m.id} className={styles.qtyRow}>
                    {imgSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className={styles.qtyImg} src={imgSrc} alt="" />
                    ) : null}
                    <label className={styles.qtyLabel} htmlFor={`order-qty-${i}`}>
                      {m.name}
                      <small>
                        {m.finish}, {tankLabel}
                      </small>
                    </label>
                    <button
                      type="button"
                      className={styles.qtyBtn}
                      aria-label={`${step} fewer ${m.name}`}
                      onClick={() => setQuantity(m.id, val - step)}
                    >
                      −
                    </button>
                    <input
                      id={`order-qty-${i}`}
                      className={styles.qtyInput}
                      type="number"
                      min={0}
                      max={999}
                      inputMode="numeric"
                      value={val}
                      onChange={(e) =>
                        setQuantity(m.id, parseInt(e.target.value, 10) || 0)
                      }
                    />
                    <button
                      type="button"
                      className={styles.qtyBtn}
                      aria-label={`${step} more ${m.name}`}
                      onClick={() => setQuantity(m.id, val + step)}
                    >
                      +
                    </button>
                  </div>
                );
              })}
            </div>
            <p className={cn("small", styles.note)}>{content.order.note}</p>
          </div>

          <div>
            {!submitted ? (
              <form className={styles.form} noValidate onSubmit={handleSubmit}>
                <h3 className={styles.formHeading}>{content.order.formTitle}</h3>
                <label htmlFor="order-fn">
                  <span>{content.order.name}</span>
                  <input
                    ref={nameRef}
                    id="order-fn"
                    autoComplete="name"
                    className={badFields.fn ? styles.bad : undefined}
                    aria-invalid={badFields.fn ? true : undefined}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label htmlFor="order-fp">
                  <span>{content.order.phone}</span>
                  <input
                    ref={phoneRef}
                    id="order-fp"
                    type="tel"
                    autoComplete="tel"
                    className={badFields.fp ? styles.bad : undefined}
                    aria-invalid={badFields.fp ? true : undefined}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>
                <label htmlFor="order-fc">
                  <span>{content.order.city}</span>
                  <input
                    ref={cityRef}
                    id="order-fc"
                    autoComplete="address-level2"
                    className={badFields.fc ? styles.bad : undefined}
                    aria-invalid={badFields.fc ? true : undefined}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </label>
                <label htmlFor="order-ft">
                  <span>{content.order.buyer}</span>
                  <select
                    id="order-ft"
                    value={buyer}
                    onChange={(e) => setBuyerOverride(e.target.value)}
                  >
                    {content.order.buyers.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </label>

                <div className={styles.err} role="alert">
                  {errorMsg}
                </div>
                <div>
                  <button type="submit" className="btn">
                    {content.order.send}
                  </button>
                </div>
              </form>
            ) : (
              <div ref={doneRef} className={styles.done} tabIndex={-1}>
                <h3 className={styles.doneHeading}>{content.order.doneTitle}</h3>
                <p>{content.order.doneText}</p>
                <pre className={styles.msg}>{summaryText}</pre>
                {waDigits ? (
                  <a
                    className={cn("btn", styles.waBtn)}
                    href={`https://wa.me/${waDigits}?text=${encodeURIComponent(summaryText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {content.order.whatsapp}
                  </a>
                ) : null}
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setDriving(false);
                    setSubmitted(false);
                    window.requestAnimationFrame(() => nameRef.current?.focus());
                  }}
                >
                  {content.order.change}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
