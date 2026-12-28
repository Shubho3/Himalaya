export interface CoolingEstimate {
  tempIn: number;
  humidity: number;
  wetBulb: number;
  tempOutRaw: number;
  tempOut: number;
  drop: number;
  tier: "good" | "ok" | "poor";
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Wet-bulb temperature estimate using the Stull (2011) empirical formula.
 */
export function stullWetBulb(tempC: number, humidityPct: number): number {
  const h = clamp(humidityPct, 1, 100);
  return (
    tempC * Math.atan(0.151977 * Math.sqrt(h + 8.313659)) +
    Math.atan(tempC + h) -
    Math.atan(h - 1.676331) +
    0.00391838 * h ** 1.5 * Math.atan(0.023101 * h) -
    4.686035
  );
}

/**
 * Estimates evaporative air cooler outlet temperature at a given pad efficiency.
 */
export function estimateCooling(
  tempC: number,
  humidityPct: number,
  efficiencyPct = 80,
): CoolingEstimate {
  const eff = clamp(efficiencyPct, 1, 100) / 100;
  const wetBulb = stullWetBulb(tempC, humidityPct);
  const tempOutRaw = tempC - eff * (tempC - wetBulb);
  const tempOut = Math.round(tempOutRaw);
  const drop = tempC - tempOut;
  const tier = drop >= 11 ? "good" : drop >= 6 ? "ok" : "poor";

  return {
    tempIn: tempC,
    humidity: humidityPct,
    wetBulb,
    tempOutRaw,
    tempOut,
    drop,
    tier,
  };
}

function mixRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  k: number,
): string {
  return `rgb(${a.map((v, i) => Math.round(v + ((b[i] ?? v) - v) * k)).join(",")})`;
}

/**
 * Maps an air temperature (°C) to the preview's warm-to-cool background ramp.
 */
export function temperatureColor(tempC: number): string {
  const stops: ReadonlyArray<readonly [number, readonly [number, number, number]]> = [
    [18, [176, 217, 238]],
    [25, [194, 228, 243]],
    [29, [226, 239, 232]],
    [33, [255, 232, 170]],
    [40, [255, 208, 130]],
    [48, [244, 168, 128]],
  ];

  let idx = 1;
  while (idx < stops.length - 1 && tempC > (stops[idx]?.[0] ?? 48)) {
    idx++;
  }
  const prev = stops[idx - 1] ?? stops[0]!;
  const next = stops[idx] ?? stops[stops.length - 1]!;
  const k = clamp((tempC - prev[0]) / (next[0] - prev[0]), 0, 1);
  return mixRgb(prev[1], next[1], k);
}
