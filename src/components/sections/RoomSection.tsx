"use client";

import { useRef, useState } from "react";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { formatTemplate } from "@/content/storage";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { calculateRunningCost } from "@/lib/cost";
import { recommendCooler } from "@/lib/recommend";
import { cn } from "@/lib/cn";
import styles from "./RoomSection.module.css";

const ORIGIN_X = 40;
const ORIGIN_Y = 36;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function RoomSection() {
  const { content, visibleModels } = useSiteContent();
  const reducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef(false);

  const [lengthOverride, setLengthOverride] = useState<number | null>(null);
  const [widthOverride, setWidthOverride] = useState<number | null>(null);
  const [hoursOverride, setHoursOverride] = useState<number | null>(null);
  const [rateOverride, setRateOverride] = useState<number | null>(null);

  const maxLength = Math.max(10, content.room.maxLength || 60);
  const maxWidth = Math.max(10, content.room.maxWidth || 40);
  const lengthFt = clamp(lengthOverride ?? content.room.startLength, 10, maxLength);
  const widthFt = clamp(widthOverride ?? content.room.startWidth, 10, maxWidth);
  const hours = clamp(hoursOverride ?? content.room.startHours, 1, 24);
  const rate = clamp(rateOverride ?? content.room.startRate, 1, 30);

  const scale = Math.min(600 / maxLength, 400 / maxWidth);
  const rec = recommendCooler(visibleModels, lengthFt, widthFt);

  const roomW = lengthFt * scale;
  const roomH = widthFt * scale;
  const reachW = rec ? Math.min(rec.model.throw, lengthFt) * scale : 0;
  const doorH = Math.min(46, roomH * 0.4);
  const running = rec ? calculateRunningCost(rec.totalWatts, hours, rate) : null;

  const gridLinesX: number[] = [];
  for (let i = 0; i <= maxLength; i += 5) gridLinesX.push(i);
  const gridLinesY: number[] = [];
  for (let i = 0; i <= maxWidth; i += 5) gridLinesY.push(i);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const q = 660 / rect.width;
    const nextL = clamp(Math.round(((clientX - rect.left) * q - ORIGIN_X) / scale), 10, maxLength);
    const nextW = clamp(Math.round(((clientY - rect.top) * q - ORIGIN_Y) / scale), 10, maxWidth);
    setLengthOverride(nextL);
    setWidthOverride(nextW);
  };

  return (
    <section className={cn("band", styles.section)} id="room">
      <div className="in">
        <div className="lead">
          <h2>{content.room.title}</h2>
          <p>{content.room.text}</p>
        </div>

        <div className={styles.plan}>
          <svg
            ref={svgRef}
            className={styles.planSvg}
            viewBox="0 0 660 460"
            role="img"
            aria-label="Floor plan of your room with the suggested cooler"
            onPointerDown={(e) => {
              if ((e.target as Element).closest("[data-handle='true']")) {
                dragRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              dragRef.current = false;
            }}
            onPointerCancel={() => {
              dragRef.current = false;
            }}
          >
            <g stroke="color-mix(in srgb, var(--blue) 86%, #ffffff)" strokeWidth="1">
              {gridLinesX.map((x) => (
                <path
                  key={`x-${x}`}
                  d={`M${ORIGIN_X + x * scale} ${ORIGIN_Y}V${ORIGIN_Y + maxWidth * scale}`}
                />
              ))}
              {gridLinesY.map((y) => (
                <path
                  key={`y-${y}`}
                  d={`M${ORIGIN_X} ${ORIGIN_Y + y * scale}H${ORIGIN_X + maxLength * scale}`}
                />
              ))}
            </g>

            <rect
              x={ORIGIN_X}
              y={ORIGIN_Y}
              width={roomW}
              height={roomH}
              fill="var(--hot)"
            />

            {rec
              ? Array.from({ length: rec.count }, (_, idx) => {
                  const cy = ORIGIN_Y + (roomH * (idx + 0.5)) / rec.count;
                  const halfSpread = roomH / rec.count / 2;
                  const dur = ((38 / (rec.model.throw || 38)) * 0.7).toFixed(2);
                  return (
                    <g key={`cone-${idx}`}>
                      <path
                        d={`M${ORIGIN_X + 16} ${cy - 9}L${ORIGIN_X + reachW} ${
                          cy - halfSpread
                        }V${cy + halfSpread}L${ORIGIN_X + 16} ${cy + 9}z`}
                        fill="var(--sky)"
                      />
                      {!reducedMotion
                        ? [0, 1, 2, 3, 4].map((k) => (
                            <path
                              key={k}
                              d={`M${ORIGIN_X + 20} ${cy + (k - 2) * 3}L${
                                ORIGIN_X + reachW - 4
                              } ${cy + (k - 2) * halfSpread * 0.42}`}
                              stroke="#ffffff"
                              strokeWidth="3"
                              strokeDasharray="14 34"
                              fill="none"
                            >
                              <animate
                                attributeName="stroke-dashoffset"
                                from="48"
                                to="0"
                                dur={`${dur}s`}
                                repeatCount="indefinite"
                              />
                            </path>
                          ))
                        : null}
                    </g>
                  );
                })
              : null}

            <rect
              x={ORIGIN_X}
              y={ORIGIN_Y}
              width={roomW}
              height={roomH}
              fill="none"
              stroke="#ffffff"
              strokeWidth="8"
            />
            <path
              d={`M${ORIGIN_X + roomW} ${ORIGIN_Y + roomH / 2 - doorH / 2}v${doorH}`}
              stroke="color-mix(in srgb, var(--blue) 84%, #000000)"
              strokeWidth="10"
            />
            <path
              d={`M${ORIGIN_X + roomW} ${ORIGIN_Y + roomH / 2 - doorH / 2}l${
                doorH * 0.8
              } ${-doorH * 0.5}`}
              stroke="#ffffff"
              strokeWidth="5"
            />

            {rec
              ? Array.from({ length: rec.count }, (_, idx) => {
                  const cy = ORIGIN_Y + (roomH * (idx + 0.5)) / rec.count;
                  const fill = rec.model.dark ? "var(--color-cooler-dark)" : "#ffffff";
                  const line = rec.model.dark ? "var(--sky)" : "var(--ink)";
                  return (
                    <g key={`unit-${idx}`}>
                      <rect
                        x={ORIGIN_X - 14}
                        y={cy - 15}
                        width="30"
                        height="30"
                        rx="3"
                        fill={fill}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <path
                        d={`M${ORIGIN_X + 10} ${cy - 10}v20`}
                        stroke={line}
                        strokeWidth="4"
                      />
                    </g>
                  );
                })
              : null}

            <text
              x={ORIGIN_X + roomW / 2}
              y={ORIGIN_Y - 12}
              fill="#ffffff"
              textAnchor="middle"
              fontWeight="700"
              fontSize="20"
            >
              {lengthFt} {content.room.unit}
            </text>
            <text
              transform={`translate(${ORIGIN_X - 20} ${ORIGIN_Y + roomH - 10}) rotate(-90)`}
              fill="#ffffff"
              fontWeight="700"
              fontSize="20"
            >
              {widthFt} {content.room.unit}
            </text>

            <g className={styles.handle} data-handle="true">
              <circle
                cx={ORIGIN_X + roomW}
                cy={ORIGIN_Y + roomH}
                r="40"
                fill="transparent"
              />
              <circle
                cx={ORIGIN_X + roomW}
                cy={ORIGIN_Y + roomH}
                r="17"
                fill="var(--pink)"
                stroke="#ffffff"
                strokeWidth="5"
              />
            </g>
          </svg>

          <div>
            <div className={styles.areaLine}>
              {formatTemplate(content.room.area, {
                length: lengthFt,
                width: widthFt,
                area: (lengthFt * widthFt).toLocaleString("en-IN"),
              })}
            </div>
            <div className={styles.fit} aria-live="polite">
              {rec ? `${rec.count > 1 ? `${rec.count} × ` : ""}${rec.model.name}` : "–"}
            </div>
            <p>
              {rec
                ? `${formatTemplate(
                    rec.coversLength ? content.room.fits : content.room.short,
                    { throw: rec.model.throw, length: lengthFt },
                  )} ${content.room.tip}`
                : ""}
            </p>

            <div className={styles.fields}>
              <label htmlFor="room-len">
                <span>{content.room.length}</span>{" "}
                <span>
                  {lengthFt} {content.room.unit}
                </span>
                <input
                  id="room-len"
                  type="range"
                  min={10}
                  max={maxLength}
                  value={lengthFt}
                  onChange={(e) => setLengthOverride(Number(e.target.value))}
                />
              </label>

              <label htmlFor="room-wid">
                <span>{content.room.width}</span>{" "}
                <span>
                  {widthFt} {content.room.unit}
                </span>
                <input
                  id="room-wid"
                  type="range"
                  min={10}
                  max={maxWidth}
                  value={widthFt}
                  onChange={(e) => setWidthOverride(Number(e.target.value))}
                />
              </label>

              <label htmlFor="room-hrs">
                <span>{content.room.hours}</span>
                <input
                  id="room-hrs"
                  type="number"
                  min={1}
                  max={24}
                  value={hours}
                  onChange={(e) => setHoursOverride(Number(e.target.value) || content.room.startHours)}
                />
              </label>

              <label htmlFor="room-rate">
                <span>{content.room.rate}</span>
                <input
                  id="room-rate"
                  type="number"
                  min={1}
                  max={30}
                  step="0.5"
                  value={rate}
                  onChange={(e) => setRateOverride(Number(e.target.value) || content.room.startRate)}
                />
              </label>
            </div>

            {running && rec ? (
              <div className={styles.cost}>
                <b>
                  {formatTemplate(content.room.cost, {
                    cost: `${content.room.currency}${running.costRounded.toLocaleString("en-IN")}`,
                  })}
                </b>
                <span>
                  {formatTemplate(content.room.units, {
                    units: running.kwhPerDay.toFixed(2),
                    watts: rec.totalWatts,
                  })}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
