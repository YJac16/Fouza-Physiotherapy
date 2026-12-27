import { type NextRequest, NextResponse } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";
import type { AppRole } from "@/types/auth";

/**
 * Route protection matrix
 * -----------------------
 * /admin/*   → authenticated + role in (admin, practitioner, receptionist)
 * /portal/*  → authenticated + patient or staff
 * Auth pages → redirect to role home if already authenticated
 *
 * Signed-out visitors to /portal/* are sent to the patient login (/portal/login)
 * and signed-out visitors to /admin/* to the staff login (/admin/login), so each
 * installed portal web app (scope /portal or /admin) stays on its own login.
 * The shared /login page still works for both.
 *
 * Public: marketing, booking, blog, auth callback
 */

const ADMIN_ROLES: AppRole[] = ["admin", "practitioner", "receptionist"];

const protectedAdminPrefix = "/admin";
const protectedPortalPrefix = "/portal";
const patientLoginPath = "/portal/login";
const adminLoginPath = "/admin/login";
const authPages = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  patientLoginPath,
  adminLoginPath,
];

function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      !url.includes("your-project") &&
      key !== "your-anon-key",
  );
}

function homeForRole(role: AppRole) {
  if (ADMIN_ROLES.includes(role)) return "/admin";
  return "/portal";
}

function isUnder(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

const PATHNAME_HEADER = "x-fouza-pathname";

export async function middleware(request: NextRequest) {
  // Expose the request path to server layouts (used to render /portal/login and
  // /admin/login signed out inside their portal layouts). Always overwrite so a
  // client cannot spoof it.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(PATHNAME_HEADER, request.nextUrl.pathname);

  if (!isSupabaseConfigured()) {
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  request.headers.set(PATHNAME_HEADER, request.nextUrl.pathname);

  const { user, supabaseResponse, supabase } = await updateSession(request);
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/sw.js") {
    return supabaseResponse;
  }

  const isPatientLogin = isUnder(pathname, patientLoginPath);
  const isAdminLogin = isUnder(pathname, adminLoginPath);
  const isAdminRoute = isUnder(pathname, protectedAdminPrefix) && !isAdminLogin;
  const isPortalRoute = isUnder(pathname, protectedPortalPrefix) && !isPatientLogin;
  const isAuthPage = authPages.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  if (!user && (isAdminRoute || isPortalRoute)) {
    const url = request.nextUrl.clone();
    url.pathname = isAdminRoute ? adminLoginPath : patientLoginPath;
    url.search = "";
    url.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(url);
  }

  if (user && isAuthPage) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    const role = (profile?.role ?? "patient") as AppRole;
    const url = request.nextUrl.clone();
    const redirectTo = request.nextUrl.searchParams.get("redirectTo");
    if (redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")) {
      // Preserve query string on absolute app paths (e.g. /portal/forms?returnTo=...)
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }
    url.pathname = homeForRole(role);
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (user && (isAdminRoute || isPortalRoute)) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const role = (profile?.role ?? "patient") as AppRole;

    if (isAdminRoute && !ADMIN_ROLES.includes(role)) {
      const url = request.nextUrl.clone();
      url.pathname = "/portal";
      return NextResponse.redirect(url);
    }

    if (isPortalRoute && role !== "patient" && !ADMIN_ROLES.includes(role)) {
      const url = request.nextUrl.clone();
      url.pathname = patientLoginPath;
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
