"use client";

import {
  Activity,
  Bell,
  BookOpen,
  Calendar,
  CalendarClock,
  ClipboardList,
  Dumbbell,
  FileText,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Receipt,
  Settings,
  Shield,
  Star,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

import { FouzaInstallBanner } from "@/components/hub/fouza-install-banner";
import {
  FOUZA_APP_NAMES,
  FOUZA_BRAND_MARK_SRC,
  FOUZA_HUB_HOSTS,
} from "@/config/hubs";
import { routes } from "@/config/routes";
import { signOutAction } from "@/features/auth";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types/auth";

type AdminNavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "Practice" | "Clinical" | "Site & settings";
  adminOnly?: boolean;
};

const adminPrimaryTabs = [
  { id: "today", label: "Today", href: routes.admin.dashboard, icon: LayoutDashboard },
  { id: "schedule", label: "Schedule", href: routes.admin.appointments, icon: Calendar },
  { id: "patients", label: "Patients", href: routes.admin.patients, icon: Users },
  { id: "billing", label: "Billing", href: routes.admin.billing, icon: Receipt },
] as const;

const adminNav: AdminNavItem[] = [
  // Practice
  { label: "Today", href: routes.admin.dashboard, icon: LayoutDashboard, group: "Practice" },
  { label: "Schedule", href: routes.admin.appointments, icon: Calendar, group: "Practice" },
  { label: "Patients", href: routes.admin.patients, icon: Users, group: "Practice" },
  { label: "Billing", href: routes.admin.billing, icon: Receipt, group: "Practice" },
  { label: "Availability", href: routes.admin.availability, icon: CalendarClock, group: "Practice" },
  { label: "Notifications", href: routes.admin.notifications, icon: Bell, group: "Practice" },
  // Clinical
  { label: "Clinical notes", href: routes.admin.clinicalNotes, icon: ClipboardList, group: "Clinical" },
  { label: "Initial assessments", href: routes.admin.initialAssessments, icon: ClipboardList, group: "Clinical" },
  { label: "Programmes", href: routes.admin.programmes, icon: Dumbbell, group: "Clinical" },
  { label: "Documents", href: routes.admin.documents, icon: FileText, group: "Clinical" },
  { label: "Letters", href: routes.admin.letters, icon: FileText, group: "Clinical" },
  { label: "Informed consent", href: routes.admin.consentForms, icon: Shield, group: "Clinical" },
  // Site & settings
  { label: "Analytics", href: routes.admin.analytics, icon: Activity, group: "Site & settings" },
  { label: "Reviews", href: routes.admin.reviews, icon: Star, group: "Site & settings" },
  { label: "Blog", href: routes.admin.blog, icon: BookOpen, group: "Site & settings" },
  { label: "Users", href: routes.admin.users, icon: Users, group: "Site & settings", adminOnly: true },
  { label: "Settings", href: routes.admin.settings, icon: Settings, group: "Site & settings" },
];

const GROUPS: Array<AdminNavItem["group"]> = [
  "Practice",
  "Clinical",
  "Site & settings",
];

