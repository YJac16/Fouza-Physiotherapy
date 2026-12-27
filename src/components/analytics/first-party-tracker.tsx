"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import {
  normalizePublicPath,
  sendFirstPartyEvent,
} from "@/lib/analytics/first-party";

function detectDeviceClass(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function readUtmSource(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = params.get("utm_source");
    return utm ? utm.slice(0, 40) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Cookieless first-party page view tracker mounted ONLY in the public marketing layout.
 * Never sets cookies, never writes to localStorage, and never runs on /admin or /portal.
 */
export function FirstPartyTracker() {
  const pathname = usePathname();
  const lastSentPath = useRef<string | null>(null);

  useEffect(() => {
    const normalized = normalizePublicPath(pathname);
    if (!normalized) return;
    if (lastSentPath.current === normalized) return;
    lastSentPath.current = normalized;

    sendFirstPartyEvent({
      event: "page_view",
      path: normalized,
      referrer: typeof document !== "undefined" ? document.referrer || undefined : undefined,
      utmSource: readUtmSource(),
      device: detectDeviceClass(),
    });
  }, [pathname]);

  return null;
}
