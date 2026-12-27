import { PortalShell } from "@/components/layout/portal-shell";
import { getPortalView } from "@/features/patients/api/patients";
import { isStaffRole, requireUser } from "@/lib/auth/guards";
import { routes } from "@/config/routes";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";

/**
 * Only the patient portal (never the public website) advertises itself as an
 * installable web app. Applies to /portal/login and every portal page.
 */
export const metadata: Metadata = {
  manifest: "/manifests/patient.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Fouza Patient",
    statusBarStyle: "default",
  },
  robots: { index: false, follow: false },
};

/** Next.js renders appleWebApp.capable as "mobile-web-app-capable"; keep the legacy Apple tag too. */
function AppleCapableMeta() {
  return <meta name="apple-mobile-web-app-capable" content="yes" />;
}

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  // /portal/login lives under this layout but must render signed out, without the portal shell.
  const pathname = (await headers()).get("x-fouza-pathname") ?? "";
  if (pathname === routes.portal.login) {
    return (
      <>
        <AppleCapableMeta />
        {children}
      </>
    );
  }

  const profile = await requireUser();
  if (isStaffRole(profile.role)) {
    redirect(routes.admin.root);
  }
  const { patients, selected } = await getPortalView();
  const userName = profile.full_name ?? profile.email;

  return (
    <>
      <AppleCapableMeta />
      <PortalShell
        userName={userName}
        patients={patients}
        selectedPatientId={selected?.id ?? null}
      >
        {children}
      </PortalShell>
    </>
  );
}
