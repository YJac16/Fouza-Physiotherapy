import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FunnelStep } from "@/features/analytics/lib/charts";
import { cn } from "@/lib/utils";

export function BookingFunnelChart({
  steps,
  webAnalyticsReady,
}: {
  steps: FunnelStep[];
  webAnalyticsReady: boolean;
}) {
  const maxCount = Math.max(1, ...steps.map((s) => s.count));
  const hasAny = steps.some((s) => s.count > 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <CardTitle className="text-base font-semibold">
            6-Step Booking Funnel (/book)
          </CardTitle>
          <span className="text-xs text-muted-foreground">
            Cookieless step totals &amp; drop-off
          </span>
        </div>
      </CardHeader>
      <CardContent>
        {!webAnalyticsReady ? (
          <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            Apply the pending <code>web_analytics_daily</code> SQL migration to record cookieless
            booking-wizard step counts and drop-off percentages.
          </p>
        ) : !hasAny ? (
          <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            No public booking funnel events recorded in this date range yet.
          </p>
        ) : (
          <ol className="space-y-2.5" aria-label="Online booking funnel steps">
            {steps.map((step) => {
              const widthPct = Math.max(step.count > 0 ? 4 : 0, Math.round((step.count / maxCount) * 100));
              return (
                <li key={step.key} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-foreground">{step.label}</span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-semibold text-foreground">{step.count}</span>
                      <span className="text-muted-foreground">({step.pctOfStart}%)</span>
                      {step.dropOffPct !== null && step.dropOffPct > 0 ? (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                            step.isSteepestDrop
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : "bg-secondary text-muted-foreground",
                          )}
                        >
                          -{step.dropOffPct}%{step.isSteepestDrop ? " steepest" : ""}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary/60">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        step.isSteepestDrop ? "bg-amber-500" : "bg-primary",
                      )}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
