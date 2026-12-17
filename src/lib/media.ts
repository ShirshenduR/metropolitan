// Media returned by the API (uploaded photos, videos, PDFs) is stored as a
// root-relative path such as "/uploads/photo.jpg". The browser would resolve that
// against the Next.js origin and get a 404, so every media path must be pointed at
// the API origin instead.
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5080").replace(/\/+$/, "");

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
