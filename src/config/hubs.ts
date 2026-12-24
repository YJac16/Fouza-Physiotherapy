/**
 * Swappable host, app-name, and booking sign-in constants for Fouza Physiotherapy hubs.
 * No DNS, subdomain, or auth-provider changes are active yet — constants only.
 */
export const FOUZA_HUB_HOSTS = {
  public: "fouzaphysiotherapy.co.za",
  portal: "portal.fouzaphysiotherapy.co.za",
  admin: "admin.fouzaphysiotherapy.co.za",
} as const;

/** Placeholder phone app names (not yet finalized by founder — keep swappable). */
export const FOUZA_APP_NAMES = {
  patient: "Fouza Patients",
  admin: "Fouza Admin",
} as const;

/**
 * Fouza booking sign-in mode (not yet decided by founder — keep swappable).
 * "shared-cookie" = public /book shares session cookie with portal host.
 * "portal-hosted" = booking lives directly on portal host.
 */
export const FOUZA_BOOKING_SIGNIN_MODE: "shared-cookie" | "portal-hosted" =
  "shared-cookie";

/** Clean icon-only Fouza brand mark (no wordmark). */
export const FOUZA_BRAND_MARK_SRC = "/fouza-physiotherapy-logo.png";

export const FOUZA_PATIENT_TABS = [
  "Home",
  "Visits",
  "Exercises",
  "Documents",
  "More",
] as const;

export const FOUZA_ADMIN_TABS = [
  "Today",
  "Schedule",
  "Patients",
  "Billing",
  "More",
] as const;
