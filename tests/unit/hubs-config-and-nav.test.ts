import { describe, expect, it } from "vitest";
import {
  FOUZA_ADMIN_TABS,
  FOUZA_APP_NAMES,
  FOUZA_BOOKING_SIGNIN_MODE,
  FOUZA_BRAND_MARK_SRC,
  FOUZA_HUB_HOSTS,
  FOUZA_PATIENT_TABS,
} from "@/config/hubs";
import { routes } from "@/config/routes";

describe("Fouza hubs config & navigation", () => {
  it("exposes swappable portal and admin host constants", () => {
    expect(FOUZA_HUB_HOSTS.portal).toBe("portal.fouzaphysiotherapy.co.za");
    expect(FOUZA_HUB_HOSTS.admin).toBe("admin.fouzaphysiotherapy.co.za");
    expect(FOUZA_APP_NAMES.patient).toBe("Fouza Patients");
    expect(FOUZA_APP_NAMES.admin).toBe("Fouza Admin");
    expect(["shared-cookie", "portal-hosted"]).toContain(FOUZA_BOOKING_SIGNIN_MODE);
  });

  it("uses the clean icon-only Fouza brand mark", () => {
    expect(FOUZA_BRAND_MARK_SRC).toBe("/fouza-physiotherapy-logo.png");
  });

  it("matches approved mobile bottom tab sets", () => {
    expect(FOUZA_PATIENT_TABS).toEqual(["Home", "Visits", "Exercises", "Documents", "More"]);
    expect(FOUZA_ADMIN_TABS).toEqual(["Today", "Schedule", "Patients", "Billing", "More"]);
  });

  it("builds patient appointment detail routes", () => {
    expect(routes.portal.appointment("appt-123")).toBe("/portal/appointments/appt-123");
  });
});
