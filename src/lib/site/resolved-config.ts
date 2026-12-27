import { getPracticeSetting } from "@/features/practice/api/settings";
import { siteConfig } from "@/config/site";
import { pricingNotices } from "@/content/pricing";

export type OpeningHourRow = {
  day: string;
  opens: string | null;
  closes: string | null;
};

function asNonEmptyString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function parseHoursJson(value: unknown): readonly OpeningHourRow[] {
  if (!value) return siteConfig.hours;
  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    if (!Array.isArray(parsed) || parsed.length !== 7) return siteConfig.hours;
    return parsed.map((row, idx) => {
      const fallback = siteConfig.hours[idx];
      const obj = (row ?? {}) as Record<string, unknown>;
      return {
        day: typeof obj.day === "string" && obj.day.trim() ? obj.day.trim() : (fallback?.day ?? "Day"),
        opens: typeof obj.opens === "string" && obj.opens.trim() ? obj.opens.trim() : null,
        closes: typeof obj.closes === "string" && obj.closes.trim() ? obj.closes.trim() : null,
      };
    });
  } catch {
    return siteConfig.hours;
  }
}

function normalizeWhatsappDigits(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

/**
 * Merge DB practice_settings overrides onto static siteConfig for marketing surfaces.
 */
export async function getResolvedSiteConfig() {
  const [
    name,
    email,
    phone,
    address,
    whatsapp,
    instagram,
    facebook,
    googleReviewUrl,
    hoursSummary,
    hoursJson,
    cancellationNotice,
  ] = await Promise.all([
    getPracticeSetting("practice_name"),
    getPracticeSetting("contact_email"),
    getPracticeSetting("contact_phone"),
    getPracticeSetting("practice.address"),
    getPracticeSetting("practice.whatsapp"),
    getPracticeSetting("practice.instagram_url"),
    getPracticeSetting("practice.facebook_url"),
    getPracticeSetting("practice.google_review_url"),
    getPracticeSetting("practice.hours_summary"),
    getPracticeSetting("practice.hours_json"),
    getPracticeSetting("policy.cancellation_notice"),
  ]);

  const whatsappDigits =
    typeof whatsapp === "string" && normalizeWhatsappDigits(whatsapp)
      ? normalizeWhatsappDigits(whatsapp)
      : siteConfig.whatsapp;

  return {
    ...siteConfig,
    practiceName: asNonEmptyString(name, siteConfig.practiceName),
    email: asNonEmptyString(email, siteConfig.email),
    phone: asNonEmptyString(phone, siteConfig.phone),
    phoneDisplay: asNonEmptyString(phone, siteConfig.phoneDisplay),
    address: asNonEmptyString(address, siteConfig.address),
    whatsapp: whatsappDigits,
    whatsappUrl: `https://wa.me/${whatsappDigits}`,
    social: {
      instagram: asNonEmptyString(instagram, siteConfig.social.instagram),
      facebook: asNonEmptyString(facebook, siteConfig.social.facebook),
      google: asNonEmptyString(googleReviewUrl, siteConfig.social.google),
    },
    hours: parseHoursJson(hoursJson),
    hoursSummary: asNonEmptyString(hoursSummary, siteConfig.hoursSummary),
    cancellationPolicy: asNonEmptyString(cancellationNotice, pricingNotices.cancellation),
  };
}
