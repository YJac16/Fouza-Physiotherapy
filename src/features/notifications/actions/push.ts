"use server";

import { dispatchAdminPush, readVapidConfig } from "@/lib/push/admin-push";
import { requireStaff } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export type PushSaveResult = { ok: boolean; reason?: string };

function missingTable(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    msg.includes("admin_push_subscriptions") ||
    msg.includes("schema cache")
  );
}

export async function saveAdminPushSubscriptionAction(input: {
  endpoint: string;
  p256dh: string;
  auth: string;
}): Promise<PushSaveResult> {
  const profile = await requireStaff();
  const endpoint = input.endpoint?.trim() ?? "";
  if (!endpoint.startsWith("https://") || endpoint.length > 2048) {
    return { ok: false, reason: "invalid_subscription" };
  }
  if (!input.p256dh || !input.auth) return { ok: false, reason: "invalid_subscription" };

  try {
    const supabase = await createClient();
    const client = supabase as unknown as {
      from: (table: string) => {
        upsert: (
          row: Record<string, unknown>,
          opts: { onConflict: string },
        ) => Promise<{ error: { code?: string; message?: string } | null }>;
      };
    };
    const { error } = await client.from("admin_push_subscriptions").upsert(
      {
        profile_id: profile.id,
        endpoint,
        p256dh: input.p256dh.slice(0, 256),
        auth: input.auth.slice(0, 256),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "endpoint" },
    );
    if (error) {
      return { ok: false, reason: missingTable(error) ? "not_migrated" : "save_failed" };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "not_migrated" };
  }
}

export async function removeAdminPushSubscriptionAction(endpoint: string): Promise<PushSaveResult> {
  const profile = await requireStaff();
  try {
    const supabase = await createClient();
    const client = supabase as unknown as {
      from: (table: string) => {
        delete: () => {
          eq: (col: string, val: string) => {
            eq: (col: string, val: string) => Promise<{ error: { code?: string; message?: string } | null }>;
          };
        };
      };
    };
    const { error } = await client
      .from("admin_push_subscriptions")
      .delete()
      .eq("profile_id", profile.id)
      .eq("endpoint", endpoint);
    if (error) return { ok: false, reason: missingTable(error) ? "not_migrated" : "save_failed" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "not_migrated" };
  }
}

export type PushTestResult = { ok: boolean; message: string };

/** Staff-only test alert to the signed-in staff member's own subscribed devices. */
export async function sendTestAdminPushAction(): Promise<PushTestResult> {
  const profile = await requireStaff();
  if (!readVapidConfig()) {
    return {
      ok: false,
      message: "VAPID keys are not set yet, so a test alert cannot be sent.",
    };
  }
  const result = await dispatchAdminPush("test", { profileId: profile.id });
  if (result.skipped === "missing_vapid") {
    return { ok: false, message: "VAPID keys are not set yet, so a test alert cannot be sent." };
  }
  if (result.skipped === "not_migrated" || result.skipped === "unconfigured") {
    return {
      ok: false,
      message: "The push subscriptions table is not on the database yet, so no test alert was sent.",
    };
  }
  if (result.skipped === "no_subscriptions") {
    return {
      ok: false,
      message: "This account has no subscribed device yet. Turn on push alerts on this device first.",
    };
  }
  if (result.sent > 0) {
    return { ok: true, message: "Test alert sent to your subscribed device(s)." };
  }
  return { ok: false, message: "The test alert could not be delivered to a subscribed device." };
}
