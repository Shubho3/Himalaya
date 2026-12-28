export const BASE_PATH = (() => {
  const raw = process.env.NEXT_PUBLIC_BASE_PATH?.trim() ?? "";
  if (!raw || raw === "/") return "";
  return `/${raw.replace(/^\/+|\/+$/g, "")}`;
})();

/**
 * Resolves a static asset path (like `/images/site/photo-1.webp`) against an optional
 * GitHub Pages basePath (`NEXT_PUBLIC_BASE_PATH`). Safe data URLs and external URLs
 * pass through untouched.
 */
export function resolveAssetSrc(value: string | undefined | null): string {
  const v = (value ?? "").trim();
  if (!v) return "";
  if (/^data:image\/(webp|png|jpeg|gif|svg\+xml);base64,[\w+/=]+$/.test(v)) {
    return v;
  }
  if (/^\/images\/[\w./-]+$/.test(v)) {
    return `${BASE_PATH}${v}`;
  }
  return "";
}

/**
 * Escapes/sanitizes a photo value for storage (keeps relative `/images/...` paths
 * or validated base64 image data URLs).
 */
export function isValidPhotoSrc(value: string | undefined | null): boolean {
  return resolveAssetSrc(value) !== "";
}
