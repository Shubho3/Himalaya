"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { CoolerModel, SiteContent } from "@/content/schema";
import {
  CONTENT_EVENT,
  CONTENT_STORAGE_KEY,
  readStoredContent,
} from "@/content/storage";

interface SiteContentContextValue {
  content: SiteContent;
  visibleModels: CoolerModel[];
  quantities: Record<string, number>;
  addToTruck: (modelId: string, step: number) => void;
  setQuantity: (modelId: string, qty: number) => void;
  getQuantity: (modelId: string, fallback: number) => number;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

function subscribeContent(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === CONTENT_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CONTENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CONTENT_EVENT, callback);
  };
}

let cachedRaw: string | null | undefined;
let cachedParsed: SiteContent | null = null;

function getStoredSnapshot(initialContent: SiteContent): SiteContent {
  if (typeof window === "undefined") return initialContent;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CONTENT_STORAGE_KEY);
  } catch {
    return initialContent;
  }
  if (raw === cachedRaw && cachedParsed) return cachedParsed;
  cachedRaw = raw;
  cachedParsed = raw ? readStoredContent(initialContent) : initialContent;
  return cachedParsed;
}

interface SiteContentProviderProps {
  initialContent: SiteContent;
  children: ReactNode;
}

export function SiteContentProvider({
  initialContent,
  children,
}: SiteContentProviderProps) {
  const content = useSyncExternalStore(
    subscribeContent,
    () => getStoredSnapshot(initialContent),
    () => initialContent,
  );

  // Track user-modified order quantities keyed by model id
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    const root = document.documentElement;
    for (const [key, value] of Object.entries(content.look)) {
      if (/^#[0-9a-fA-F]{6}$/.test(value)) {
        root.style.setProperty(`--${key}`, value);
      }
    }
    if (content.seo.title || content.brand.name) {
      document.title = content.seo.title || content.brand.name;
    }
  }, [content.look, content.seo.title, content.brand.name]);

  const visibleModels = useMemo(
    () => content.models.filter((m) => m.show),
    [content.models],
  );

  const setQuantity = useCallback((modelId: string, qty: number) => {
    const clamped = Math.min(999, Math.max(0, Math.round(qty) || 0));
    setQuantities((prev) => ({ ...prev, [modelId]: clamped }));
  }, []);

  const addToTruck = useCallback(
    (modelId: string, step: number) => {
      const model = content.models.find((m) => m.id === modelId);
      const base = model?.order ?? 0;
      const safeStep = step > 0 ? step : 1;
      setQuantities((prev) => {
        const current = modelId in prev ? (prev[modelId] ?? 0) : base;
        return { ...prev, [modelId]: Math.min(999, current + safeStep) };
      });
    },
    [content.models],
  );

  const getQuantity = useCallback(
    (modelId: string, fallback: number): number => {
      return modelId in quantities ? (quantities[modelId] ?? 0) : fallback;
    },
    [quantities],
  );

  const value = useMemo<SiteContentContextValue>(
    () => ({
      content,
      visibleModels,
      quantities,
      addToTruck,
      setQuantity,
      getQuantity,
    }),
    [content, visibleModels, quantities, addToTruck, setQuantity, getQuantity],
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error("useSiteContent must be used inside SiteContentProvider");
  }
  return ctx;
}
