import { describe, expect, it } from "vitest";

import {
  bookingStepEvent,
  extractReferrerHost,
  isAllowedWebEvent,
  isLikelyBot,
  normalizePublicPath,
  sanitizeDimensionKey,
  sanitizeUtmSource,
} from "@/lib/analytics/first-party";

describe("cookieless first-party web analytics sanitizer", () => {
  it("allows only allowlisted public event names", () => {
    expect(isAllowedWebEvent("page_view")).toBe(true);
    expect(isAllowedWebEvent("cta_whatsapp")).toBe(true);
    expect(isAllowedWebEvent("book_step_4_details")).toBe(true);
    expect(isAllowedWebEvent("book_completed")).toBe(true);
    expect(isAllowedWebEvent("patient_login")).toBe(false);
    expect(isAllowedWebEvent("custom_pii")).toBe(false);
  });

  it("normalizes public paths and strips query strings / hashes", () => {
    expect(normalizePublicPath("/")).toBe("/");
    expect(normalizePublicPath("/Book/Success?token=secret123&id=abc#top")).toBe("/book/success");
    expect(normalizePublicPath("/services/dry-needling/")).toBe("/services/dry-needling");
    expect(normalizePublicPath("https://fouza.co.za/pricing?ref=ig")).toBe("/pricing");
  });

  it("blocks /admin, /portal, /api, auth routes, and traversal paths", () => {
    expect(normalizePublicPath("/admin")).toBeNull();
    expect(normalizePublicPath("/admin/patients/123")).toBeNull();
    expect(normalizePublicPath("/portal")).toBeNull();
    expect(normalizePublicPath("/portal/invoices")).toBeNull();
    expect(normalizePublicPath("/api/analytics/collect")).toBeNull();
    expect(normalizePublicPath("/login")).toBeNull();
    expect(normalizePublicPath("/../etc/passwd")).toBeNull();
  });

  it("sanitizes dimension keys and rejects PII or untyped strings", () => {
    expect(sanitizeDimensionKey("ref:google.com")).toBe("ref:google.com");
    expect(sanitizeDimensionKey("utm:instagram")).toBe("utm:instagram");
    expect(sanitizeDimensionKey("cta:hero")).toBe("cta:hero");
    expect(sanitizeDimensionKey("patient@example.com")).toBe("");
    expect(sanitizeDimensionKey("ref:evil.com/path?x=1")).toBe("");
    expect(sanitizeDimensionKey("raw-booking-ref-123")).toBe("");
  });

  it("extracts bare external referrer host and ignores own host", () => {
    expect(extractReferrerHost("https://www.google.co.za/search?q=physio", "fouza.co.za")).toBe(
      "google.co.za",
    );
    expect(extractReferrerHost("https://fouza.co.za/pricing", "fouza.co.za")).toBeNull();
    expect(extractReferrerHost("http://localhost:3000/", "fouza.co.za")).toBeNull();
  });

  it("sanitizes UTM sources and filters known bots in memory", () => {
    expect(sanitizeUtmSource("Instagram_Bio!")).toBe("instagram_bio");
    expect(sanitizeUtmSource("x")).toBeNull();
    expect(isLikelyBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isLikelyBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe(false);
  });

  it("maps 6 booking wizard steps accurately", () => {
    expect(bookingStepEvent(1)).toBe("book_step_1_service");
    expect(bookingStepEvent(6)).toBe("book_step_6_review");
    expect(bookingStepEvent(7)).toBeNull();
  });
});
