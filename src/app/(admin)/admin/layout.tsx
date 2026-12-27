import { AdminServiceWorker } from "@/components/admin/admin-service-worker";
import { AdminShell } from "@/components/layout/admin-shell";
import { requireStaff } from "@/lib/auth/guards";
import { routes } from "@/config/routes";
import { headers } from "next/headers";
import type { Metadata } from "next";

/**
 * Only the admin portal (never the public website) advertises itself as an
 * installable web app. Applies to /admin/login and every admin page.
 */
export const metadata: Metadata = {
  manifest: "/manifests/admin.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Fouza Admin",
    statusBarStyle: "default",
  },
  robots: { index: false, follow: false },
};

/** Next.js renders appleWebApp.capable as "mobile-web-app-capable"; keep the legacy Apple tag too. */
function AppleCapableMeta() {
  return <meta name="apple-mobile-web-app-capable" content="yes" />;
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // /admin/login lives under this layout but must render signed out, without the admin shell.
  const pathname = (await headers()).get("x-fouza-pathname") ?? "";
  if (pathname === routes.admin.login) {
    return (
      <>
        <AppleCapableMeta />
        <AdminServiceWorker />
        {children}
      </>
    );
  }

  const profile = await requireStaff();
  const userName = profile.full_name ?? profile.email;

  return (
    <>
      <AppleCapableMeta />
      <AdminServiceWorker />
      <AdminShell userName={userName} role={profile.role}>
        {children}
      </AdminShell>
    </>
  );
}
