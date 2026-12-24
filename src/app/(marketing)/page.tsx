import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import { Container, Section, SectionHeader } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { routes } from "@/config/routes";
import { mapsQueryUrl, siteConfig, telHref } from "@/config/site";
import { getPublicGoogleReviews } from "@/features/reviews";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Physiotherapy in Walmer Estate, Cape Town",
  description: siteConfig.description,
  path: "/",
});

const teaserLinks = [
  {
    title: "Services",
    subtitle: "Dry needling, manual therapy, back, neck and shoulder care",
    href: routes.marketing.services,
    icon: Sparkles,
  },
  {
    title: "Conditions",
    subtitle: "Persistent low back, neck, shoulder pain, sciatica and more",
    href: routes.marketing.conditions,
    icon: HelpCircle,
  },
  {
    title: "Meet Fouza",
    subtitle: "Founder & Physiotherapist · BSc Physiotherapy (UCT)",
    href: routes.marketing.meetFouza,
    icon: UserRound,
  },
  {
    title: "Pricing",
    subtitle: "Initial Consultation · Follow-up · Double Follow-up",
    href: routes.marketing.pricing,
    icon: Tag,
  },
  {
    title: "Reviews",
    subtitle: "5.0 · 26 Google reviews",
    href: routes.marketing.reviews,
    icon: Star,
  },
  {
    title: "FAQs",
    subtitle: "Booking, payments, medical aid, cancellation",
    href: routes.marketing.faq,
    icon: BookOpen,
  },
] as const;

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function HomePage() {
  const {
    reviews: homeReviews,
    rating: homeRating,
    countLabel: homeCountLabel,
  } = await getPublicGoogleReviews(1, { featuredFirst: true });

  const featuredReview = homeReviews[0];

  return (
    <>
      {/* 1. Hero — clinic exterior photo above the fold on 390x844 mobile */}
      <section className="relative overflow-hidden bg-gradient-to-b from-accent-soft/35 via-background to-background pt-6 pb-5 lg:py-16">
        <Container>
          <div className="grid items-center gap-5 lg:grid-cols-12 lg:gap-12">
            <div className="text-center lg:col-span-6 lg:text-left">
              <Typography
                as="h1"
                variant="h1"
                className="text-balance text-[2rem] leading-[1.12] sm:text-4xl lg:text-5xl"
              >
                Helping You Move Better, Feel Better and Live Better.
              </Typography>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base lg:mx-0 lg:mt-5 lg:text-lg">
                Evidence-based physiotherapy in Walmer Estate — with a special interest in
                persistent pain, helping you make sense of symptoms, restore confidence in
                movement, and return to what matters.
              </p>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center lg:mt-7 lg:justify-start">
                <Button asChild size="lg" className="min-h-[48px] w-full sm:w-auto">
                  <Link href={routes.booking.root}>Book appointment</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="min-h-[48px] w-full sm:w-auto"
                >
                  <a
                    href={siteConfig.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp us
                  </a>
                </Button>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Payment is made directly to the practice after your consultation.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl shadow-soft-lg lg:rounded-[1.75rem]">
                <Image
                  src={siteConfig.images.hero}
                  alt="Physiotherapy care at Fouza Physiotherapy"
                  width={900}
                  height={1100}
                  className="h-[150px] w-full object-cover sm:h-[220px] lg:aspect-[4/3] lg:h-auto"
                  priority
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Trust chips — no stray headings */}
      <div className="border-b border-border/50 bg-background py-3 lg:py-5">
        <Container>
          <ul
            aria-label="Practice highlights"
            className="flex flex-wrap items-center justify-center gap-2"
          >
            <li className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground shadow-sm sm:text-sm">
              <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
              <span>HPCSA Registered</span>
            </li>
            <li className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground shadow-sm sm:text-sm">
              <span className="text-amber-500" aria-hidden>
                ★★★★★
              </span>
              <span>
                {homeRating.toFixed(1)} · {homeCountLabel}
              </span>
            </li>
            <li className="inline-flex min-h-[44px] items-center rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground shadow-sm sm:text-sm">
              Private practice since 2021
            </li>
            <li className="inline-flex min-h-[44px] items-center rounded-full border border-border/80 bg-card px-3.5 text-xs font-medium text-foreground shadow-sm sm:text-sm">
              Persistent pain focus
            </li>
          </ul>
        </Container>
      </div>

      {/* 3. Find what you need — single-link teaser rows */}
      <Section spacing="sm">
        <Container>
          <SectionHeader
            eyebrow="Explore"
            title="Find what you need"
            description="Each topic has its own page, so you only scroll what you’re looking for."
            className="mb-5 lg:mb-8"
          />

          <nav
            aria-label="Find what you need"
            className="grid gap-3 md:grid-cols-2 lg:grid-cols-3"
          >
            {teaserLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={`${item.title} – ${item.subtitle}`}
                  className="group flex min-h-[68px] items-center gap-3.5 rounded-2xl border border-border/80 bg-card px-4 py-3.5 shadow-sm transition-colors hover:border-primary/40 hover:bg-secondary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    aria-hidden
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-soft-foreground"
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold leading-snug text-foreground group-hover:text-primary">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {item.subtitle}
                    </span>
                  </span>
                  <ChevronRight
                    className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden
                  />
                </Link>
              );
            })}
          </nav>
        </Container>
      </Section>

      {/* 4. What patients say — rating summary + newest featured Google review */}
      <Section spacing="sm" tone="muted">
        <Container size="lg">
          <div className="mb-4">
            <Typography variant="caption" className="text-accent">
              Testimonials
            </Typography>
            <Typography as="h2" variant="h2" className="mt-1 text-balance">
              What patients say
            </Typography>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-amber-500" aria-hidden>
                ★★★★★
              </span>
              <span className="font-semibold text-foreground">
                {homeRating.toFixed(1)}
              </span>
              <span className="text-muted-foreground">· {homeCountLabel}</span>
            </div>
          </div>

          {featuredReview ? (
            <article className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div
                  aria-hidden
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent-soft-foreground"
                >
                  {getInitials(featuredReview.author)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">
                    {featuredReview.author}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {featuredReview.source ?? "Google"}
                  </p>
                </div>
                {featuredReview.date ? (
                  <p className="shrink-0 text-xs text-muted-foreground">
                    {featuredReview.date}
                  </p>
                ) : null}
              </div>
              <div className="mt-3 text-sm text-amber-500" aria-label={`${featuredReview.rating} out of 5 stars`}>
                {"★".repeat(featuredReview.rating)}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground sm:text-base">
                “{featuredReview.content}”
              </p>
            </article>
          ) : null}

          <div className="mt-3">
            <Link
              href={routes.marketing.reviews}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-accent transition-colors hover:text-primary"
            >
              <span>Read all reviews</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Container>
      </Section>

      {/* 5. Visit us card */}
      <Section spacing="sm">
        <Container size="lg">
          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-8">
            <Typography as="h2" variant="h2" className="text-2xl sm:text-3xl">
              Visit us
            </Typography>

            <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
              <li>
                <a
                  href={mapsQueryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2.5 text-foreground hover:text-primary"
                >
                  <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                  <span>{siteConfig.address}</span>
                </a>
              </li>
              <li className="flex min-h-[44px] items-center gap-2.5 text-foreground">
                <Clock className="size-4 shrink-0 text-primary" aria-hidden />
                <span>{siteConfig.hoursSummary}</span>
              </li>
              <li>
                <a
                  href={telHref()}
                  className="inline-flex min-h-[44px] items-center gap-2.5 text-foreground hover:text-primary"
                >
                  <Phone className="size-4 shrink-0 text-primary" aria-hidden />
                  <span>{siteConfig.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="inline-flex min-h-[44px] items-center gap-2.5 break-all text-foreground hover:text-primary"
                >
                  <Mail className="size-4 shrink-0 text-primary" aria-hidden />
                  <span>{siteConfig.email}</span>
                </a>
              </li>
            </ul>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
              <Button asChild variant="outline" className="min-h-[44px]">
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="size-4 text-[#25D366]" aria-hidden />
                  WhatsApp us
                </a>
              </Button>
              <Button asChild variant="outline" className="min-h-[44px]">
                <a href={telHref()}>
                  <Phone className="size-4 text-primary" aria-hidden />
                  Call us
                </a>
              </Button>
              <Button asChild variant="outline" className="col-span-2 min-h-[44px] sm:col-span-1">
                <a
                  href={mapsQueryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin className="size-4 text-primary" aria-hidden />
                  Get directions
                </a>
              </Button>
            </div>

            <p className="mt-4 border-t border-border/60 pt-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Payment is made directly to the practice after your consultation. As we are not
              contracted to medical aid schemes, payment cannot be claimed directly from the
              practice.
            </p>
          </div>
        </Container>
      </Section>

      {/* 6. Closing CTA */}
      <Section spacing="sm" tone="muted">
        <Container size="md">
          <div className="rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/10 via-background to-accent-soft/40 p-6 text-center shadow-soft sm:p-10">
            <Typography as="h2" variant="h2" className="text-balance">
              Ready to start your recovery?
            </Typography>
            <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              Book an appointment or speak with us — we’re here to help you move with confidence
              again.
            </p>
            <div className="mt-5 flex justify-center">
              <Button asChild size="lg" className="min-h-[48px] w-full sm:w-auto">
                <Link href={routes.booking.root}>Book appointment</Link>
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
