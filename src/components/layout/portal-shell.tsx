"use client";

import Link from "next/link";
import { ThemeModeSwitch } from "@/components/shared/theme-mode-switch";
import { usePathname } from "next/navigation";
import * as React from "react";
import {
  Bell,
  Calendar,
  Dumbbell,
  FileText,
  Home,
  LogOut,
  MoreHorizontal,
  Receipt,
  Shield,
  User,
  X,
} from "lucide-react";

import { routes } from "@/config/routes";
import {
  FOUZA_BRAND_MARK_SRC,
  FOUZA_HUB_HOSTS,
} from "@/config/hubs";
import { signOutAction } from "@/features/auth";
import { PortalPatientSwitcher } from "@/features/patients/components/portal-patient-switcher";
import type { AccessiblePatient } from "@/features/patients/lib/access";
import { cn } from "@/lib/utils";

const primaryTabs = [
  { id: "home", label: "Home", href: routes.portal.root, icon: Home },
  { id: "visits", label: "Visits", href: routes.portal.appointments, icon: Calendar },
  { id: "exercises", label: "Exercises", href: routes.portal.programmes, icon: Dumbbell },
  { id: "documents", label: "Documents", href: routes.portal.documents, icon: FileText },
] as const;

const moreNav = [
  { label: "Invoices", href: routes.portal.invoices, icon: Receipt, group: "Account" },
  { label: "Informed consent", href: routes.portal.forms, icon: Shield, group: "Account" },
  { label: "Notifications", href: routes.portal.notifications, icon: Bell, group: "Account" },
  { label: "Profile", href: routes.portal.profile, icon: User, group: "Account" },
] as const;

const sidebarGroups = [
  {
    group: "Care",
    items: primaryTabs,
  },
  {
    group: "Account",
    items: moreNav,
  },
] as const;

