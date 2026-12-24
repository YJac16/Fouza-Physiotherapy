import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/shared/logo";
import { Newsletter } from "@/components/shared/newsletter";
import { Separator } from "@/components/ui/separator";
import { ADMIN_LOGIN_URL, PATIENT_LOGIN_URL, routes } from "@/config/routes";
import { mapsQueryUrl, siteConfig, telHref } from "@/config/site";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types/auth";

const explore = [
  { label: "Home", href: routes.marketing.home },
  { label: "About", href: routes.marketing.about },
  { label: "Meet Fouza", href: routes.marketing.meetFouza },
  { label: "Services", href: routes.marketing.services },
  { label: "Conditions", href: routes.marketing.conditions },
  { label: "Pricing", href: routes.marketing.pricing },
];

const care = [
  { label: "Book appointment", href: routes.booking.root },
  { label: "FAQs", href: routes.marketing.faq },
  { label: "Blog", href: routes.marketing.blog },
  { label: "Contact", href: routes.marketing.contact },
  { label: "Reviews", href: routes.marketing.reviews },
];

const legal = [
  { label: "Privacy Policy", href: routes.marketing.privacy },
  { label: "Terms & Conditions", href: routes.marketing.terms },
];

export interface FooterProps {
  className?: string;
  showNewsletter?: boolean;
  auth?: { role: AppRole } | null;
}

export function Footer({ className, showNewsletter = true }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className={cn("border-t border-border/70 bg-secondary/40", className)}>
      <div className="mx-auto max-w-7xl px-5 pt-10 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-4 lg:col-span-4">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {siteConfig.description}
            </p>
            <ul className="space-y-0.5 text-sm text-muted-foreground">
              <li>
                <a
                  href={mapsQueryUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2.5 hover:text-foreground"
                >
                  <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                  <span>{siteConfig.address}</span>
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2.5 hover:text-foreground"
                >
                  <MessageCircle className="size-4 shrink-0 text-primary" aria-hidden />
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2.5 hover:text-foreground"
                >
                  <Mail className="size-4 shrink-0 text-primary" aria-hidden />
                  <span>{siteConfig.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={telHref()}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2.5 hover:text-foreground"
                >
                  <Phone className="size-4 shrink-0 text-primary" aria-hidden />
                  <span>{siteConfig.phoneDisplay}</span>
                </a>
              </li>
              <li className="flex min-h-[44px] items-center gap-2.5">
                <Clock className="size-4 shrink-0 text-primary" aria-hidden />
                <span>{siteConfig.hoursSummary}</span>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-6 tablet:grid-cols-3 lg:col-span-4">
            <div>
              <p className="mb-1 text-sm font-semibold text-foreground">Explore</p>
              <ul>
                {explore.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold text-foreground">Care</p>
              <ul>
                {care.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 tablet:col-span-1">
              <p className="mb-1 text-sm font-semibold text-foreground">Legal</p>
              <ul className="flex flex-wrap gap-x-6 tablet:block">
                {legal.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {showNewsletter ? (
            <div className="lg:col-span-4">
              <Newsletter />
            </div>
          ) : null}
        </div>

        <Separator className="my-6 lg:my-10" />

        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>
              © {year} {siteConfig.practiceName}. All rights reserved.
            </p>
            <p>
              Add to Home Screen: iPhone Share → Add to Home Screen · Android/Chrome menu → Install
              app
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link
              href={PATIENT_LOGIN_URL}
              className="inline-flex min-h-[44px] min-w-[44px] items-center whitespace-nowrap text-muted-foreground/80 transition-colors hover:text-foreground"
            >
              Patient login
            </Link>
            <span aria-hidden className="text-border">
              ·
            </span>
            <Link
              href={ADMIN_LOGIN_URL}
              className="inline-flex min-h-[44px] min-w-[44px] items-center whitespace-nowrap text-muted-foreground/80 transition-colors hover:text-foreground"
            >
              Admin login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
