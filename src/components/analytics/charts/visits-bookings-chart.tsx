import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DailyTrendPoint } from "@/features/analytics/lib/charts";

export function VisitsBookingsChart({
  points,
  webAnalyticsReady,
}: {
  points: DailyTrendPoint[];
  webAnalyticsReady: boolean;
}) {
  const totalVisits = points.reduce((s, p) => s + p.visits, 0);
  const totalBookings = points.reduce((s, p) => s + p.bookings, 0);
  const maxVisits = Math.max(1, ...points.map((p) => p.visits));
  const maxBookings = Math.max(1, ...points.map((p) => p.bookings));

  const W = 640;
  const H = 190;
  const padL = 28;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const n = Math.max(1, points.length);
  const barW = Math.max(3, Math.min(18, plotW / n - 2));

  const bookingCoords = points.map((pt, i) => {
    const x = padL + (i + 0.5) * (plotW / n);
    const y = padT + plotH - (pt.bookings / maxBookings) * (plotH * 0.88);
    return { x, y, pt };
  });

  const bookingPolyline = bookingCoords
    .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");

  const labelStep = Math.max(1, Math.ceil(n / 6));

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <CardTitle className="text-base font-semibold">
            Site Visits &amp; Bookings Trend
          </CardTitle>
          <span className="text-xs text-muted-foreground">
            {webAnalyticsReady
              ? `${totalVisits} visits · ${totalBookings} bookings`
              : `${totalBookings} bookings · web counter awaiting migration`}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-48 w-full min-w-[320px]"
            role="img"
            aria-label="Daily site visits bars with bookings line overlay"
          >
            {/* Horizontal grid lines */}
            {[0, 0.5, 1].map((frac) => {
              const y = padT + plotH * (1 - frac);
              return (
                <line
                  key={frac}
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  className="stroke-border"
                  strokeDasharray={frac === 0 ? undefined : "3 3"}
                  strokeWidth={1}
                />
              );
            })}

            {/* Site visit bars */}
            {points.map((pt, i) => {
              const cx = padL + (i + 0.5) * (plotW / n);
              const bh = (pt.visits / maxVisits) * plotH;
              return (
                <g key={pt.date}>
                  <rect
                    x={cx - barW / 2}
                    y={padT + plotH - bh}
                    width={barW}
                    height={Math.max(pt.visits > 0 ? 2 : 0, bh)}
                    rx={2}
                    className="fill-primary/35"
                  >
                    <title>{`${pt.shortLabel}: ${pt.visits} visits, ${pt.bookings} bookings`}</title>
                  </rect>
                  {(i % labelStep === 0 || i === n - 1) && (
                    <text
                      x={cx}
                      y={H - 8}
                      textAnchor="middle"
                      className="fill-muted-foreground text-[10px]"
                    >
                      {pt.shortLabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Bookings trend line */}
            {points.length > 1 && totalBookings > 0 ? (
              <polyline
                fill="none"
                points={bookingPolyline}
                className="stroke-primary"
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}

            {/* Booking dots */}
            {bookingCoords.map(({ x, y, pt }) =>
              pt.bookings > 0 ? (
                <circle key={pt.date} cx={x} cy={y} r={3} className="fill-primary">
                  <title>{`${pt.shortLabel}: ${pt.bookings} bookings`}</title>
                </circle>
              ) : null,
            )}
          </svg>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-primary/35" aria-hidden />
              Site visits (bars)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3.5 rounded bg-primary" aria-hidden />
              Bookings (line)
            </span>
          </div>
          <span>SAST (Africa/Johannesburg)</span>
        </div>
      </CardContent>
    </Card>
  );
}
