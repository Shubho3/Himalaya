import type { LookColors } from "@/content/schema";

export function relativeLuminance(hex: string): number {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#000000";
  const channels = [1, 3, 5].map((idx) => {
    const raw = parseInt(clean.slice(idx, idx + 2), 16) / 255;
    return raw <= 0.04045 ? raw / 12.92 : ((raw + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (channels[0] ?? 0) + 0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function findContrastWarnings(look: LookColors): string[] {
  const pairs: ReadonlyArray<readonly [string, string, string]> = [
    ["#ffffff", look.pink, "White text on pink"],
    ["#ffffff", look.blue, "White text on deep blue"],
    [look.ink, look.hot, "Text on yellow"],
    [look.ink, look.sky, "Text on sky blue"],
    [look.ink, look.rose, "Text on pale rose"],
    [look.ink, "#ffffff", "Text on white"],
  ];

  return pairs
    .filter(([fg, bg]) => contrastRatio(fg, bg) < 4.5)
    .map(([, , label]) => label);
}

export function shadeHex(hex: string, factor: number): string {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#000000";
  return (
    "#" +
    [1, 3, 5]
      .map((i) =>
        Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(i, i + 2), 16) * factor)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
