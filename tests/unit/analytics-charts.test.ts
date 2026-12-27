import { describe, expect, it } from "vitest";

import {
  buildBookingFunnel,
  buildDailyVisitsAndBookings,
  buildMixBreakdowns,
  buildWeeklyOutcomes,
  parseAnalyticsRange,
} from "@/features/analytics/lib/charts";

describe("analytics dashboard chart builders", () => {
  it("parses allowed ranges 7d, 30d, 90d with 30d default", () => {
    expect(parseAnalyticsRange("7")).toBe(7);
    expect(parseAnalyticsRange("90d")).toBe(90);
    expect(parseAnalyticsRange("30")).toBe(30);
    expect(parseAnalyticsRange("999")).toBe(30);
    expect(parseAnalyticsRange(undefined)).toBe(30);
  });

  it("builds complete daily SAST series filling zero days", () => {
    const series = buildDailyVisitsAndBookings(
      "2026-12-25",
      "2026-12-27",
      [
        { day: "2026-12-25", event_name: "page_view", path: "/", dimension_key: "", count: 12 },
        { day: "2026-12-25", event_name: "page_view", path: "/", dimension_key: "ref:google.com", count: 5 },
        { day: "2026-12-27", event_name: "page_view", path: "/pricing", dimension_key: "", count: 8 },
      ],
      [
        { starts_at: "2026-12-25T09:00:00+02:00", status: "completed", service_name: "Initial" },
        { starts_at: "2026-12-25T11:00:00+02:00", status: "cancelled", service_name: "Initial" },
      ],
    );

    expect(series).toHaveLength(3);
    expect(series[0]).toMatchObject({ date: "2026-12-25", visits: 12, bookings: 1 });
    expect(series[1]).toMatchObject({ date: "2026-12-26", visits: 0, bookings: 0 });
    expect(series[2]).toMatchObject({ date: "2026-12-27", visits: 8, bookings: 0 });
  });

  it("computes 6-step booking funnel drop-off and highlights steepest drop", () => {
    const funnel = buildBookingFunnel([
      { day: "2026-12-27", event_name: "cta_book", path: "/", dimension_key: "cta:hero", count: 100 },
      { day: "2026-12-27", event_name: "book_step_1_service", path: "/book", dimension_key: "", count: 80 },
      { day: "2026-12-27", event_name: "book_step_2_practitioner", path: "/book", dimension_key: "", count: 70 },
      { day: "2026-12-27", event_name: "book_step_3_datetime", path: "/book", dimension_key: "", count: 60 },
      { day: "2026-12-27", event_name: "book_step_4_details", path: "/book", dimension_key: "", count: 20 },
      { day: "2026-12-27", event_name: "book_step_5_consent", path: "/book", dimension_key: "", count: 18 },
      { day: "2026-12-27", event_name: "book_step_6_review", path: "/book", dimension_key: "", count: 16 },
      { day: "2026-12-27", event_name: "book_completed", path: "/book/success", dimension_key: "", count: 15 },
    ]);

    expect(funnel).toHaveLength(8);
    expect(funnel[0]?.count).toBe(100);
    expect(funnel[4]?.key).toBe("book_step_4_details");
    expect(funnel[4]?.dropOffPct).toBe(67);
    expect(funnel[4]?.isSteepestDrop).toBe(true);
    expect(funnel[7]).toMatchObject({ key: "book_completed", count: 15, pctOfStart: 15 });
  });

  it("buckets weekly outcomes and builds mix breakdowns", () => {
    const outcomes = buildWeeklyOutcomes("2026-12-21", "2026-12-27", [
      { starts_at: "2026-12-22T09:00:00+02:00", status: "completed", service_name: "Initial" },
      { starts_at: "2026-12-23T09:00:00+02:00", status: "cancelled", service_name: "Initial" },
      { starts_at: "2026-12-24T09:00:00+02:00", status: "no_show", service_name: "Follow-up" },
    ]);
    expect(outcomes).toHaveLength(1);
    expect(outcomes[0]).toMatchObject({ completed: 1, cancelled: 1, noShow: 1, total: 3 });

    const mix = buildMixBreakdowns(
      [
        { day: "2026-12-27", event_name: "cta_whatsapp", path: "/", dimension_key: "cta:hero", count: 9 },
        { day: "2026-12-27", event_name: "page_view", path: "/pricing", dimension_key: "", count: 20 },
        { day: "2026-12-27", event_name: "page_view", path: "/", dimension_key: "utm:instagram", count: 7 },
      ],
      [
        { starts_at: "2026-12-22T09:00:00+02:00", status: "completed", service_name: "Initial Consultation" },
      ],
    );
    expect(mix.ctas[0]).toMatchObject({ key: "cta_whatsapp", count: 9 });
    expect(mix.pages[0]).toMatchObject({ key: "/pricing", count: 20 });
    expect(mix.sources[0]).toMatchObject({ label: "UTM: instagram", count: 7 });
    expect(mix.services[0]).toMatchObject({ label: "Initial Consultation", count: 1 });
  });
});
