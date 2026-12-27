"use client";

import { Camera, Mic, Square } from "lucide-react";
import * as React from "react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type CaptureActionState,
  uploadCapturedMediaAction,
} from "@/features/documents/actions/capture";

const initial: CaptureActionState = {};

function permissionMessage(err: unknown, kind: "camera" | "microphone") {
  const name = err && typeof err === "object" && "name" in err ? String((err as { name: string }).name) : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return `${kind === "camera" ? "Camera" : "Microphone"} permission was denied. Allow it in the browser settings and try again.`;
  }
  if (name === "NotFoundError") {
    return `No ${kind} was found on this device.`;
  }
  return `Could not open the ${kind}. You can still choose a file from this device.`;
}

export function MediaCaptureCard({
  patients,
}: {
  patients: { id: string; label: string }[];
}) {
  const [state, action, pending] = useActionState(uploadCapturedMediaAction, initial);
  const [patientId, setPatientId] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [recording, setRecording] = React.useState(false);
  const recorderRef = React.useRef<MediaRecorder | null>(null);
  const chunksRef = React.useRef<Blob[]>([]);
  const streamRef = React.useRef<MediaStream | null>(null);
  const photoRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function applyFile(next: File) {
    setFile(next);
    setError(null);
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(next);
    });
  }

  async function startRecording() {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Voice recording is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime });
        applyFile(new File([blob], mime === "audio/webm" ? "voice-note.webm" : "voice-note.m4a", { type: mime }));
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setRecording(false);
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch (err) {
      setError(permissionMessage(err, "microphone"));
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h5">Take photo or record voice note</CardTitle>
        <CardDescription>
          Attach a photo of a referral letter, medical aid card, or details, or a voice note.
          Files stay in Fouza&apos;s private storage and are not sent to any external AI service.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          action={(formData) => {
            if (file) formData.set("file", file);
            action(formData);
          }}
          className="grid max-w-lg gap-4"
        >
          <input type="hidden" name="patientId" value={patientId} />
          <div className="space-y-2">
            <Label htmlFor="capture-patient">Patient</Label>
            <select
              id="capture-patient"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="flex h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              required
            >
              <option value="">Choose a patient…</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="capture-title">Title</Label>
            <Input id="capture-title" name="title" placeholder="Referral letter photo" />
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => {
                const next = e.target.files?.[0];
                if (next) applyFile(next);
              }}
            />
            <Button type="button" variant="outline" onClick={() => photoRef.current?.click()}>
              <Camera className="size-4" aria-hidden />
              Take photo
            </Button>
            {recording ? (
              <Button type="button" variant="outline" onClick={stopRecording}>
                <Square className="size-4" aria-hidden />
                Stop recording
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={() => void startRecording()}>
                <Mic className="size-4" aria-hidden />
                Record voice note
              </Button>
            )}
          </div>

          {preview && file?.type.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Photo preview" className="max-h-56 rounded-xl border border-border object-contain" />
          ) : null}
          {preview && file?.type.startsWith("audio/") ? (
            <audio controls src={preview} className="w-full" />
          ) : null}

          {error ? <FormMessage tone="error">{error}</FormMessage> : null}
          {state.error ? <FormMessage tone="error">{state.error}</FormMessage> : null}
          {state.success ? <FormMessage tone="success">{state.success}</FormMessage> : null}

          <Button type="submit" loading={pending} disabled={!file || !patientId}>
            Save attachment
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
