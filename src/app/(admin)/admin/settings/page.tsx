import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { pricingNotices } from "@/content/pricing";
import { DEFAULT_BANKING } from "@/features/billing/components/invoice-document";
import { signOutAction } from "@/features/auth";
import { getPracticeSetting } from "@/features/practice/api/settings";
import { AuditLogCard, type AuditLogEntry } from "@/features/practice/components/audit-log-card";
import { ExtendedSettingsForms } from "@/features/practice/components/extended-settings-forms";
import {
  type AdminServiceRow,
  ServicesSettingsCard,
} from "@/features/practice/components/services-settings-card";
import { PracticeSettingsForm } from "@/features/practice/components/settings-form";
import { SettingsTabs } from "@/features/practice/components/settings-tabs";
import { ThemeModeSwitch } from "@/components/shared/theme-mode-switch";
import { PushNotificationsCard } from "@/features/notifications/components/push-notifications-card";
import { listLetterTemplates } from "@/features/clinical-letters/api/letters";
import { LetterTemplateForm } from "@/features/clinical-letters/components/letter-template-form";
import { canAuthorClinicalLetters } from "@/features/clinical-letters/lib/auth";
import { getSessionProfile } from "@/lib/auth/guards";
import { getResolvedSiteConfig } from "@/lib/site/resolved-config";
import { createClient } from "@/lib/supabase/server";
import type { ClinicalLetterType } from "@/features/clinical-letters/types/letter";

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback: number) {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function asBoolean(value: unknown, fallback: boolean) {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

export default async function AdminSettingsPage() {
  const profile = await getSessionProfile();
  const isAdmin = profile?.role === "admin";
  const supabase = await createClient();

  const [
    practiceName,
    contactEmail,
    contactPhone,
    bankName,
    accountName,
    accountNumber,
    branchCode,
    accountType,
    proofEmail,
    practiceNumber,
    ptNumber,
    vatNumber,
    vatRegistered,
    bufferMinutes,
    holdMinutes,
    consentHoldMinutes,
    minLeadHours,
    maxHorizonDays,
    remindersEnabled,
    reminderHoursBefore,
    confirmationsEnabled,
    onlineBookingEnabled,
    newPatientBookingEnabled,
    resolvedConfig,
    templatesResult,
    servicesResult,
    auditResult,
  ] = await Promise.all([
    getPracticeSetting("practice_name"),
    getPracticeSetting("contact_email"),
    getPracticeSetting("contact_phone"),
    getPracticeSetting("banking.bank_name"),
    getPracticeSetting("banking.account_name"),
    getPracticeSetting("banking.account_number"),
    getPracticeSetting("banking.branch_code"),
    getPracticeSetting("banking.account_type"),
    getPracticeSetting("banking.proof_email"),
    getPracticeSetting("practice.number"),
    getPracticeSetting("practice.pt_number"),
    getPracticeSetting("practice.vat_number"),
    getPracticeSetting("practice.vat_registered"),
    getPracticeSetting("booking.buffer_minutes"),
    getPracticeSetting("booking.hold_minutes"),
    getPracticeSetting("booking.consent_hold_minutes"),
    getPracticeSetting("booking.min_lead_hours"),
    getPracticeSetting("booking.max_horizon_days"),
    getPracticeSetting("notifications.reminders_enabled"),
    getPracticeSetting("notifications.reminder_hours_before"),
    getPracticeSetting("notifications.confirmations_enabled"),
    getPracticeSetting("booking.online_enabled"),
    getPracticeSetting("booking.new_patient_online_enabled"),
    getResolvedSiteConfig(),
    listLetterTemplates(),
    supabase
      .from("services")
      .select("id, name, slug, description, duration_minutes, price_cents, is_bookable_online, is_active")
      .order("price_cents", { ascending: true }),
    isAdmin
      ? supabase
          .from("audit_logs")
          .select("id, action, entity_type, entity_id, created_at, profiles(full_name)")
          .order("created_at", { ascending: false })
          .limit(50)
      : Promise.resolve({ data: null }),
  ]);

  const canAuthor = profile ? canAuthorClinicalLetters(profile.role) : false;
  const services: AdminServiceRow[] = (servicesResult.data ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    slug: s.slug,
    description: s.description,
    duration_minutes: s.duration_minutes,
    price_cents: s.price_cents,
    is_bookable_online: Boolean(s.is_bookable_online),
    is_active: Boolean(s.is_active),
  }));

  const auditEntries: AuditLogEntry[] = (auditResult.data ?? []).map((row) => {
    const actor = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    return {
      id: row.id,
      action: row.action,
      entity_type: row.entity_type,
      entity_id: row.entity_id,
      created_at: row.created_at,
      actor_name: (actor as { full_name?: string | null } | null)?.full_name ?? null,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Customisation, booking switches, appearance, services, and practice details.
        </p>
      </div>

      <SettingsTabs
        tabs={[
          {
            id: "customisation",
            label: "Customisation",
            content: (
              <ExtendedSettingsForms
                defaults={{
                  practiceNumber: asString(practiceNumber, siteConfig.founder.practiceNumber),
                  ptNumber: asString(ptNumber, ""),
                  vatNumber: asString(vatNumber, ""),
                  notVatRegistered: !asBoolean(vatRegistered, Boolean(asString(vatNumber, ""))),
                  bufferMinutes: asNumber(bufferMinutes, 0),
                  holdMinutes: asNumber(holdMinutes, 10),
                  consentHoldMinutes: asNumber(consentHoldMinutes, 30),
                  minLeadHours: asNumber(minLeadHours, 0),
                  maxHorizonDays: asNumber(maxHorizonDays, 90),
                  hoursSummary: resolvedConfig.hoursSummary,
                  hours: resolvedConfig.hours,
                  remindersEnabled: asBoolean(remindersEnabled, true),
                  reminderHoursBefore: asNumber(reminderHoursBefore, 36),
                  confirmationsEnabled: asBoolean(confirmationsEnabled, true),
                  address: resolvedConfig.address,
                  whatsapp: resolvedConfig.whatsapp,
                  instagramUrl: resolvedConfig.social.instagram,
                  facebookUrl: resolvedConfig.social.facebook,
                  googleReviewUrl: resolvedConfig.social.google,
                  cancellationNotice: resolvedConfig.cancellationPolicy || pricingNotices.cancellation,
                  onlineBookingEnabled: asBoolean(onlineBookingEnabled, true),
                  newPatientBookingEnabled: asBoolean(newPatientBookingEnabled, true),
                }}
              />
            ),
          },
          {
            id: "appearance",
            label: "Appearance",
            content: (
              <Card>
                <CardHeader>
                  <CardTitle className="text-h5">Light / Dark / System</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Choose how Fouza Admin looks on this device. The same choice applies on the public site and patient portal.
                  </p>
                  <ThemeModeSwitch />
                </CardContent>
              </Card>
            ),
          },
          {
            id: "push",
            label: "Push alerts",
            content: <PushNotificationsCard />,
          },
          {
            id: "services",
            label: "Services",
            content: <ServicesSettingsCard services={services} />,
          },
          {
            id: "practice",
            label: "Practice",
            content: (
              <PracticeSettingsForm
                defaults={{
                  practiceName: asString(practiceName, siteConfig.practiceName),
                  contactEmail: asString(contactEmail, siteConfig.email),
                  contactPhone: asString(contactPhone, siteConfig.phoneDisplay),
                  bankName: asString(bankName, DEFAULT_BANKING.bankName),
                  accountName: asString(accountName, DEFAULT_BANKING.accountName),
                  accountNumber: asString(accountNumber, DEFAULT_BANKING.accountNumber),
                  branchCode: asString(branchCode, DEFAULT_BANKING.branchCode),
                  accountType: asString(accountType, DEFAULT_BANKING.accountType),
                  proofEmail: asString(proofEmail, DEFAULT_BANKING.proofEmail),
                }}
              />
            ),
          },
          ...(canAuthor
            ? [
                {
                  id: "letters",
                  label: "Letters",
                  content: (
                    <section className="space-y-4">
                      <div>
                        <h2 className="font-display text-xl font-semibold">Letter templates</h2>
                        <p className="text-sm text-muted-foreground">
                          Default wording for new proof of attendance and referral letters. Each letter can still be
                          edited before it is signed.
                        </p>
                      </div>
                      {(templatesResult.data ?? []).map((template) => (
                        <LetterTemplateForm
                          key={template.letter_type}
                          letterType={template.letter_type as ClinicalLetterType}
                          defaults={{
                            title: template.title,
                            body: template.body,
                            physiotherapistName: template.physiotherapist_name,
                            qualifications: template.qualifications,
                            contact: template.contact,
                          }}
                        />
                      ))}
                    </section>
                  ),
                },
              ]
            : []),
          ...(isAdmin
            ? [{ id: "audit", label: "Audit log", content: <AuditLogCard entries={auditEntries} /> }]
            : []),
          {
            id: "account",
            label: "Account",
            content: (
              <Card>
                <CardHeader>
                  <CardTitle className="text-h5">Account</CardTitle>
                </CardHeader>
                <CardContent>
                  <form action={signOutAction}>
                    <Button type="submit" variant="outline">
                      <LogOut className="size-4" aria-hidden />
                      Sign out
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ),
          },
        ]}
      />
    </div>
  );
}
