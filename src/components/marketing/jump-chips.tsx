"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface JumpChipItem {
  id: string;
  label: string;
}

export interface JumpChipsProps {
  items: JumpChipItem[];
  className?: string;
}

export function JumpChips({ items, className }: JumpChipsProps) {
  const [activeId, setActiveId] = React.useState<string>(items[0]?.id ?? "");

  React.useEffect(() => {
    if (items.length === 0 || typeof IntersectionObserver === "undefined") return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-120px 0px -60% 0px",
        threshold: 0,
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [items]);

  return (
    <nav
      aria-label="On this page"
      className={cn(
        "sticky top-[65px] z-30 border-b border-border/70 bg-background/95 backdrop-blur-md",
        className,
      )}
    >
      <div className="relative mx-auto max-w-7xl">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto px-4 py-2.5 pr-12 sm:px-6 lg:px-8">
          {items.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border/80 bg-card text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {item.label}
              </a>
            );
          })}
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent"
        />
      </div>
    </nav>
  );
}
