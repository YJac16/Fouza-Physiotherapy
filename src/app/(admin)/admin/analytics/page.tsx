import { getAnalyticsSummary } from "@/features/analytics";
import { getAnalyticsDashboardCharts } from "@/features/analytics/api/charts";
import { parseAnalyticsRange } from "@/features/analytics/lib/charts";
import { DashboardStatCard } from "@/components/admin";
import { BookingFunnelChart } from "@/components/analytics/charts/booking-funnel-chart";
import { MixBreakdownCard } from "@/components/analytics/charts/mix-breakdown-card";
import { AnalyticsRangePicker } from "@/components/analytics/charts/range-picker";
import { VisitsBookingsChart } from "@/components/analytics/charts/visits-bookings-chart";
import { WeeklyOutcomesChart } from "@/components/analytics/charts/weekly-outcomes-chart";
import { requireStaff } from "@/lib/auth/guards";

function rand(cents: number) {
  return `R ${(cents / 100).toFixed(0)}`;
}

interface AnalyticsAdminPageProps {
  searchParams: Promise<{ range?: string }>;
}

export default async function AnalyticsAdminPage({ searchParams }: AnalyticsAdminPageProps) {
  await requireStaff();
  const params = await searchParams;
  const days = parseAnalyticsRange(params.range);

  let summary = {
    days: days as number,
    fromDate: "",
    toDate: "",
    appointments: 0,
    completed: 0,
    cancelled: 0,
    noShows: 0,
    cashCollectedCents: 0,
    invoicedCents: 0,
    outstandingCents: 0,
    newPatients: 0,
  };

  let charts = {
    days,
    fromDate: "",
    toDate: "",
    webAnalyticsReady: false,
    totalVisits: 0,
    dailyTrend: [] as Awaited<ReturnType<typeof getAnalyticsDashboardCharts>>["dailyTrend"],
    funnel: [] as Awaited<ReturnType<typeof getAnalyticsDashboardCharts>>["funnel"],
    weeklyOutcomes: [] as Awaited<ReturnType<typeof getAnalyticsDashboardCharts>>["weeklyOutcomes"],
    mix: { ctas: [], pages: [], sources: [], services: [] } as Awaited<
      ReturnType<typeof getAnalyticsDashboardCharts>
    >["mix"],
  };

  try {
    [summary, charts] = await Promise.all([
      getAnalyticsSummary(days),
      getAnalyticsDashboardCharts(days),
    ]);
  } catch {
    // Supabase may be unconfigured locally
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Last {summary.days} days (SAST)
            {summary.fromDate ? ` · ${summary.fromDate} to ${summary.toDate}` : ""}
          </p>
        </div>
        <AnalyticsRangePicker current={days} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard label="Cash collected" value={rand(summary.cashCollectedCents)} />
        <DashboardStatCard label="Invoiced" value={rand(summary.invoicedCents)} />
        <DashboardStatCard label="Outstanding (current)" value={rand(summary.outstandingCents)} />
        <DashboardStatCard label="Appointments" value={String(summary.appointments)} />
        <DashboardStatCard label="Completed" value={String(summary.completed)} />
        <DashboardStatCard label="Cancelled" value={String(summary.cancelled)} />
        <DashboardStatCard label="No-shows" value={String(summary.noShows)} />
        <DashboardStatCard label="New patients" value={String(summary.newPatients)} />
      </div>

      <p className="text-sm text-muted-foreground">
        Cash collected is payments received in this period. Invoiced is invoices issued in this
        period. Outstanding is unpaid invoice balance right now — not profit. Mark attendance
        Complete or No-show on the calendar so completed and no-show counts stay true.
      </p>

      {/* 4 mobile-friendly server-rendered SVG charts (strictly additive, zero duplicate KPIs) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <VisitsBookingsChart
          points={charts.dailyTrend}
          webAnalyticsReady={charts.webAnalyticsReady}
        />
        <BookingFunnelChart
          steps={charts.funnel}
          webAnalyticsReady={charts.webAnalyticsReady}
        />
        <WeeklyOutcomesChart buckets={charts.weeklyOutcomes} />
        <MixBreakdownCard
          mix={charts.mix}
          webAnalyticsReady={charts.webAnalyticsReady}
        />
      </div>
    </div>
  );
}
