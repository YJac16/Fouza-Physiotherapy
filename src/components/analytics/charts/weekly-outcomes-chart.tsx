import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WeeklyOutcomeBucket } from "@/features/analytics/lib/charts";

export function WeeklyOutcomesChart({ buckets }: { buckets: WeeklyOutcomeBucket[] }) {
  const maxTotal = Math.max(1, ...buckets.map((b) => b.total));
  const hasAny = buckets.some((b) => b.total > 0);

  const W = 640;
  const H = 190;
  const padL = 24;
  const padR = 14;
  const padT = 14;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const n = Math.max(1, buckets.length);
  const barW = Math.max(12, Math.min(36, plotW / n - 8));

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <CardTitle className="text-base font-semibold">
            Weekly Appointment Outcomes
          </CardTitle>
          <span className="text-xs text-muted-foreground">
            Completed vs Cancelled vs No-show
          </span>
        </div>
      </CardHeader>
      <CardContent>
        {!hasAny ? (
          <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            No completed, cancelled, or no-show appointments recorded in this period yet.
          </p>
        ) : (
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="h-48 w-full min-w-[320px]"
              role="img"
              aria-label="Weekly stacked bar chart of completed, cancelled, and no-show appointments"
            >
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

              {buckets.map((b, i) => {
                const cx = padL + (i + 0.5) * (plotW / n);
                const hCompleted = (b.completed / maxTotal) * plotH;
                const hCancelled = (b.cancelled / maxTotal) * plotH;
                const hNoShow = (b.noShow / maxTotal) * plotH;
                const yCompleted = padT + plotH - hCompleted;
                const yCancelled = yCompleted - hCancelled;
                const yNoShow = yCancelled - hNoShow;

                return (
                  <g key={b.weekStart}>
                    {b.completed > 0 ? (
                      <rect
                        x={cx - barW / 2}
                        y={yCompleted}
                        width={barW}
                        height={hCompleted}
                        className="fill-emerald-600/85 dark:fill-emerald-500/85"
                      >
                        <title>{`Week of ${b.label}: ${b.completed} completed`}</title>
                      </rect>
                    ) : null}
                    {b.cancelled > 0 ? (
                      <rect
                        x={cx - barW / 2}
                        y={yCancelled}
                        width={barW}
                        height={hCancelled}
                        className="fill-amber-500/85"
                      >
                        <title>{`Week of ${b.label}: ${b.cancelled} cancelled`}</title>
                      </rect>
                    ) : null}
                    {b.noShow > 0 ? (
                      <rect
                        x={cx - barW / 2}
                        y={yNoShow}
                        width={barW}
                        height={hNoShow}
                        rx={2}
                        className="fill-rose-500/85"
                      >
                        <title>{`Week of ${b.label}: ${b.noShow} no-show`}</title>
                      </rect>
                    ) : null}
                    <text
                      x={cx}
                      y={H - 8}
                      textAnchor="middle"
                      className="fill-muted-foreground text-[10px]"
                    >
                      {b.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-emerald-600/85" aria-hidden />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-amber-500/85" aria-hidden />
            Cancelled
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-rose-500/85" aria-hidden />
            No-show
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
