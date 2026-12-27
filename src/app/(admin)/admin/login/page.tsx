import Link from "next/link";
import type { Metadata } from "next";

import { ThemeModeSwitch } from "@/components/shared/theme-mode-switch";
import { LoginForm } from "@/features/auth";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Staff sign in",
  description: "Sign in to the Fouza Physiotherapy practice dashboard.",
  path: "/admin/login",
  noIndex: true,
});

/**
 * Staff login. Lives under /admin so the installed
 * admin web app (scope "/admin") stays inside its own window when a
 * signed-out user is sent to sign in.
 */
export default async function AdminPortalLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const { redirectTo } = await searchParams;
  const safeRedirect =
    redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
      ? redirectTo
      : undefined;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-clinic-mist px-4 py-10">
      <div className="absolute right-3 top-3 sm:right-6 sm:top-6">
        <ThemeModeSwitch />
      </div>
      <Link
        href={routes.marketing.home}
        className="mb-6 font-display text-lg font-semibold tracking-tight text-foreground transition-colors hover:text-primary"
      >
        {siteConfig.name}
      </Link>
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-soft sm:p-8">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Practice dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Staff sign in to manage the practice.
          </p>
          <div className="mt-6">
            <LoginForm redirectTo={safeRedirect} />
          </div>
        </div>
      </div>
    </div>
  );
}
