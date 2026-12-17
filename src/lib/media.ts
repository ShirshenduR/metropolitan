// Media returned by the API (uploaded photos, videos, PDFs) is stored as a
// root-relative path such as "/uploads/photo.jpg". In the production bundle the API shares
// the website origin, so the path works as-is; in development (and when NEXT_PUBLIC_API_URL
// points elsewhere) the API base must be prepended.
import { API_BASE } from "@/lib/api";

/** Turns an API media path into a URL the browser can load. Empty input returns "". */
export function mediaUrl(value?: string | null): string {
  if (!value) return "";
  const src = value.trim();
  if (!src) return "";
  // Absolute URLs, protocol-relative URLs and inline data are already usable.
  if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.startsWith("//")) return src;
  // Legacy records sometimes store "~/Uploads/..." or "Uploads/...".
  const path = src.replace(/^~\//, "").replace(/^\/+/, "");
  return `${API_BASE}/${path}`;
}
