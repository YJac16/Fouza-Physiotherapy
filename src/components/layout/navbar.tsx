"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ChevronRight, Menu, MessageCircle, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { siteConfig, telHref } from "@/config/site";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types/auth";

const navLinks = [
  { label: "Home", href: routes.marketing.home },
  { label: "About", href: routes.marketing.about },
  { label: "Meet Fouza", href: routes.marketing.meetFouza },
  { label: "Services", href: routes.marketing.services },
  { label: "Conditions", href: routes.marketing.conditions },
  { label: "Pricing", href: routes.marketing.pricing },
  { label: "Blog", href: routes.marketing.blog },
  { label: "FAQs", href: routes.marketing.faq },
  { label: "Contact", href: routes.marketing.contact },
];

const mobileMenuGroups = [
  {
    heading: "Care",
    links: [
      { label: "Home", href: routes.marketing.home },
      { label: "Services", href: routes.marketing.services },
      { label: "Conditions", href: routes.marketing.conditions },
      { label: "Pricing", href: routes.marketing.pricing },
    ],
  },
  {
    heading: "About the practice",
    links: [
      { label: "Meet Fouza", href: routes.marketing.meetFouza },
      { label: "About", href: routes.marketing.about },
      { label: "Reviews", href: routes.marketing.reviews },
      { label: "Blog", href: routes.marketing.blog },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "FAQs", href: routes.marketing.faq },
      { label: "Contact", href: routes.marketing.contact },
    ],
  },
] as const;

const STAFF_ROLES: AppRole[] = ["admin", "practitioner", "receptionist"];

export interface NavbarProps {
  className?: string;
  ctaHref?: string;
  ctaLabel?: string;
  /** When signed in, show a shortcut to the active account home. Guests see no Sign in link in the header. */
  auth?: {
    role: AppRole;
  } | null;
}

function accountLink(role: AppRole) {
  if (STAFF_ROLES.includes(role)) {
    return { href: routes.admin.root, label: "Admin" };
  }
  return { href: routes.portal.root, label: "My portal" };
}

function isLinkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function broadcastMenuState(open: boolean) {
  if (typeof document === "undefined") return;
  document.body.dataset.mobileMenu = open ? "open" : "closed";
  window.dispatchEvent(new CustomEvent("fouza:mobile-menu", { detail: { open } }));
}

export function Navbar({
  className,
  ctaHref = routes.booking.root,
  ctaLabel = "Book appointment",
  auth = null,
}: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const account = auth ? accountLink(auth.role) : null;

  React.useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    broadcastMenuState(open);
    return () => broadcastMenuState(false);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-220 ease-premium",
        scrolled
          ? "border-b border-border/70 bg-background/95 shadow-sm backdrop-blur-xl"
          : "border-b border-border/40 bg-background/90 backdrop-blur-md",
        className,
      )}
    >
      <div className="mx-auto flex h-[65px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo
          href={routes.marketing.home}
          size="md"
          className="h-9 max-w-[11rem] md:h-11 md:max-w-[14rem]"
        />

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
          {navLinks.map((link) => {
            const active = isLinkActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {account ? (
            <Link
              href={account.href}
              className="rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {account.label}
            </Link>
          ) : null}
          <Button asChild size="sm" className="min-h-[44px] px-4">
            <Link href={ctaHref}>{ctaLabel}</Link>
          </Button>
        </div>

        <div className="flex items-center gap-1.5 xl:hidden">
          <ThemeToggle />
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11 shrink-0"
                aria-expanded={open}
                aria-controls="mobile-nav"
                aria-label={open ? "Close menu" : "Open menu"}
              >
                {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
              </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-[2px] xl:hidden" />
              <Dialog.Content
                id="mobile-nav"
                aria-describedby={undefined}
                className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-3xl border-t border-border bg-background text-foreground shadow-soft-lg focus:outline-none xl:hidden"
              >
                <div className="flex items-center justify-between border-b border-border/70 px-5 py-3">
                  <Dialog.Title className="font-display text-lg font-semibold text-foreground">
                    Menu
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-11 shrink-0"
                      aria-label="Close menu"
                    >
                      <X className="size-5" aria-hidden />
                    </Button>
                  </Dialog.Close>
                </div>

                <div className="overflow-y-auto px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                  <div className="grid grid-cols-3 gap-2.5 pb-4">
                    <Button
                      asChild
                      className="min-h-[56px] whitespace-normal px-2 text-center text-xs font-semibold leading-tight"
                    >
                      <Link href={ctaHref} onClick={() => setOpen(false)}>
                        {ctaLabel}
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="min-h-[56px] px-2 text-xs font-semibold"
                    >
                      <a
                        href={siteConfig.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpen(false)}
                      >
                        <MessageCircle className="size-4 text-[#25D366]" aria-hidden />
                        WhatsApp
                      </a>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="min-h-[56px] px-2 text-xs font-semibold"
                    >
                      <a href={telHref()} onClick={() => setOpen(false)}>
                        <Phone className="size-4 text-primary" aria-hidden />
                        Call
                      </a>
                    </Button>
                  </div>

                  <nav aria-label="Mobile" className="divide-y divide-border/80">
                    {mobileMenuGroups.map((group) => (
                      <div key={group.heading} className="py-3">
                        <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          {group.heading}
                        </p>
                        <ul className="space-y-0.5">
                          {group.links.map((link) => {
                            const active = isLinkActive(pathname, link.href);
                            return (
                              <li key={link.href}>
                                <Link
                                  href={link.href}
                                  aria-current={active ? "page" : undefined}
                                  onClick={() => setOpen(false)}
                                  className={cn(
                                    "flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2.5 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    active
                                      ? "border-l-[3px] border-primary bg-primary/10 text-primary"
                                      : "text-foreground hover:bg-secondary",
                                  )}
                                >
                                  <span>{link.label}</span>
                                  <ChevronRight
                                    className="size-4 shrink-0 text-muted-foreground"
                                    aria-hidden
                                  />
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                    {account ? (
                      <div className="pt-3">
                        <Link
                          href={account.href}
                          onClick={() => setOpen(false)}
                          className="flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span>{account.label}</span>
                          <ChevronRight className="size-4 shrink-0" aria-hidden />
                        </Link>
                      </div>
                    ) : null}
                  </nav>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
