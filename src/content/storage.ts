"use client";

import {
  enquirySchema,
  siteContentSchema,
  type EnquiryRecord,
  type SiteContent,
} from "@/content/schema";

export const CONTENT_STORAGE_KEY = "himalaya-preview-content-v1";
export const ENQUIRIES_STORAGE_KEY = "himalaya-preview-enquiries-v1";
export const CONTENT_EVENT = "himalaya:content-updated";
export const ENQUIRIES_EVENT = "himalaya:enquiries-updated";

export function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Lays a partial/older saved JSON object over the base content structure so
 * schema updates never break older localStorage saves.
 */
export function mergeOverBase<T>(base: T, override: unknown): T {
  if (Array.isArray(base) || typeof base !== "object" || base === null) {
    return (override === undefined ? base : override) as T;
  }
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  if (override && typeof override === "object" && !Array.isArray(override)) {
    const src = override as Record<string, unknown>;
    for (const key of Object.keys(base as Record<string, unknown>)) {
      result[key] = mergeOverBase(
        (base as Record<string, unknown>)[key],
        src[key],
      );
    }
  }
  return result as T;
}

export function readStoredContent(base: SiteContent): SiteContent {
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) return base;
    const merged = mergeOverBase(base, JSON.parse(raw));
    const parsed = siteContentSchema.safeParse(merged);
    if (parsed.success) return parsed.data;
    return base;
  } catch {
    return base;
  }
}

export function writeStoredContent(content: SiteContent): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(content));
    window.dispatchEvent(new CustomEvent(CONTENT_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredContent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(CONTENT_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(CONTENT_EVENT));
    return true;
  } catch {
    return false;
  }
}

let memoryEnquiries: EnquiryRecord[] = [];

export function readStoredEnquiries(): EnquiryRecord[] {
  if (typeof window === "undefined") return memoryEnquiries;
  try {
    const raw = window.localStorage.getItem(ENQUIRIES_STORAGE_KEY);
    if (!raw) return memoryEnquiries;
    const parsedJson: unknown = JSON.parse(raw);
    if (!Array.isArray(parsedJson)) return [];
    const valid: EnquiryRecord[] = [];
    for (const item of parsedJson) {
      const checked = enquirySchema.safeParse(item);
      if (checked.success) valid.push(checked.data);
    }
    memoryEnquiries = valid;
    return valid;
  } catch {
    return memoryEnquiries;
  }
}

export function writeStoredEnquiries(list: EnquiryRecord[]): boolean {
  memoryEnquiries = list;
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(ENQUIRIES_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(ENQUIRIES_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function formatTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return String(template ?? "").replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

export function formatSpecValue(
  spec: { key: string; value: string },
  model: Record<string, unknown>,
): string {
  const raw = model[spec.key];
  if (raw === "" || raw === null || raw === undefined) return "–";
  const formatted =
    typeof raw === "number" ? raw.toLocaleString("en-IN") : String(raw);
  return formatTemplate(spec.value, { v: formatted });
}

export function getExtraSpecLabels(
  models: ReadonlyArray<{ extra: ReadonlyArray<{ label: string; value: string }> }>,
): string[] {
  const set = new Set<string>();
  for (const m of models) {
    for (const e of m.extra) {
      if (e.label) set.add(e.label);
    }
  }
  return [...set];
}
