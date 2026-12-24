import { ArrowRight, Minus, Plus } from "lucide-react";
import Link from "next/link";

import { conditionHref, conditions } from "@/content/conditions";
import { cn } from "@/lib/utils";

export type ConditionItem = (typeof conditions)[number];

export interface ConditionsAccordionProps {
  items: readonly ConditionItem[];
  className?: string;
}

/**
 * Server-rendered native <details>/<summary> accordion for /conditions.
 * All 13 condition summaries and "Learn more" links stay in the server HTML
 * for SEO even when collapsed by default.
 */
export function ConditionsAccordion({ items, className }: ConditionsAccordionProps) {
  return (
    <div className={cn("space-y-2.5", className)}>
      {items.map((condition) => (
        <details
          key={condition.slug}
          className="group rounded-2xl border border-border/80 bg-card shadow-sm transition-colors open:border-primary/40"
        >
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
            <h3 className="text-base font-semibold leading-snug text-foreground group-hover:text-primary">
              {condition.name}
            </h3>
            <span
              aria-hidden
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-primary"
            >
              <Plus className="size-5 group-open:hidden" />
              <Minus className="hidden size-5 group-open:block" />
            </span>
          </summary>
          <div className="border-t border-border/50 px-5 pt-3 pb-4">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {condition.summary}
            </p>
            <Link
              href={conditionHref(condition.slug)}
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:text-primary"
            >
              <span>Learn more</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </details>
      ))}
    </div>
  );
}
