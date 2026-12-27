"use server";

import { requireStaff } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export type AdminNotificationItem = {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  isRead: boolean;
  createdAt: string;
};

export type AdminNotificationFeed = {
  items: AdminNotificationItem[];
  unread: number;
  ready: boolean;
};

/** Staff inbox for the signed-in profile only. Missing table degrades to empty. */
export async function listAdminNotificationsAction(): Promise<AdminNotificationFeed> {
  const profile = await requireStaff();
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("notifications")
      .select("id, title, body, href, is_read, created_at")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(12);
    if (error) return { items: [], unread: 0, ready: false };
    const items = (data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      href: row.href,
      isRead: Boolean(row.is_read),
      createdAt: row.created_at,
    }));
    return {
      items,
      unread: items.filter((item) => !item.isRead).length,
      ready: true,
    };
  } catch {
    return { items: [], unread: 0, ready: false };
  }
}

export async function markAdminNotificationReadAction(id: string) {
  const profile = await requireStaff();
  if (!id) return { ok: false };
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id)
      .eq("profile_id", profile.id);
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}

export async function markAllAdminNotificationsReadAction() {
  const profile = await requireStaff();
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("profile_id", profile.id)
      .eq("is_read", false);
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}
