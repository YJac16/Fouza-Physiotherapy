/**
 * Cookieless, POPIA-safe first-party web analytics helpers.
 *
 * Strictly zero cookies, zero localStorage/sessionStorage IDs, zero IP storage,
 * zero user-agent storage, zero booking references, and zero patient links.
 * Covers ONLY public marketing pages and /book (never /admin or /portal).
 */

export const ALLOWED_WEB_EVENTS = [
  "page_view",
  "cta_book",
  "cta_whatsapp",
  "cta_phone",
  "cta_email",
  "cta_map",
  "book_step_1_service",
  "book_step_2_practitioner",
  "book_step_3_datetime",
  "book_step_4_details",
  "book_step_5_consent",
  "book_step_6_review",
  "book_completed",
] as const;

export type WebAnalyticsEvent = (typeof ALLOWED_WEB_EVENTS)[number];

const ALLOWED_EVENT_SET = new Set<string>(ALLOWED_WEB_EVENTS);

const BLOCKED_PATH_PREFIXES = [
  "/admin",
  "/portal",
  "/api",
  "/login",
  "/register",
  "/auth",
  "/forgot-password",
  "/reset-password",
  "/_next",
];

const SAFE_PATH_RE = /^\/[a-z0-9/_-]{0,119}$/;
const SAFE_DIMENSION_RE = /^(ref|utm|dev|cta|svc):[a-z0-9._-]{1,56}$/;

const BOT_UA_RE =
  /bot|crawler|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|curl|wget|python-requests|axios|node-fetch|playwright|puppeteer|selenium|vercel-screenshot|facebookexternalhit|whatsapp|twitterbot|linkedinbot|discordbot|telegrambot|applebot|bingpreview|bytespider|ahrefs|semrush|mj12bot|dotbot/i;

export function isAllowedWebEvent(value: unknown): value is WebAnalyticsEvent {
  return typeof value === "string" && ALLOWED_EVENT_SET.has(value);
}

/**
 * Normalize a public pathname and reject private/auth/admin/portal routes.
 * Always strips query strings and hash fragments (critical on /book/success).
 */
export function normalizePublicPath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let path = raw.trim();
  if (!path) return null;

  // If a full URL was passed accidentally, extract only pathname.
  if (path.startsWith("http://") || path.startsWith("https://")) {
    try {
      path = new URL(path).pathname;
    } catch {
      return null;
    }
  }

  // Strip query string and hash completely.
  const qIdx = path.indexOf("?");
  if (qIdx !== -1) path = path.slice(0, qIdx);
  const hIdx = path.indexOf("#");
  if (hIdx !== -1) path = path.slice(0, hIdx);

  if (!path.startsWith("/")) return null;

  // Collapse repeated slashes and remove trailing slash except root.
  path = path.replace(/\/{2,}/g, "/").toLowerCase();
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  if (path.length > 120) return null;
  if (path.includes("..")) return null;

  for (const prefix of BLOCKED_PATH_PREFIXES) {
    if (path === prefix || path.startsWith(`${prefix}/`)) {
      return null;
    }
  }

  if (!SAFE_PATH_RE.test(path)) return null;
  return path;
}

/**
 * Sanitize optional dimension key. Only typed prefixes (ref:, utm:, dev:, cta:, svc:)
 * are accepted; anything else collapses to "".
 */
export function sanitizeDimensionKey(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const cleaned = raw.trim().toLowerCase().slice(0, 64);
  if (!cleaned) return "";
  // Never accept emails, phone-like strings, or URLs with paths/queries.
  if (cleaned.includes("@") || cleaned.includes("?") || cleaned.includes("/")) {
    return "";
  }
  return SAFE_DIMENSION_RE.test(cleaned) ? cleaned : "";
}

/**
 * Extract only the bare external hostname from a referrer URL (e.g. "google.com").
 * Returns null for same-origin or malformed referrers.
 */
export function extractReferrerHost(
  referrer: unknown,
  ownHost?: string | null,
): string | null {
  if (typeof referrer !== "string" || !referrer.trim()) return null;
  try {
    const parsed = new URL(referrer.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (!host || host === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      return null;
    }
    const own = (ownHost ?? "").toLowerCase().replace(/^www\./, "");
    if (own && host === own) return null;
    if (!/^[a-z0-9.-]{3,56}$/.test(host)) return null;
    return host;
  } catch {
    return null;
  }
}

export function sanitizeUtmSource(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 40);
  return cleaned.length >= 2 ? cleaned : null;
}

export function sanitizeDeviceClass(raw: unknown): "mobile" | "tablet" | "desktop" | null {
  if (raw === "mobile" || raw === "tablet" || raw === "desktop") return raw;
  return null;
}

/** In-memory bot check; user-agent is NEVER persisted. */
export function isLikelyBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_UA_RE.test(userAgent);
}

/** Format a Date as YYYY-MM-DD in Africa/Johannesburg (SAST). */
export function getSastDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Johannesburg",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function bookingStepEvent(step: number): WebAnalyticsEvent | null {
  switch (step) {
    case 1:
      return "book_step_1_service";
    case 2:
      return "book_step_2_practitioner";
    case 3:
      return "book_step_3_datetime";
    case 4:
      return "book_step_4_details";
    case 5:
      return "book_step_5_consent";
    case 6:
      return "book_step_6_review";
    default:
      return null;
  }
}

export type CollectPayload = {
  event: WebAnalyticsEvent;
  path: string;
  dimension?: string;
  referrer?: string;
  utmSource?: string;
  device?: "mobile" | "tablet" | "desktop";
};

/**
 * Fire-and-forget cookieless beacon from public client pages only.
 */
export function sendFirstPartyEvent(payload: CollectPayload) {
  if (typeof window === "undefined") return;
  const normalizedPath = normalizePublicPath(payload.path);
  if (!normalizedPath) return;

  const body = JSON.stringify({
    ...payload,
    path: normalizedPath,
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics/collect", blob)) {
        return;
      }
    }
    void fetch("/api/analytics/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      credentials: "omit",
    }).catch(() => {});
  } catch {
    // Analytics must never interrupt UX.
  }
}
