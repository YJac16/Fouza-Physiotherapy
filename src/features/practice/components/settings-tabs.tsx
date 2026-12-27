"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type SettingsTab = {
  id: string;
  label: string;
  content: React.ReactNode;
};

export function SettingsTabs({ tabs }: { tabs: SettingsTab[] }) {
  const [active, setActive] = React.useState(tabs[0]?.id ?? "");

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(tab.id)}
              className={cn(
                "min-h-11 shrink-0 rounded-full border px-3.5 text-sm font-semibold",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div key={tab.id} role="tabpanel" hidden={tab.id !== active} className="space-y-6">
          {tab.content}
        </div>
      ))}
    </div>
  );
}