function isNavActive(pathname: string, href: string) {
  if (href === routes.portal.root) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export interface PortalSidebarProps {
  className?: string;
  onNavigate?: () => void;
  userName?: string;
}

export function PortalSidebar({
  className,
  onNavigate,
  userName = "Patient",
}: PortalSidebarProps) {
  const pathname = usePathname();
  const initials =
    userName
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "FP";

  return (
    <aside
      aria-label="Patient portal navigation"
      className={cn(
        "flex h-full w-[264px] flex-col border-r border-border bg-card px-3.5 py-4 print:hidden",
        className,
      )}
    >
      <Link
        href={routes.portal.root}
        onClick={onNavigate}
        className="mb-3 flex items-center gap-3 border-b border-border px-2 pb-4"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={FOUZA_BRAND_MARK_SRC}
          alt="Fouza Physiotherapy"
          className="h-10 w-[33px] shrink-0 object-contain"
        />
        <span className="truncate text-sm font-semibold text-foreground">
          Patient portal
        </span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto pr-0.5" aria-label="Patient portal">
        {sidebarGroups.map((grp) => (
          <div key={grp.group} className="pb-1">
            <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {grp.group}
            </p>
            {grp.items.map((item) => {
              const active = isNavActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                  className={cn(
                    "fouza-hub-tap relative flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-sm font-semibold",
                    active
                      ? "bg-accent-soft text-accent-soft-foreground before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-full before:bg-[#1B6670]"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="mt-3 flex items-center gap-2.5 border-t border-border px-2 pt-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1B6670] text-xs font-bold text-white"
        >
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-foreground">{userName}</p>
          <p className="truncate text-xs text-muted-foreground">Patient account</p>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            aria-label="Sign out"
            title="Sign out"
            className="fouza-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </form>
      </div>
    </aside>
  );
}

export interface PortalShellProps {
  children: React.ReactNode;
  title?: string;
  userName?: string;
  patients?: AccessiblePatient[];
  selectedPatientId?: string | null;
}

export function PortalShell({
  children,
  userName = "Patient",
  patients = [],
  selectedPatientId = null,
}: PortalShellProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = React.useState(false);
  const closeBtnRef = React.useRef<HTMLButtonElement | null>(null);

  const initials =
    userName
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "FP";

  const activePrimaryIndex = primaryTabs.findIndex((t) =>
    isNavActive(pathname, t.href),
  );
  const onMoreRoute = moreNav.some((m) => isNavActive(pathname, m.href));
  const pillIndex = moreOpen || onMoreRoute ? 4 : Math.max(0, activePrimaryIndex);

  React.useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!moreOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:grid-rows-[64px_1fr]">
      {/* Desktop grouped sidebar (>=1024px) */}
      <div className="hidden lg:row-span-2 lg:block">
        <PortalSidebar className="sticky top-0 h-screen" userName={userName} />
      </div>

      {/* Desktop sticky top bar (>=1024px) */}
      <div className="hidden lg:sticky lg:top-0 lg:z-20 lg:flex lg:items-center lg:gap-3 lg:border-b lg:border-border lg:bg-card/95 lg:px-8 lg:backdrop-blur-md print:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-accent-soft-foreground">
          <Shield className="size-3.5" aria-hidden />
          <span>{FOUZA_HUB_HOSTS.portal}</span>
        </span>
        <div className="flex-1" />
        <PortalPatientSwitcher
          patients={patients}
          selectedPatientId={selectedPatientId}
        />
        <ThemeModeSwitch />
        <Link
          href={routes.portal.notifications}
          aria-label="Notifications"
          className="fouza-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-secondary"
        >
          <Bell className="size-4" aria-hidden />
        </Link>
        <span className="text-sm font-semibold text-foreground">{userName}</span>
      </div>

      {/* Mobile sticky top bar (<1024px) */}
      <header className="sticky top-0 z-30 flex min-h-[60px] items-center gap-2.5 border-b border-border bg-card/95 px-3 py-1.5 backdrop-blur-md lg:hidden print:hidden">
        <Link
          href={routes.portal.root}
          className="flex min-h-[44px] items-center gap-2.5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={FOUZA_BRAND_MARK_SRC}
            alt="Fouza Physiotherapy"
            className="h-9 w-[29px] shrink-0 object-contain"
          />
          <span className="truncate text-sm font-semibold text-foreground">
            Patient portal
          </span>
        </Link>
        <div className="flex-1" />
        <PortalPatientSwitcher
          patients={patients}
          selectedPatientId={selectedPatientId}
        />
        <ThemeModeSwitch compact />
        <Link
          href={routes.portal.notifications}
          aria-label="Notifications"
          className="fouza-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border bg-card text-foreground"
        >
          <Bell className="size-4" aria-hidden />
        </Link>
        <Link
          href={routes.portal.profile}
          aria-label={`Profile: ${userName}`}
          className="fouza-hub-tap flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1B6670] text-xs font-bold text-white"
        >
          {initials}
        </Link>
      </header>

      {/* Main content */}
      <main className="min-w-0 px-3.5 pb-[calc(88px+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:col-start-2 lg:px-8 lg:pb-12 lg:pt-7">
        <div key={pathname} className="fouza-hub-page mx-auto w-full max-w-5xl">
          {children}
        </div>
      </main>

      {/* Mobile fixed bottom tab bar with sliding pill (<1024px) */}
      <nav
        aria-label="Patient portal tabs"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-1 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md lg:hidden print:hidden"
      >
        <div className="relative grid grid-cols-5">
          <div
            aria-hidden="true"
            className="fouza-hub-pill pointer-events-none absolute top-1 left-0 flex w-1/5 justify-center"
            style={{ transform: `translateX(${pillIndex * 100}%)` }}
          >
            <div className="h-[30px] w-14 rounded-full bg-accent-soft" />
          </div>

          {primaryTabs.map((tab) => {
            const active = !moreOpen && isNavActive(pathname, tab.href);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMoreOpen(false)}
                className={cn(
                  "fouza-hub-tap relative z-10 flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold",
                  active ? "text-accent-soft-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden />
                <span className="max-w-full truncate px-0.5">{tab.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            aria-expanded={moreOpen}
            aria-controls="fouza-portal-more-sheet"
            onClick={() => setMoreOpen((v) => !v)}
            className={cn(
              "fouza-hub-tap relative z-10 flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold",
              moreOpen || onMoreRoute ? "text-accent-soft-foreground" : "text-muted-foreground",
            )}
          >
            <MoreHorizontal className="size-5" aria-hidden />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Mobile More bottom sheet */}
      <div
        aria-hidden="true"
        onClick={() => setMoreOpen(false)}
        className={cn(
          "fouza-hub-scrim fixed inset-0 z-50 bg-[#141C1E]/45 lg:hidden print:hidden",
          moreOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
      />
      <div
        id="fouza-portal-more-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="More patient portal options"
        className={cn(
          "fouza-hub-sheet fixed inset-x-0 bottom-0 z-[51] max-h-[85vh] overflow-y-auto rounded-t-[22px] bg-card px-4 pb-[calc(18px+env(safe-area-inset-bottom))] pt-2.5 shadow-2xl lg:hidden print:hidden",
          moreOpen
            ? "visible translate-y-0"
            : "invisible pointer-events-none translate-y-[105%]",
        )}
      >
        <div
          className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-[#D4E6E8]"
          aria-hidden="true"
        />
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">More</h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setMoreOpen(false)}
            aria-label="Close menu"
            className="fouza-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-muted-foreground hover:bg-secondary"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="space-y-1">
          {moreNav.map((item) => {
            const active = isNavActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMoreOpen(false)}
                className={cn(
                  "fouza-hub-tap flex min-h-[52px] items-center gap-3 rounded-xl px-3 text-sm font-semibold",
                  active
                    ? "bg-accent-soft text-accent-soft-foreground"
                    : "text-foreground hover:bg-secondary",
                )}
              >
                <Icon className="size-5 text-accent-soft-foreground" aria-hidden />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <hr className="my-2 border-border" />
          <form action={signOutAction}>
            <button
              type="submit"
              className="fouza-hub-tap flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-[#8E2F22] hover:bg-[#F7E1DC]/60"
            >
              <LogOut className="size-5" aria-hidden />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
