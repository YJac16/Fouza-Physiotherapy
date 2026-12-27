import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { routes } from "@/config/routes";
import type { DashboardSevenDayStripData } from "@/features/analytics/api/charts";

export function SevenDayStrip({ data }: { data: DashboardSevenDayStripData }) {
  const maxVisits = Math.max(1, ...data.points.map((p) => p.visits));
  const maxBookings = Math.max(1, ...data.points.map((p) => p.bookings));
  const maxScale = Math.max(maxVisits, maxBookings);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
        <div>
          <CardTitle className="text-base font-semibold">
            Site Visits &amp; Bookings (7d)
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {data.webAnalyticsReady
              ? `${data.totalVisits} public visits · ${data.totalBookings} bookings (SAST)`
              : `${data.totalBookings} bookings (SAST) · web counter migration pending`}
          </p>
        </div>
        <Link
          href={routes.admin.analytics}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Open analytics
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </CardHeader>
      <CardContent>
        <div
          className="grid grid-cols-7 gap-2"
          role="img"
          aria-label={`Last 7 days site visits (${data.totalVisits}) and bookings (${data.totalBookings})`}
        >
          {data.points.map((pt) => {
            const visitPct = Math.round((pt.visits / maxScale) * 100);
            const bookingPct = Math.round((pt.bookings / maxScale) * 100);
            return (
              <div key={pt.date} className="flex flex-col items-center gap-1.5">
                <div className="flex h-16 w-full items-end justify-center gap-1 rounded-md bg-secondary/40 px-1 py-1">
                  <div
                    className="w-2 rounded-t bg-primary/45 transition-all"
                    style={{ height: `${Math.max(pt.visits > 0 ? 12 : 3, visitPct)}%` }}
                    title={`${pt.shortLabel}: ${pt.visits} visits`}
                  />
                  <div
                    className="w-2 rounded-t bg-primary transition-all"
                    style={{ height: `${Math.max(pt.bookings > 0 ? 14 : 3, bookingPct)}%` }}
                    title={`${pt.shortLabel}: ${pt.bookings} bookings`}
                  />
                </div>
                <span className="text-[10px] leading-none text-muted-foreground">
                  {pt.shortLabel.split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-4 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-primary/45" aria-hidden />
            Visits
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-primary" aria-hidden />
            Bookings
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
