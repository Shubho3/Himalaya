import type { EnquiryRecord, SiteContent } from "@/content/schema";

export function getAtPath(obj: unknown, path: string): unknown {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current === null || current === undefined) return undefined;
    if (Array.isArray(current)) {
      const idx = Number(key);
      if (!Number.isInteger(idx) || idx < 0 || idx >= current.length) return undefined;
      current = current[idx];
    } else if (typeof current === "object") {
      current = (current as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return current;
}

export function setAtPath<T>(root: T, path: string, value: unknown): T {
  const keys = path.split(".");

  function update(node: unknown, depth: number): unknown {
    const key = keys[depth];
    if (key === undefined) return value;
    const isLast = depth === keys.length - 1;

    if (Array.isArray(node)) {
      const idx = Number(key);
      const copy = [...node];
      copy[idx] = isLast ? value : update(copy[idx], depth + 1);
      return copy;
    }

    const record =
      node && typeof node === "object" ? (node as Record<string, unknown>) : {};
    return {
      ...record,
      [key]: isLast ? value : update(record[key], depth + 1),
    };
  }

  return update(root, 0) as T;
}

export function getOriginalPhoto(
  base: SiteContent,
  current: SiteContent,
  path: string,
): string {
  const match = /^models\.(\d+)\.photo$/.exec(path);
  if (match) {
    const idx = Number(match[1]);
    const currentModel = current.models[idx];
    if (currentModel) {
      const baseMatch = base.models.find((m) => m.id === currentModel.id);
      if (baseMatch) return baseMatch.photo;
    }
    return "";
  }
  const value = getAtPath(base, path);
  return typeof value === "string" ? value : "";
}

function escapeCsvCell(value: string | number): string {
  let str = String(value ?? "");
  if (/^[=+\-@\t]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildEnquiriesCsv(enquiries: readonly EnquiryRecord[]): string {
  const header = [
    "Date",
    "Name",
    "Phone",
    "City",
    "Buying for",
    "Order",
    "Total",
    "Status",
    "Note",
  ];
  const rows = enquiries.map((l) => [
    l.at,
    l.name,
    l.phone,
    l.city,
    l.buyer,
    l.order,
    l.total,
    l.status,
    l.note,
  ]);
  // UTF-8 BOM so Microsoft Excel opens Hindi/Devanagari and symbols cleanly
  return (
    "\uFEFF" +
    [header, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\r\n")
  );
}

export function downloadTextFile(
  filename: string,
  text: string,
  mimeType = "text/plain;charset=utf-8",
): void {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function resizeImageToWebp(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize image canvas.");
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    return canvas.toDataURL("image/webp", 0.86);
  } finally {
    bitmap.close();
  }
}

export function sanitizeTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function isShortSideBySideField(field: { path: string; kind: string }): boolean {
  return (
    ["num", "text", "range", "color", "bool", "pick"].includes(field.kind) &&
    !/title$/.test(field.path)
  );
}
