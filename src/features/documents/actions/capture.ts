"use server";

import { revalidatePath } from "next/cache";

import { requireStaff } from "@/lib/auth/guards";
import { createServiceClient } from "@/lib/supabase/admin";
import { patientDocPath } from "@/lib/supabase/storage";

export type CaptureActionState = { error?: string; success?: string };

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
]);

function safeName(name: string, fallback: string) {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 80);
  return cleaned || fallback;
}

/** Store a staff photo or voice note in the private patient-documents bucket. */
export async function uploadCapturedMediaAction(
  _prev: CaptureActionState,
  formData: FormData,
): Promise<CaptureActionState> {
  const profile = await requireStaff();
  const patientId = formData.get("patientId")?.toString() ?? "";
  const title = formData.get("title")?.toString().trim() || "Captured attachment";
  const file = formData.get("file");

  if (!/^[0-9a-f-]{36}$/i.test(patientId)) return { error: "Choose a patient first." };
  if (!(file instanceof File) || file.size < 1) return { error: "Take a photo or record a voice note first." };
  if (file.size > 4_500_000) return { error: "That file is larger than 4.5 MB. Try a shorter recording or a smaller photo." };

  const mime = (file.type || "application/octet-stream").split(";")[0] ?? "";
  if (!ALLOWED.has(mime)) return { error: "Only photos and voice recordings can be attached here." };

  const filename = safeName(file.name, mime.startsWith("audio/") ? "voice-note.webm" : "photo.jpg");
  const path = patientDocPath(patientId, filename);

  try {
    const admin = createServiceClient();
    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await admin.storage
      .from("patient-documents")
      .upload(path, buffer, { contentType: mime, upsert: false });
    if (uploadError) return { error: "Could not store the attachment in private storage." };

    const { error } = await admin.from("documents").insert({
      patient_id: patientId,
      uploaded_by: profile.id,
      title,
      doc_type: mime.startsWith("audio/") ? "voice-note" : "photo",
      storage_path: path,
      mime_type: mime,
      size_bytes: file.size,
      is_patient_visible: false,
    });
    if (error) return { error: error.message };
  } catch {
    return { error: "Could not store the attachment." };
  }

  revalidatePath("/admin/documents");
  return { success: "Attachment saved to private practice storage." };
}
