// Base URL for API calls and uploaded media.
//
// The production bundle serves the exported website and the API from the same origin, so the
// base is empty and requests go to "/api/..." and "/uploads/..." on the page's own origin.
// During `next dev` the API runs on its own port, so development falls back to the local API.
// Setting NEXT_PUBLIC_API_URL overrides both (for example when the API is hosted separately).
const fallback = process.env.NODE_ENV === "development" ? "http://localhost:5080" : "";

export const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? fallback).replace(/\/+$/, "");