"use server";

import { requireStaff } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { lastNSastDaysRange } from "@/features/analytics/lib/finance";
import {
  type AnalyticsRangeDays,
  type AppointmentChartRow,
  type DailyTrendPoint,
  type FunnelStep,
  type MixBreakdowns,
  type WebAnalyticsRow,
  type WeeklyOutcomeBucket,
  buildBookingFunnel,
  buildDailyVisitsAndBookings,
  buildMixBreakdowns,
  buildWeeklyOutcomes,
} from "@/features/analytics/lib/charts";

type RawAnalyticsResult = {
  rows: WebAnalyticsRow[];
  ready: boolean;
};

async function fetchWebAnalyticsRows(
  supabase: Awaited<ReturnType<typeof createClient>>,
  fromDate: string,
  toDate: string,
): Promise<RawAnalyticsResult> {
  try {
    // Query via untyped bridge so typecheck works cleanly before migration is applied to live DB.
    const client = supabase as unknown as {
      from: (table: string) => {
        select: (cols: string) => {
          gte: (col: string, val: string) => {
            lte: (col: string, val: string) => Promise<{
              data: WebAnalyticsRow[] | null;
              error: { code?: string; message?: string } | null;
            }>;
          };
        };
      };
    };

    const { data, error } = await client
      .from("web_analytics_daily")
      .select("day, event_name, path, dimension_key, count")
      .gte("day", fromDate)
      .lte("day", toDate);

    if (error) {
      return { rows: [], ready: false };
    }
    return { rows: data ?? [], ready: true };
  } catch {
    return { rows: [], ready: false };
  }
}

function unwrapServiceName(services: unknown): string | null {
  if (!services) return null;
  if (Array.isArray(services)) {
    const first = services[0] as { name?: string | null } | undefined;
    return first?.name ?? null;
  }
  return (services as { name?: string | null }).name ?? null;
}

export type AnalyticsDashboardChartsData = {
  days: AnalyticsRangeDays;
  fromDate: string;
  toDate: string;
  webAnalyticsReady: boolean;
  totalVisits: number;
  dailyTrend: DailyTrendPoint[];
  funnel: FunnelStep[];
  weeklyOutcomes: WeeklyOutcomeBucket[];
  mix: MixBreakdowns;
};

export async function getAnalyticsDashboardCharts(
  days: AnalyticsRangeDays = 30,
): Promise<AnalyticsDashboardChartsData> {
  await requireStaff();
  const supabase = await createClient();
  const range = lastNSastDaysRange(days);

  const [webRes, apptsRes] = await Promise.all([
    fetchWebAnalyticsRows(supabase, range.fromDate, range.toDate),
    supabase
      .from("appointments")
      .select("starts_at, status, services(name)")
      .gte("starts_at", range.fromIso)
      .lt("starts_at", range.toExclusiveIso),
  ]);

  const appointments: AppointmentChartRow[] = (apptsRes.data ?? []).map((row) => ({
    starts_at: row.starts_at,
    status: row.status,
    service_name: unwrapServiceName(row.services),
  }));

  const dailyTrend = buildDailyVisitsAndBookings(
    range.fromDate,
    range.toDate,
    webRes.rows,
    appointments,
  );
  const totalVisits = dailyTrend.reduce((sum, pt) => sum + pt.visits, 0);

  return {
    days,
    fromDate: range.fromDate,
    toDate: range.toDate,
    webAnalyticsReady: webRes.ready,
    totalVisits,
    dailyTrend,
    funnel: buildBookingFunnel(webRes.rows),
    weeklyOutcomes: buildWeeklyOutcomes(range.fromDate, range.toDate, appointments),
    mix: buildMixBreakdowns(webRes.rows, appointments),
  };
}

export type DashboardSevenDayStripData = {
  webAnalyticsReady: boolean;
  totalVisits: number;
  totalBookings: number;
  points: DailyTrendPoint[];
};

export async function getDashboardSevenDayStrip(): Promise<DashboardSevenDayStripData> {
  await requireStaff();
  const supabase = await createClient();
  const range = lastNSastDaysRange(7);

  const [webRes, apptsRes] = await Promise.all([
    fetchWebAnalyticsRows(supabase, range.fromDate, range.toDate),
    supabase
      .from("appointments")
      .select("starts_at, status")
      .gte("starts_at", range.fromIso)
      .lt("starts_at", range.toExclusiveIso),
  ]);

  const appointments: AppointmentChartRow[] = (apptsRes.data ?? []).map((row) => ({
    starts_at: row.starts_at,
    status: row.status,
    service_name: null,
  }));

  const points = buildDailyVisitsAndBookings(
    range.fromDate,
    range.toDate,
    webRes.rows,
    appointments,
  );

  return {
    webAnalyticsReady: webRes.ready,
    totalVisits: points.reduce((s, p) => s + p.visits, 0),
    totalBookings: points.reduce((s, p) => s + p.bookings, 0),
    points,
  };
}
