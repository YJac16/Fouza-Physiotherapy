import Link from "next/link";

import { routes } from "@/config/routes";
import type { AnalyticsRangeDays } from "@/features/analytics/lib/charts";
import { cn } from "@/lib/utils";

const OPTIONS: Array<{ days: AnalyticsRangeDays; label: string }> = [
  { days: 7, label: "7d" },
  { days: 30, label: "30d" },
  { days: 90, label: "90d" },
];

export function AnalyticsRangePicker({ current }: { current: AnalyticsRangeDays }) {
  return (
    <div
      className="inline-flex items-center rounded-lg border border-border bg-secondary/40 p-0.5 text-xs"
      role="group"
      aria-label="Date range (SAST)"
    >
      {OPTIONS.map((opt) => (
        <Link
          key={opt.days}
          href={`${routes.admin.analytics}?range=${opt.days}`}
          className={cn(
            "rounded-md px-3 py-1.5 font-medium transition-colors",
            current === opt.days
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
          aria-current={current === opt.days ? "page" : undefined}
        >
          {opt.label}
        </Link>
      ))}
    </div>
  );
}
