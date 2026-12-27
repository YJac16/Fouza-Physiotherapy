"use client";

import { useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MixBreakdowns, RankedItem } from "@/features/analytics/lib/charts";
import { cn } from "@/lib/utils";

type TabKey = "ctas" | "pages" | "services";

function RankedBars({ items, emptyText }: { items: RankedItem[]; emptyText: string }) {
  if (!items.length) {
    return (
      <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
        {emptyText}
      </p>
    );
  }
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.key} className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium text-foreground">{item.label}</span>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              <strong className="font-semibold text-foreground">{item.count}</strong> ({item.pct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/60">
            <div
              className="h-full rounded-full bg-primary/80"
              style={{ width: `${Math.max(4, Math.round((item.count / max) * 100))}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MixBreakdownCard({
  mix,
  webAnalyticsReady,
}: {
  mix: MixBreakdowns;
  webAnalyticsReady: boolean;
}) {
  const [tab, setTab] = useState<TabKey>("ctas");

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "ctas", label: "CTA taps" },
    { key: "pages", label: "Pages & Referrers" },
    { key: "services", label: "Service mix" },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold">Top Mix Breakdown</CardTitle>
          <div
            role="tablist"
            aria-label="Analytics mix view"
            className="inline-flex rounded-lg border border-border bg-secondary/40 p-0.5 text-xs"
          >
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "rounded-md px-2.5 py-1 font-medium transition-colors",
                  tab === t.key
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {tab === "ctas" ? (
          <RankedBars
            items={mix.ctas}
            emptyText={
              webAnalyticsReady
                ? "No public CTA taps recorded in this period yet."
                : "Apply the web_analytics_daily migration to track Book, WhatsApp, Call, Email, and Map taps."
            }
          />
        ) : null}

        {tab === "pages" ? (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Top public pages
              </p>
              <RankedBars
                items={mix.pages}
                emptyText={
                  webAnalyticsReady
                    ? "No public page visits recorded yet."
                    : "Apply the web_analytics_daily migration to see top public pages."
                }
              />
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Top referrers &amp; UTM sources
              </p>
              <RankedBars
                items={mix.sources}
                emptyText="No external referrers or UTM sources recorded yet."
              />
            </div>
          </div>
        ) : null}

        {tab === "services" ? (
          <RankedBars
            items={mix.services}
            emptyText="No booked appointments in this period yet."
          />
        ) : null}
      </CardContent>
    </Card>
  );
}
