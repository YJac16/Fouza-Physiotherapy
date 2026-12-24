import Link from "next/link";
import type { Metadata } from "next";

import { Container, Section, SectionHeader } from "@/components/layout/container";
import { PageHero } from "@/components/marketing";
import { ConditionsAccordion } from "@/components/marketing/conditions-accordion";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { routes } from "@/config/routes";
import { conditions, persistentPainAudiences } from "@/content/conditions";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Conditions We Treat | Fouza Physiotherapy",
  description:
    "Persistent pain physiotherapy in Walmer Estate — low back, neck, shoulder, hip and knee pain, tendon pain, fibromyalgia, osteoarthritis, and pain after surgery.",
  path: routes.marketing.conditions,
});

export default function ConditionsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: routes.marketing.home },
          { name: "Conditions", path: routes.marketing.conditions },
        ])}
      />

      <PageHero
        title="Conditions we commonly treat"
        description="Special interest in the assessment and management of persistent pain — helping people make sense of their pain, restore confidence in movement, and return to the activities that matter most."
        breadcrumbs={[
          { label: "Home", href: routes.marketing.home },
          { label: "Conditions" },
        ]}
      />

      <Section spacing="sm">
        <Container size="lg">
          <SectionHeader
            eyebrow="Conditions"
            title="Find guidance for your concern"
            description="Focus areas include persistent and chronic pain conditions. Tap any condition for a summary and full guide."
            className="mb-5"
          />
          <ConditionsAccordion items={conditions} />
        </Container>
      </Section>

      <Section spacing="sm" tone="muted">
        <Container size="lg">
          <SectionHeader
            eyebrow="Who this is for"
            title="When pain hasn’t settled as expected"
            description="You don’t need a perfect diagnosis label to get help. These are common reasons people seek care here."
            className="mb-5"
          />
          <ul className="grid gap-3 tablet:grid-cols-2">
            {persistentPainAudiences.map((item) => (
              <li
                key={item}
                className="rounded-xl border border-border/80 bg-card px-4 py-3.5 text-sm leading-relaxed text-foreground shadow-sm"
              >
                {item}
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section spacing="sm">
        <Container size="md">
          <div className="rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/5 via-background to-accent-soft/40 p-6 text-center shadow-soft tablet:p-10">
            <SectionHeader
              title="Don't see your condition listed?"
              description="Every case is unique. Reach out and we'll let you know how we can help."
              align="center"
              className="mx-auto mb-5"
            />
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="min-h-[48px] w-full sm:w-auto">
                <Link href={routes.marketing.contact}>Contact us</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="min-h-[48px] w-full sm:w-auto">
                <Link href={routes.booking.root}>Book appointment</Link>
              </Button>
            </div>
            <Typography variant="small" className="mt-4 text-muted-foreground">
              Not sure where to start? An initial consultation covers a full assessment.
            </Typography>
          </div>
        </Container>
      </Section>
    </>
  );
}
