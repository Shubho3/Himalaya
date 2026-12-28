"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type ReactNode,
} from "react";
import {
  enquiryStatusSchema,
  siteContentSchema,
  type EnquiryRecord,
  type EnquiryStatus,
  type LookColors,
  type SiteContent,
} from "@/content/schema";
import {
  CONTENT_EVENT,
  CONTENT_STORAGE_KEY,
  ENQUIRIES_EVENT,
  ENQUIRIES_STORAGE_KEY,
  clearStoredContent,
  deepClone,
  mergeOverBase,
  readStoredContent,
  readStoredEnquiries,
  writeStoredContent,
  writeStoredEnquiries,
} from "@/content/storage";
import { findContrastWarnings } from "@/lib/contrast";
import { resolveAssetSrc } from "@/lib/paths";
import {
  ADMIN_TABS,
  PALETTE_PRESETS,
  type AdminField,
  type AdminTabId,
  type ListFieldSpec,
} from "@/components/admin/adminConfig";
import {
  buildEnquiriesCsv,
  downloadTextFile,
  getAtPath,
  getOriginalPhoto,
  isShortSideBySideField,
  resizeImageToWebp,
  sanitizeTelHref,
  setAtPath,
} from "@/components/admin/adminHelpers";
import styles from "@/components/admin/AdminDesk.module.css";

const ENQUIRY_STATUSES: readonly EnquiryStatus[] = enquiryStatusSchema.options;
const DEFAULT_STATUS_NOTE =
  "Preview admin: changes are saved only in this browser, and there is no login yet.";
const MAX_UNDO = 40;

function subscribeContent(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === CONTENT_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CONTENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CONTENT_EVENT, callback);
  };
}

function subscribeEnquiries(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === ENQUIRIES_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(ENQUIRIES_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(ENQUIRIES_EVENT, callback);
  };
}

let cachedContentRaw: string | null | undefined;
let cachedContentObj: SiteContent | null = null;
let cachedEnquiriesRaw: string | null | undefined;
let cachedEnquiriesArr: EnquiryRecord[] = [];
const EMPTY_ENQUIRIES: EnquiryRecord[] = [];

function getContentSnapshot(base: SiteContent): SiteContent {
  if (typeof window === "undefined") return base;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CONTENT_STORAGE_KEY);
  } catch {
    return base;
  }
  if (raw === cachedContentRaw && cachedContentObj) return cachedContentObj;
  cachedContentRaw = raw;
  cachedContentObj = raw ? readStoredContent(base) : base;
  return cachedContentObj;
}

function getEnquiriesSnapshot(): EnquiryRecord[] {
  if (typeof window === "undefined") return EMPTY_ENQUIRIES;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(ENQUIRIES_STORAGE_KEY);
  } catch {
    return EMPTY_ENQUIRIES;
  }
  if (raw === cachedEnquiriesRaw) return cachedEnquiriesArr;
  cachedEnquiriesRaw = raw;
  cachedEnquiriesArr = readStoredEnquiries();
  return cachedEnquiriesArr;
}

function domIdForPath(path: string): string {
  return `e-${path.replace(/\W/g, "-")}`;
}

interface AdminDeskProps {
  initialContent: SiteContent;
}

