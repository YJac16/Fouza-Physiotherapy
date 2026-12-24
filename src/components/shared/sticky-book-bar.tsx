"use client";

import { MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { siteConfig, telHref } from "@/config/site";
import { cn } from "@/lib/utils";

function isExcludedPath(pathname: string | null): boolean {
  if (!pathname) return false;
  if (pathname === routes.booking.root || pathname.startsWith(`${routes.booking.root}/`)) {
    return true;
  }
  if (pathname === "/card" || pathname.startsWith("/card/")) {
    return true;
  }
  return false;
}

export function StickyBookBar({ className }: { className?: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [consentOpen, setConsentOpen] = React.useState(false);

  React.useEffect(() => {
    setMenuOpen(document.body.dataset.mobileMenu === "open");
    setConsentOpen(document.body.dataset.consentBanner === "open");

    function onMenuChange(e: Event) {
      const detail = (e as CustomEvent<{ open: boolean }>).detail;
      setMenuOpen(Boolean(detail?.open));
    }

    function onConsentChange(e: Event) {
      const detail = (e as CustomEvent<{ open: boolean }>).detail;
      setConsentOpen(Boolean(detail?.open));
    }

    window.addEventListener("fouza:mobile-menu", onMenuChange);
    window.addEventListener("fouza:consent-banner", onConsentChange);
    return () => {
      window.removeEventListener("fouza:mobile-menu", onMenuChange);
      window.removeEventListener("fouza:consent-banner", onConsentChange);
    };
  }, []);

  if (isExcludedPath(pathname) || menuOpen || consentOpen) {
    return null;
  }

  return (
    <div
      data-testid="sticky-book-bar"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-soft-lg backdrop-blur-md lg:hidden print:hidden",
        className,
      )}
    >
      <div className="mx-auto flex min-h-[52px] max-w-lg items-center gap-2.5">
        <Button asChild size="lg" className="min-h-[52px] flex-1 text-base font-semibold">
          <Link href={routes.booking.root}>Book appointment</Link>
        </Button>

        <Button
          asChild
          variant="outline"
          size="icon"
          className="size-[52px] shrink-0 rounded-xl border-border/90 bg-background"
        >
          <a href={telHref()} aria-label="Call the practice">
            <Phone className="size-5 text-primary" aria-hidden />
          </a>
        </Button>

        <a
          href={siteConfig.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="inline-flex size-[52px] shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <MessageCircle className="size-6" aria-hidden />
        </a>
      </div>
    </div>
  );
}
