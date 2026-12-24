import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqAccordionProps {
  items: FaqItem[];
  className?: string;
  /** Heading level for each question so pages preserve H1 -> H2 -> H3 order. */
  headingLevel?: "h2" | "h3";
}

/**
 * Server-renderable FAQ accordion using native <details>/<summary>.
 * Keeps every question and answer in the raw server HTML for SEO and works
 * without JavaScript or slide animations (respects prefers-reduced-motion).
 */
export function FaqAccordion({
  items,
  className,
  headingLevel = "h2",
}: FaqAccordionProps) {
  const Heading = headingLevel;

  return (
    <div className={cn("w-full divide-y divide-border/80 border-t border-b border-border/80", className)}>
      {items.map((item) => (
        <details key={item.id} className="group">
          <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            <Heading className="text-sm font-semibold leading-snug text-foreground group-hover:text-primary sm:text-base">
              {item.question}
            </Heading>
            <ChevronDown
              className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="pb-4 pr-6 text-sm leading-relaxed text-muted-foreground">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