function isAdminActive(pathname: string, href: string) {
  if (href === routes.admin.dashboard) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export interface AdminSidebarProps {
  className?: string;
  onNavigate?: () => void;
  role?: AppRole;
  userName?: string;
}

export function AdminSidebar({
  className,
  onNavigate,
  role,
  userName = "Staff",
}: AdminSidebarProps) {
  const pathname = usePathname();
  const visible = adminNav.filter((item) => !item.adminOnly || role === "admin");
  const initials =
    userName
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "FA";

  return (
    <aside
      aria-label="Fouza admin navigation"
      className={cn(
        "flex h-full w-[264px] flex-col border-r border-[#D4E6E8] bg-white px-3.5 py-4 print:hidden",
        className,
      )}
    >
      <Link
        href={routes.admin.root}
        onClick={onNavigate}
        className="mb-3 flex items-center gap-3 border-b border-[#D4E6E8] px-2 pb-4"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={FOUZA_BRAND_MARK_SRC}
          alt="Fouza Physiotherapy"
          className="h-10 w-[33px] shrink-0 object-contain"
        />
        <span className="truncate text-sm font-semibold text-[#2F3436]">
          Admin
        </span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto pr-0.5" aria-label="Admin">
        {GROUPS.map((grp) => {
          const items = visible.filter((i) => i.group === grp);
          if (!items.length) return null;
          return (
            <div key={grp} className="pb-1">
              <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-[#54585A]">
                {grp}
              </p>
              {items.map((item) => {
                const active = isAdminActive(pathname, item.href);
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
                        ? "bg-[#E1EEF0] text-[#1B6670] before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-full before:bg-[#1B6670]"
                        : "text-[#54585A] hover:bg-[#F2FAFB] hover:text-[#2F3436]",
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      <div className="mt-3 flex items-center gap-2.5 border-t border-[#D4E6E8] px-2 pt-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1B6670] text-xs font-bold text-white"
        >
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-[#2F3436]">{userName}</p>
          <p className="truncate text-xs capitalize text-[#54585A]">
            {role ?? "Staff"}
          </p>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            aria-label="Sign out"
            title="Sign out"
            className="fouza-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#54585A] hover:bg-[#F2FAFB] hover:text-[#2F3436]"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </form>
      </div>
    </aside>
  );
}

export interface AdminShellProps {
  children: React.ReactNode;
  title?: string;
  userName?: string;
  role?: AppRole;
}

export function AdminShell({
  children,
  userName = "Staff",
  role,
}: AdminShellProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = React.useState(false);
  const closeBtnRef = React.useRef<HTMLButtonElement | null>(null);

  const initials =
    userName
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "FA";

  const visibleMore = adminNav.filter(
    (item) =>
      (!item.adminOnly || role === "admin") &&
      !adminPrimaryTabs.some((t) => t.href === item.href),
  );

  const activePrimaryIndex = adminPrimaryTabs.findIndex((t) =>
    isAdminActive(pathname, t.href),
  );
  const onMoreRoute = visibleMore.some((m) => isAdminActive(pathname, m.href));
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
    <div className="min-h-screen overflow-x-clip bg-[#FBFDFD] text-[#2F3436] lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:grid-rows-[64px_1fr]">
      {/* Desktop grouped sidebar (>=1024px) */}
      <div className="hidden lg:row-span-2 lg:block">
        <AdminSidebar
          className="sticky top-0 h-screen"
          role={role}
          userName={userName}
        />
      </div>

      {/* Desktop sticky top bar (>=1024px) */}
      <div className="hidden lg:sticky lg:top-0 lg:z-20 lg:flex lg:items-center lg:gap-3 lg:border-b lg:border-[#D4E6E8] lg:bg-white/95 lg:px-8 lg:backdrop-blur-md print:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF6F7] px-3 py-1.5 text-xs font-semibold text-[#1B6670]">
          <Shield className="size-3.5" aria-hidden />
          <span>{FOUZA_HUB_HOSTS.admin}</span>
        </span>
        <div className="flex-1" />
        <Link
          href={routes.admin.notifications}
          aria-label="Notifications"
          className="fouza-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D4E6E8] bg-white text-[#2F3436] hover:bg-[#F2FAFB]"
        >
          <Bell className="size-4" aria-hidden />
        </Link>
        <span className="text-sm font-semibold text-[#2F3436]">{userName}</span>
      </div>

      {/* Mobile sticky top bar (<1024px) */}
      <header className="sticky top-0 z-30 flex min-h-[60px] items-center gap-2.5 border-b border-[#D4E6E8] bg-white/95 px-3 py-1.5 backdrop-blur-md lg:hidden print:hidden">
        <Link
          href={routes.admin.root}
          className="flex min-h-[44px] items-center gap-2.5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={FOUZA_BRAND_MARK_SRC}
            alt="Fouza Physiotherapy"
            className="h-9 w-[29px] shrink-0 object-contain"
          />
          <span className="truncate text-sm font-semibold text-[#2F3436]">
            Admin
          </span>
        </Link>
        <div className="flex-1" />
        <Link
          href={routes.admin.notifications}
          aria-label="Notifications"
          className="fouza-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#D4E6E8] bg-white text-[#2F3436]"
        >
          <Bell className="size-4" aria-hidden />
        </Link>
        <span
          aria-label={`Signed in as ${userName}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1B6670] text-xs font-bold text-white"
        >
          {initials}
        </span>
      </header>

      {/* Main content */}
      <main className="min-w-0 px-3.5 pb-[calc(88px+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:col-start-2 lg:px-8 lg:pb-12 lg:pt-7">
        <div key={pathname} className="fouza-hub-page mx-auto w-full max-w-6xl">
          {pathname === routes.admin.dashboard && (
            <FouzaInstallBanner appName={FOUZA_APP_NAMES.admin} />
          )}
          {children}
        </div>
      </main>

      {/* Mobile fixed bottom tab bar with sliding pill (<1024px) */}
      <nav
        aria-label="Fouza admin tabs"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#D4E6E8] bg-white/95 px-1 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md lg:hidden print:hidden"
      >
        <div className="relative grid grid-cols-5">
          <div
            aria-hidden="true"
            className="fouza-hub-pill pointer-events-none absolute top-1 left-0 flex w-1/5 justify-center"
            style={{ transform: `translateX(${pillIndex * 100}%)` }}
          >
            <div className="h-[30px] w-14 rounded-full bg-[#E1EEF0]" />
          </div>

          {adminPrimaryTabs.map((tab) => {
            const active = !moreOpen && isAdminActive(pathname, tab.href);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMoreOpen(false)}
                className={cn(
                  "fouza-hub-tap relative z-10 flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold",
                  active ? "text-[#1B6670]" : "text-[#54585A]",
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
            aria-controls="fouza-admin-more-sheet"
            onClick={() => setMoreOpen((v) => !v)}
            className={cn(
              "fouza-hub-tap relative z-10 flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold",
              moreOpen || onMoreRoute ? "text-[#1B6670]" : "text-[#54585A]",
            )}
          >
            <MoreHorizontal className="size-5" aria-hidden />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Mobile More bottom sheet (grouped: Practice, Clinical, Site & settings) */}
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
        id="fouza-admin-more-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="More admin navigation"
        className={cn(
          "fouza-hub-sheet fixed inset-x-0 bottom-0 z-[51] max-h-[85vh] overflow-y-auto rounded-t-[22px] bg-white px-4 pb-[calc(18px+env(safe-area-inset-bottom))] pt-2.5 shadow-2xl lg:hidden print:hidden",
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
          <h2 className="text-lg font-bold text-[#2F3436]">More</h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setMoreOpen(false)}
            aria-label="Close menu"
            className="fouza-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#54585A] hover:bg-[#F2FAFB]"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="space-y-1">
          {GROUPS.map((grp) => {
            const items = visibleMore.filter((i) => i.group === grp);
            if (!items.length) return null;
            return (
              <div key={grp}>
                <p className="px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-[#54585A]">
                  {grp}
                </p>
                {items.map((item) => {
                  const active = isAdminActive(pathname, item.href);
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
                          ? "bg-[#E1EEF0] text-[#1B6670]"
                          : "text-[#2F3436] hover:bg-[#F2FAFB]",
                      )}
                    >
                      <Icon className="size-5 text-[#1B6670]" aria-hidden />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
          <hr className="my-2 border-[#D4E6E8]" />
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
