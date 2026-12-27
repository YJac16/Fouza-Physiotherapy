"use server";

import { revalidatePath } from "next/cache";

import { setPracticeSetting } from "@/features/practice/api/settings";
import { requireAdmin } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export type SettingsActionState = { error?: string; success?: string };

async function saveKeys(entries: Array<[string, unknown]>) {
  const results = await Promise.all(entries.map(([key, value]) => setPracticeSetting(key, value)));
  const failed = results.find((r) => r.error);
  return failed?.error?.message ?? null;
}

async function recordSettingsAudit(actorId: string, section: string, keys: string[]) {
  try {
    const supabase = await createClient();
    await supabase.from("audit_logs").insert({
      actor_id: actorId,
      action: `settings.${section}.update`,
      entity_type: "practice_settings",
      meta: { section, keys },
    });
  } catch {
    // Non-fatal
  }
}

function clampInt(raw: FormDataEntryValue | null, min: number, max: number, fallback: number) {
  const n = Math.round(Number(raw));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export async function savePracticeSettingsAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const profile = await requireAdmin();
  const section = formData.get("section")?.toString() || "all";

  if (section === "banking") {
    if (formData.get("confirmBanking") !== "true") {
      return { error: "Tick the confirmation box before saving banking details." };
    }
    const entries: Array<[string, unknown]> = [
      ["banking.bank_name", formData.get("bankName")?.toString() ?? ""],
      ["banking.account_name", formData.get("accountName")?.toString() ?? ""],
      ["banking.account_number", formData.get("accountNumber")?.toString() ?? ""],
      ["banking.branch_code", formData.get("branchCode")?.toString() ?? ""],
      ["banking.account_type", formData.get("accountType")?.toString() ?? ""],
      ["banking.proof_email", formData.get("proofEmail")?.toString() ?? ""],
    ];
    const error = await saveKeys(entries);
    if (error) return { error };
    await recordSettingsAudit(profile.id, "banking", entries.map(([k]) => k));
    revalidatePath("/admin/settings");
    revalidatePath("/admin/billing");
    return { success: "Banking details saved" };
  }

  if (section === "invoice_ids") {
    const notVatRegistered = formData.get("notVatRegistered") === "true";
    const entries: Array<[string, unknown]> = [
      ["practice.number", formData.get("practiceNumber")?.toString().trim() ?? ""],
      ["practice.pt_number", formData.get("ptNumber")?.toString().trim() ?? ""],
      ["practice.vat_registered", notVatRegistered ? "false" : "true"],
      [
        "practice.vat_number",
        notVatRegistered ? "" : (formData.get("vatNumber")?.toString().trim() ?? ""),
      ],
    ];
    const error = await saveKeys(entries);
    if (error) return { error };
    await recordSettingsAudit(profile.id, "invoice_ids", entries.map(([k]) => k));
    revalidatePath("/admin/settings");
    revalidatePath("/admin/billing");
    return { success: "Invoice registration identifiers saved" };
  }

  if (section === "booking_rules") {
    const bufferMinutes = clampInt(formData.get("bufferMinutes"), 0, 120, 0);
    const holdMinutes = clampInt(formData.get("holdMinutes"), 5, 60, 10);
    const consentHoldMinutes = clampInt(formData.get("consentHoldMinutes"), 10, 120, 30);
    const minLeadHours = clampInt(formData.get("minLeadHours"), 0, 168, 0);
    const maxHorizonDays = clampInt(formData.get("maxHorizonDays"), 7, 365, 90);

    const entries: Array<[string, unknown]> = [
      ["booking.buffer_minutes", bufferMinutes],
      ["booking.hold_minutes", holdMinutes],
      ["booking.consent_hold_minutes", consentHoldMinutes],
      ["booking.min_lead_hours", minLeadHours],
      ["booking.max_horizon_days", maxHorizonDays],
    ];
    const error = await saveKeys(entries);
    if (error) return { error };
    await recordSettingsAudit(profile.id, "booking_rules", entries.map(([k]) => k));
    revalidatePath("/admin/settings");
    revalidatePath("/book");
    return { success: "Booking rules saved" };
  }

  if (section === "opening_hours") {
    const days = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];
    const hours = days.map((day) => {
      const closed = formData.get(`closed_${day}`) === "true";
      const opens = formData.get(`opens_${day}`)?.toString().trim() || null;
      const closes = formData.get(`closes_${day}`)?.toString().trim() || null;
      return {
        day,
        opens: closed ? null : opens,
        closes: closed ? null : closes,
      };
    });
    const hoursSummary = formData.get("hoursSummary")?.toString().trim() ?? "";

    const entries: Array<[string, unknown]> = [
      ["practice.hours_summary", hoursSummary],
      ["practice.hours_json", JSON.stringify(hours)],
    ];
    const error = await saveKeys(entries);
    if (error) return { error };
    await recordSettingsAudit(profile.id, "opening_hours", entries.map(([k]) => k));
    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/admin/settings");
    return { success: "Public opening hours saved" };
  }

  if (section === "booking_access") {
    const onlineBookingEnabled = formData.get("onlineBookingEnabled") === "true";
    const newPatientBookingEnabled = formData.get("newPatientBookingEnabled") === "true";
    const entries: Array<[string, unknown]> = [
      ["booking.online_enabled", onlineBookingEnabled ? "true" : "false"],
      ["booking.new_patient_online_enabled", newPatientBookingEnabled ? "true" : "false"],
    ];
    const error = await saveKeys(entries);
    if (error) return { error };
    await recordSettingsAudit(profile.id, "booking_access", entries.map(([k]) => k));
    revalidatePath("/admin/settings");
    revalidatePath("/book");
    return { success: "Booking switches saved" };
  }

  if (section === "notifications") {
    const remindersEnabled = formData.get("remindersEnabled") === "true";
    const confirmationsEnabled = formData.get("confirmationsEnabled") === "true";
    const reminderHoursBefore = clampInt(formData.get("reminderHoursBefore"), 6, 168, 36);

    const entries: Array<[string, unknown]> = [
      ["notifications.reminders_enabled", remindersEnabled ? "true" : "false"],
      ["notifications.reminder_hours_before", reminderHoursBefore],
      ["notifications.confirmations_enabled", confirmationsEnabled ? "true" : "false"],
    ];
    const error = await saveKeys(entries);
    if (error) return { error };
    await recordSettingsAudit(profile.id, "notifications", entries.map(([k]) => k));
    revalidatePath("/admin/settings");
    return { success: "Email notification preferences saved" };
  }

  if (section === "contact_social") {
    const entries: Array<[string, unknown]> = [
      ["practice.address", formData.get("address")?.toString().trim() ?? ""],
      ["practice.whatsapp", formData.get("whatsapp")?.toString().trim() ?? ""],
      ["practice.instagram_url", formData.get("instagramUrl")?.toString().trim() ?? ""],
      ["practice.facebook_url", formData.get("facebookUrl")?.toString().trim() ?? ""],
      ["practice.google_review_url", formData.get("googleReviewUrl")?.toString().trim() ?? ""],
    ];
    const error = await saveKeys(entries);
    if (error) return { error };
    await recordSettingsAudit(profile.id, "contact_social", entries.map(([k]) => k));
    revalidatePath("/");
    revalidatePath("/contact");
    revalidatePath("/admin/settings");
    return { success: "Address, WhatsApp & social links saved" };
  }

  if (section === "policies") {
    const notice = formData.get("cancellationNotice")?.toString().trim() ?? "";
    const entries: Array<[string, unknown]> = [["policy.cancellation_notice", notice]];
    const error = await saveKeys(entries);
    if (error) return { error };
    await recordSettingsAudit(profile.id, "policies", entries.map(([k]) => k));
    revalidatePath("/pricing");
    revalidatePath("/book");
    revalidatePath("/admin/settings");
    return { success: "Cancellation policy wording saved" };
  }

  const entries: Array<[string, unknown]> = [
    ["practice_name", formData.get("practiceName")?.toString() ?? ""],
    ["contact_email", formData.get("contactEmail")?.toString() ?? ""],
    ["contact_phone", formData.get("contactPhone")?.toString() ?? ""],
  ];
  const error = await saveKeys(entries);
  if (error) return { error };

  await recordSettingsAudit(profile.id, "practice", entries.map(([k]) => k));
  revalidatePath("/");
  revalidatePath("/admin/settings");
  return { success: "Practice details saved" };
}