export function AdminDesk({ initialContent }: AdminDeskProps) {
  const content = useSyncExternalStore(
    subscribeContent,
    () => getContentSnapshot(initialContent),
    () => initialContent,
  );
  const enquiries = useSyncExternalStore(
    subscribeEnquiries,
    getEnquiriesSnapshot,
    () => EMPTY_ENQUIRIES,
  );

  const [tab, setTab] = useState<AdminTabId>("models");
  const [undoCount, setUndoCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState(DEFAULT_STATUS_NOTE);
  const [armedAction, setArmedAction] = useState<string>("");
  const [pasteText, setPasteText] = useState("");
  const [openKeys, setOpenKeys] = useState<Set<string>>(() => new Set());

  const undoStackRef = useRef<string[]>([]);
  const lastEditKeyRef = useRef<string>("");
  const lastEditAtRef = useRef<number>(0);

  // Sync live color tokens to <html> so color tweaks preview immediately inside admin
  useEffect(() => {
    const root = document.documentElement;
    for (const [key, value] of Object.entries(content.look)) {
      if (/^#[0-9a-fA-F]{6}$/.test(value)) {
        root.style.setProperty(`--${key}`, value);
      }
    }
  }, [content.look]);

  const activeTabDef = useMemo(
    () => ADMIN_TABS.find((t) => t.id === tab) ?? ADMIN_TABS[0]!,
    [tab],
  );

  const contrastWarnings = useMemo(
    () => (tab === "look" ? findContrastWarnings(content.look) : []),
    [tab, content.look],
  );

  const pushUndo = useCallback(
    (editKey: string, snapshot: SiteContent) => {
      const now = Date.now();
      if (editKey !== lastEditKeyRef.current || now - lastEditAtRef.current > 1500) {
        const stack = undoStackRef.current;
        stack.push(JSON.stringify(snapshot));
        if (stack.length > MAX_UNDO) stack.shift();
        setUndoCount(stack.length);
      }
      lastEditKeyRef.current = editKey;
      lastEditAtRef.current = now;
    },
    [],
  );

  const commitContent = useCallback(
    (next: SiteContent, editKey?: string) => {
      if (editKey) {
        pushUndo(editKey, content);
      }
      setArmedAction("");
      const saved = writeStoredContent(next);
      setStatusMessage(
        saved
          ? "Saved in this browser."
          : "Not saved: this browser’s storage is full or blocked. Smaller photos help.",
      );
    },
    [content, pushUndo],
  );

  const updateField = useCallback(
    (path: string, value: unknown) => {
      const next = setAtPath(content, path, value);
      commitContent(next, path);
    },
    [content, commitContent],
  );

  const handleUndo = useCallback(() => {
    const stack = undoStackRef.current;
    const prevRaw = stack.pop();
    if (!prevRaw) return;
    setUndoCount(stack.length);
    lastEditKeyRef.current = "";
    try {
      const parsed = siteContentSchema.safeParse(
        mergeOverBase(initialContent, JSON.parse(prevRaw)),
      );
      if (parsed.success) {
        const saved = writeStoredContent(parsed.data);
        setStatusMessage(
          saved
            ? "Undid the last change. Saved in this browser."
            : "Undid the last change (browser storage unavailable).",
        );
      }
    } catch {
      setStatusMessage("Could not undo that change.");
    }
  }, [initialContent]);

  const handleTabChange = useCallback((nextTab: AdminTabId) => {
    setTab(nextTab);
    setArmedAction("");
  }, []);

  const handleApplyPalette = useCallback(
    (colors: LookColors) => {
      const next: SiteContent = { ...content, look: colors };
      commitContent(next, `pal-${Date.now()}`);
    },
    [content, commitContent],
  );

  const handlePhotoUpload = useCallback(
    async (path: string, file: File | undefined) => {
      if (!file) return;
      try {
        const dataUrl = await resizeImageToWebp(file);
        const next = setAtPath(content, path, dataUrl);
        commitContent(next, `photo-${Date.now()}`);
      } catch {
        setStatusMessage(
          "That file couldn’t be opened as a photo. Try a JPG, PNG or WebP.",
        );
      }
    },
    [content, commitContent],
  );

  const handleResetPhoto = useCallback(
    (path: string) => {
      const original = getOriginalPhoto(initialContent, content, path);
      const next = setAtPath(content, path, original);
      commitContent(next, `photo-reset-${Date.now()}`);
    },
    [initialContent, content, commitContent],
  );

  const handleListAdd = useCallback(
    (path: string, spec: ListFieldSpec) => {
      const currentList = getAtPath(content, path);
      if (!Array.isArray(currentList) || !spec.blank) return;
      const fresh = spec.blank(initialContent);
      const nextList = [...currentList, fresh];
      const next = setAtPath(content, path, nextList);
      const newKey = `${path}.${currentList.length}`;
      setOpenKeys((prev) => {
        const copy = new Set(prev);
        copy.add(newKey);
        return copy;
      });
      commitContent(next, `add-${path}-${Date.now()}`);
    },
    [content, initialContent, commitContent],
  );

  const handleListMove = useCallback(
    (path: string, index: number, delta: -1 | 1) => {
      const currentList = getAtPath(content, path);
      if (!Array.isArray(currentList)) return;
      const target = index + delta;
      if (target < 0 || target >= currentList.length) return;
      const nextList = [...currentList];
      const [moved] = nextList.splice(index, 1);
      if (moved === undefined) return;
      nextList.splice(target, 0, moved);
      const next = setAtPath(content, path, nextList);
      commitContent(next, `move-${path}-${Date.now()}`);
    },
    [content, commitContent],
  );

  const handleListDuplicate = useCallback(
    (path: string, index: number) => {
      const currentList = getAtPath(content, path);
      if (!Array.isArray(currentList)) return;
      const source = currentList[index];
      if (!source || typeof source !== "object") return;
      const clone = deepClone(source) as Record<string, unknown>;
      if ("id" in clone) {
        clone.id = `m${Date.now()}`;
      }
      if (typeof clone.name === "string") {
        clone.name = `${clone.name} copy`;
      }
      const nextList = [...currentList];
      nextList.splice(index + 1, 0, clone);
      const next = setAtPath(content, path, nextList);
      const newKey = `${path}.${index + 1}`;
      setOpenKeys((prev) => {
        const copy = new Set(prev);
        copy.add(newKey);
        return copy;
      });
      commitContent(next, `dup-${path}-${Date.now()}`);
    },
    [content, commitContent],
  );

  const handleListDelete = useCallback(
    (path: string, index: number) => {
      const armKey = `del:${path}:${index}`;
      if (armedAction !== armKey) {
        setArmedAction(armKey);
        return;
      }
      const currentList = getAtPath(content, path);
      if (!Array.isArray(currentList)) return;
      const nextList = currentList.filter((_, idx) => idx !== index);
      const next = setAtPath(content, path, nextList);
      commitContent(next, `del-${path}-${Date.now()}`);
    },
    [armedAction, content, commitContent],
  );

  const handleEnquiryField = useCallback(
    (index: number, key: "status" | "note", value: string) => {
      const next = enquiries.map((item, idx) => {
        if (idx !== index) return item;
        if (key === "status") {
          const parsed = enquiryStatusSchema.safeParse(value);
          return parsed.success ? { ...item, status: parsed.data } : item;
        }
        return { ...item, note: value };
      });
      const saved = writeStoredEnquiries(next);
      setStatusMessage(saved ? "Saved in this browser." : "Could not save enquiry update.");
    },
    [enquiries],
  );

  const handleEnquiryDelete = useCallback(
    (index: number) => {
      const armKey = `leaddel:${index}`;
      if (armedAction !== armKey) {
        setArmedAction(armKey);
        return;
      }
      const next = enquiries.filter((_, idx) => idx !== index);
      const saved = writeStoredEnquiries(next);
      setArmedAction("");
      setStatusMessage(saved ? "Enquiry deleted." : "Could not delete enquiry.");
    },
    [armedAction, enquiries],
  );

  const handleRestoreJson = useCallback(
    (raw: string) => {
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(raw);
      } catch {
        setStatusMessage("That isn’t a backup from this admin. Nothing changed.");
        return;
      }
      if (
        !parsedJson ||
        typeof parsedJson !== "object" ||
        !Array.isArray((parsedJson as Record<string, unknown>).models) ||
        !(parsedJson as Record<string, unknown>).hero ||
        !Array.isArray((parsedJson as Record<string, unknown>).layout)
      ) {
        setStatusMessage("That isn’t a backup from this admin. Nothing changed.");
        return;
      }
      const merged = mergeOverBase(initialContent, parsedJson);
      const validated = siteContentSchema.safeParse(merged);
      if (!validated.success) {
        setStatusMessage(
          "Some fields in that backup had invalid values. Nothing changed.",
        );
        return;
      }
      commitContent(validated.data, `restore-${Date.now()}`);
      setPasteText("");
    },
    [initialContent, commitContent],
  );

  const handleBackupFile = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      handleRestoreJson(text);
      e.target.value = "";
    },
    [handleRestoreJson],
  );

  const handleResetAll = useCallback(() => {
    const armKey = "reset";
    if (armedAction !== armKey) {
      setArmedAction(armKey);
      return;
    }
    pushUndo(`reset-${Date.now()}`, content);
    clearStoredContent();
    setArmedAction("");
    setStatusMessage("All original content has been restored.");
  }, [armedAction, content, pushUndo]);

  const handleToggleDetails = useCallback((key: string, isOpen: boolean) => {
    setOpenKeys((prev) => {
      if (prev.has(key) === isOpen) return prev;
      const copy = new Set(prev);
      if (isOpen) copy.add(key);
      else copy.delete(key);
      return copy;
    });
  }, []);

  function renderField(field: AdminField, basePath: string): ReactNode {
      const path = basePath ? `${basePath}.${field.path}` : field.path;
      const id = domIdForPath(path);
      const value = getAtPath(content, path);

      if (field.kind === "list" && field.list) {
        const spec = field.list;
        const items = Array.isArray(value) ? value : [];
        return (
          <div key={path} className={styles.field}>
            <span className={styles.listHeading}>{field.label}</span>
            {items.map((rawItem, idx) => {
              const item =
                rawItem && typeof rawItem === "object"
                  ? (rawItem as Record<string, unknown>)
                  : {};
              const itemPath = `${path}.${idx}`;
              const title = spec.title(item) || "Untitled";
              const hiddenSuffix = item.show === false ? " (hidden)" : "";
              const delArmed = armedAction === `del:${path}:${idx}`;
              return (
                <details
                  key={typeof item.id === "string" ? item.id : itemPath}
                  className={styles.item}
                  open={openKeys.has(itemPath)}
                  onToggle={(e) => handleToggleDetails(itemPath, e.currentTarget.open)}
                >
                  <summary className={styles.itemSummary}>
                    {title}
                    {hiddenSuffix}
                  </summary>
                  <div className={styles.itemBody}>
                    {renderFieldGroup(spec.fields, itemPath)}
                    {(!spec.still || !spec.fixed) && (
                      <div className={styles.acts}>
                        {!spec.still && (
                          <>
                            <button
                              type="button"
                              className={styles.btn}
                              disabled={idx === 0}
                              onClick={() => handleListMove(path, idx, -1)}
                            >
                              Move up
                            </button>
                            <button
                              type="button"
                              className={styles.btn}
                              disabled={idx === items.length - 1}
                              onClick={() => handleListMove(path, idx, 1)}
                            >
                              Move down
                            </button>
                          </>
                        )}
                        {!spec.fixed && (
                          <>
                            <button
                              type="button"
                              className={styles.btn}
                              onClick={() => handleListDuplicate(path, idx)}
                            >
                              Duplicate
                            </button>
                            <button
                              type="button"
                              className={`${styles.btn} ${delArmed ? styles.btnArmed : ""}`}
                              onClick={() => handleListDelete(path, idx)}
                            >
                              {delArmed ? "Tap again to delete" : "Delete"}
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </details>
              );
            })}
            {!spec.fixed && (
              <button
                type="button"
                className={styles.btn}
                onClick={() => handleListAdd(path, spec)}
              >
                Add a {spec.one ?? "item"}
              </button>
            )}
          </div>
        );
      }

      if (field.kind === "bool") {
        return (
          <div key={path} className={styles.field}>
            <label htmlFor={id} className={styles.checkLabel}>
              <input
                id={id}
                type="checkbox"
                className={styles.checkbox}
                checked={Boolean(value)}
                onChange={(e) => updateField(path, e.target.checked)}
              />
              {field.label}
            </label>
            {field.hint && <small className={styles.hint}>{field.hint}</small>}
          </div>
        );
      }

      if (field.kind === "photo") {
        const strVal = typeof value === "string" ? value : "";
        const src = resolveAssetSrc(strVal);
        const origVal = getOriginalPhoto(initialContent, content, path);
        return (
          <div key={path} className={styles.field}>
            <span className={styles.fieldLabel}>{field.label}</span>
            <div className={styles.pic}>
              {src && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt="" className={styles.picImg} />
              )}
              <div className={styles.picControls}>
                <label htmlFor={id} className={styles.fieldLabel}>
                  Choose a photo
                </label>
                <input
                  id={id}
                  type="file"
                  accept="image/*"
                  className={styles.fileInput}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    void handlePhotoUpload(path, file);
                    e.target.value = "";
                  }}
                />
                {field.hint && <small className={styles.hint}>{field.hint}</small>}
              </div>
              {strVal !== origVal && (
                <button
                  type="button"
                  className={styles.btn}
                  onClick={() => handleResetPhoto(path)}
                >
                  Use the original
                </button>
              )}
            </div>
          </div>
        );
      }

      if (field.kind === "area" || field.kind === "lines") {
        const textValue =
          field.kind === "lines"
            ? Array.isArray(value)
              ? value.map(String).join("\n")
              : ""
            : typeof value === "string"
              ? value
              : "";
        return (
          <div key={path} className={styles.field}>
            <label htmlFor={id} className={styles.fieldLabel}>
              {field.label}
            </label>
            <textarea
              id={id}
              className={styles.textarea}
              value={textValue}
              onChange={(e) =>
                updateField(
                  path,
                  field.kind === "lines"
                    ? e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean)
                    : e.target.value,
                )
              }
            />
            {field.hint && <small className={styles.hint}>{field.hint}</small>}
          </div>
        );
      }

      if (field.kind === "color") {
        const colorValue =
          typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value)
            ? value
            : "#000000";
        return (
          <div key={path} className={styles.field}>
            <label htmlFor={id} className={styles.fieldLabel}>
              {field.label}
            </label>
            <div className={styles.colorRow}>
              <input
                id={id}
                type="color"
                className={styles.colorInput}
                value={colorValue}
                onChange={(e) => updateField(path, e.target.value)}
              />
              <span className={styles.colorHex}>{colorValue}</span>
            </div>
            {field.hint && <small className={styles.hint}>{field.hint}</small>}
          </div>
        );
      }

      if (field.kind === "range") {
        const numVal = typeof value === "number" && Number.isFinite(value) ? value : 0;
        return (
          <div key={path} className={styles.field}>
            <label htmlFor={id} className={styles.fieldLabel}>
              {field.label}
            </label>
            <div className={styles.rangeRow}>
              <input
                id={id}
                type="range"
                min={0}
                max={100}
                className={styles.rangeInput}
                value={numVal}
                onChange={(e) => updateField(path, Number(e.target.value) || 0)}
              />
              <span className={styles.rangeVal}>{numVal}</span>
            </div>
            {field.hint && <small className={styles.hint}>{field.hint}</small>}
          </div>
        );
      }

      if (field.kind === "pick") {
        const opts = field.options ?? [];
        const currentVal = value === undefined || value === null ? "" : String(value);
        return (
          <div key={path} className={styles.field}>
            <label htmlFor={id} className={styles.fieldLabel}>
              {field.label}
            </label>
            <select
              id={id}
              className={styles.select}
              value={currentVal}
              onChange={(e) => {
                const raw = e.target.value;
                const matched = opts.find((o) => String(o.value) === raw);
                updateField(
                  path,
                  matched && typeof matched.value === "number" ? Number(raw) : raw,
                );
              }}
            >
              {opts.map((opt) => (
                <option key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
            </select>
            {field.hint && <small className={styles.hint}>{field.hint}</small>}
          </div>
        );
      }

      if (field.kind === "num") {
        const numVal =
          typeof value === "number" && Number.isFinite(value) ? String(value) : "";
        return (
          <div key={path} className={styles.field}>
            <label htmlFor={id} className={styles.fieldLabel}>
              {field.label}
            </label>
            <input
              id={id}
              type="number"
              min={0}
              step="any"
              className={styles.input}
              value={numVal}
              onChange={(e) => {
                const raw = e.target.value;
                const parsed = raw === "" ? 0 : Number(raw);
                updateField(path, Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
              }}
            />
            {field.hint && <small className={styles.hint}>{field.hint}</small>}
          </div>
        );
      }

      const strValue = typeof value === "string" ? value : "";
      return (
        <div key={path} className={styles.field}>
          <label htmlFor={id} className={styles.fieldLabel}>
            {field.label}
          </label>
          <input
            id={id}
            type="text"
            className={styles.input}
            value={strValue}
            onChange={(e) => updateField(path, e.target.value)}
          />
          {field.hint && <small className={styles.hint}>{field.hint}</small>}
        </div>
      );
  }

  function renderFieldGroup(fields: AdminField[], basePath: string): ReactNode[] {
    const out: ReactNode[] = [];
    let rowBuffer: AdminField[] = [];

    const flush = (keyIndex: number) => {
      if (rowBuffer.length === 0) return;
      const chunk = rowBuffer;
      out.push(
        <div key={`row-${basePath}-${keyIndex}`} className={styles.two}>
          {chunk.map((f) => renderField(f, basePath))}
        </div>,
      );
      rowBuffer = [];
    };

    fields.forEach((f, idx) => {
      if (isShortSideBySideField(f)) {
        rowBuffer.push(f);
      } else {
        flush(idx);
        out.push(renderField(f, basePath));
      }
    });
    flush(fields.length);
    return out;
  }

  const seeHref = activeTabDef.section ? `/#${activeTabDef.section}` : "/";

  return (
    <div className={styles.desk}>
      <aside className={styles.sidebar}>
        <h1 className={styles.sidebarTitle}>Himalaya admin</h1>
        <nav className={styles.tabs} aria-label="Admin sections">
          {ADMIN_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={styles.tabBtn}
              aria-current={t.id === tab ? "true" : undefined}
              onClick={() => handleTabChange(t.id)}
            >
              {t.label}
              {t.id === "leads" && enquiries.length > 0
                ? ` (${enquiries.length})`
                : ""}
            </button>
          ))}
        </nav>
        <select
          className={styles.mobileSelect}
          aria-label="Admin section"
          value={tab}
          onChange={(e) => handleTabChange(e.target.value as AdminTabId)}
        >
          {ADMIN_TABS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
              {t.id === "leads" && enquiries.length > 0
                ? ` (${enquiries.length})`
                : ""}
            </option>
          ))}
        </select>
        <div className={styles.sidebarFoot}>
          <Link href="/" className={styles.sidebarBackLink}>
            Back to public site
          </Link>
        </div>
      </aside>

      <main className={styles.pane}>
        <div className={styles.bar}>
          <h2 className={styles.barHeading}>{activeTabDef.label}</h2>
          <button
            type="button"
            className={styles.btn}
            disabled={undoCount === 0}
            onClick={handleUndo}
          >
            Undo
          </button>
          <Link href={seeHref} className={`${styles.btn} ${styles.btnMain}`}>
            See it on the site
          </Link>
          <p className={styles.saved} role="status">
            {statusMessage}
          </p>
        </div>

        {tab === "look" && (
          <>
            <div className={`${styles.acts} ${styles.actsSpaced}`}>
              {PALETTE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={styles.btn}
                  onClick={() => handleApplyPalette(preset.colors(initialContent.look))}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {contrastWarnings.length > 0 && (
              <div className={styles.warn} role="alert">
                Hard to read: {contrastWarnings.join(", ")}. Make the background
                and text further apart.
              </div>
            )}
          </>
        )}

        {tab === "leads" && (
          <>
            {enquiries.length === 0 ? (
              <p className={styles.prose}>
                No enquiries yet. Send one from the order form on the site and it
                appears here.
              </p>
            ) : (
              <>
                <div className={`${styles.acts} ${styles.actsSpaced}`}>
                  <button
                    type="button"
                    className={styles.btn}
                    onClick={() => {
                      downloadTextFile(
                        "himalaya-enquiries.csv",
                        buildEnquiriesCsv(enquiries),
                        "text/csv;charset=utf-8",
                      );
                      setStatusMessage("Downloaded enquiries CSV for Excel.");
                    }}
                  >
                    Download for Excel
                  </button>
                </div>
                {enquiries.map((lead, idx) => {
                  const delArmed = armedAction === `leaddel:${idx}`;
                  return (
                    <article key={lead.id} className={styles.lead}>
                      <h3 className={styles.leadHeading}>
                        {lead.name}, {lead.city}
                      </h3>
                      <p className={styles.leadMeta}>{lead.order}</p>
                      <p className={styles.leadMeta}>
                        <a href={sanitizeTelHref(lead.phone)}>{lead.phone}</a>.{" "}
                        {lead.buyer}. {lead.at}
                      </p>
                      <div className={styles.two}>
                        <div className={styles.field}>
                          <label htmlFor={`ls-${lead.id}`} className={styles.fieldLabel}>
                            Status
                          </label>
                          <select
                            id={`ls-${lead.id}`}
                            className={styles.select}
                            value={lead.status}
                            onChange={(e) =>
                              handleEnquiryField(idx, "status", e.target.value)
                            }
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className={styles.field}>
                          <label htmlFor={`ln-${lead.id}`} className={styles.fieldLabel}>
                            Note
                          </label>
                          <input
                            id={`ln-${lead.id}`}
                            type="text"
                            className={styles.input}
                            value={lead.note}
                            onChange={(e) =>
                              handleEnquiryField(idx, "note", e.target.value)
                            }
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        className={`${styles.btn} ${delArmed ? styles.btnArmed : ""}`}
                        onClick={() => handleEnquiryDelete(idx)}
                      >
                        {delArmed ? "Tap again to delete" : "Delete"}
                      </button>
                    </article>
                  );
                })}
              </>
            )}
          </>
        )}

        {tab === "backup" && (
          <>
            <p className={styles.prose}>
              A backup holds every text, number, colour and uploaded photo. The
              live site can start from it.
            </p>
            <div className={`${styles.acts} ${styles.actsBackup}`}>
              <button
                type="button"
                className={styles.btn}
                onClick={() => {
                  downloadTextFile(
                    "himalaya-backup.json",
                    JSON.stringify(content, null, 2),
                    "application/json;charset=utf-8",
                  );
                  setStatusMessage("Downloaded JSON backup.");
                }}
              >
                Download backup
              </button>
            </div>
            <div className={styles.field}>
              <label htmlFor="imp-file" className={styles.fieldLabel}>
                Restore a backup file
              </label>
              <input
                id="imp-file"
                type="file"
                accept=".json,application/json,text/plain"
                className={styles.fileInput}
                onChange={(e) => {
                  void handleBackupFile(e);
                }}
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="imp-paste" className={styles.fieldLabel}>
                Or paste a backup here
              </label>
              <textarea
                id="imp-paste"
                className={styles.textarea}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
              />
            </div>
            <div className={styles.acts}>
              <button
                type="button"
                className={styles.btn}
                onClick={() => handleRestoreJson(pasteText)}
              >
                Restore the pasted backup
              </button>
              <button
                type="button"
                className={`${styles.btn} ${armedAction === "reset" ? styles.btnArmed : ""}`}
                onClick={handleResetAll}
              >
                {armedAction === "reset"
                  ? "Tap again to replace everything"
                  : "Put all original content back"}
              </button>
            </div>
          </>
        )}

        {activeTabDef.fields && renderFieldGroup(activeTabDef.fields, "")}
      </main>
    </div>
  );
}
