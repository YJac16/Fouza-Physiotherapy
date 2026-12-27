"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";

export type ServiceActionState = { error?: string; success?: string };

function toSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function saveServiceAction(
  _prev: ServiceActionState,
  formData: FormData,
): Promise<ServiceActionState> {
  const profile = await requireAdmin();
  const id = formData.get("id")?.toString().trim() ?? "";
  const name = formData.get("name")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() || null;
  const durationMinutes = Math.round(Number(formData.get("durationMinutes")));
  const priceRands = Number(formData.get("priceRands"));
  const isBookableOnline = formData.get("isBookableOnline") === "true";
  const isActive = formData.get("isActive") === "true";

  if (!id || !name) return { error: "Service name is required." };
  if (!Number.isFinite(durationMinutes) || durationMinutes < 10 || durationMinutes > 240) {
    return { error: "Duration must be between 10 and 240 minutes." };
  }
  if (!Number.isFinite(priceRands) || priceRands < 0 || priceRands > 50000) {
    return { error: "Fee must be a valid amount in Rands." };
  }

  const priceCents = Math.round(priceRands * 100);
  const supabase = await createClient();

  const { error } = await supabase
    .from("services")
    .update({
      name,
      description,
      duration_minutes: durationMinutes,
      price_cents: priceCents,
      is_bookable_online: isBookableOnline,
      is_active: isActive,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "service.update",
    entity_type: "service",
    entity_id: id,
    meta: { name, durationMinutes, priceCents, isBookableOnline, isActive },
  });

  revalidatePath("/pricing");
  revalidatePath("/book");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/billing/new");
  return { success: `Saved "${name}"` };
}

export async function createServiceAction(
  _prev: ServiceActionState,
  formData: FormData,
): Promise<ServiceActionState> {
  const profile = await requireAdmin();
  const name = formData.get("name")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() || null;
  const durationMinutes = Math.round(Number(formData.get("durationMinutes") ?? 60));
  const priceRands = Number(formData.get("priceRands") ?? 0);
  const isBookableOnline = formData.get("isBookableOnline") === "true";

  if (!name) return { error: "Service name is required." };
  const slug = toSlug(formData.get("slug")?.toString() || name);
  if (!slug) return { error: "A valid service slug is required." };
  if (!Number.isFinite(durationMinutes) || durationMinutes < 10 || durationMinutes > 240) {
    return { error: "Duration must be between 10 and 240 minutes." };
  }
  if (!Number.isFinite(priceRands) || priceRands < 0 || priceRands > 50000) {
    return { error: "Fee must be a valid amount in Rands." };
  }

  const priceCents = Math.round(priceRands * 100);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("services")
    .insert({
      name,
      slug,
      description,
      duration_minutes: durationMinutes,
      price_cents: priceCents,
      currency: "ZAR",
      is_bookable_online: isBookableOnline,
      is_active: true,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "service.create",
    entity_type: "service",
    entity_id: data.id,
    meta: { name, slug, durationMinutes, priceCents, isBookableOnline },
  });

  revalidatePath("/pricing");
  revalidatePath("/book");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/billing/new");
  return { success: `Added "${name}"` };
}
