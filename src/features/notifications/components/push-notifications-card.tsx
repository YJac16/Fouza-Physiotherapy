"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  removeAdminPushSubscriptionAction,
  saveAdminPushSubscriptionAction,
  sendTestAdminPushAction,
} from "@/features/notifications/actions/push";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

function keyToBase64(buffer: ArrayBuffer | null) {
  if (!buffer) return "";
  const bytes = new Uint8Array(buffer);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return window.btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function PushNotificationsCard() {
  const vapid = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
  const [enabled, setEnabled] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return;
    void navigator.serviceWorker.getRegistration("/admin").then(async (reg) => {
      const sub = await reg?.pushManager.getSubscription();
      setEnabled(Boolean(sub));
    });
  }, []);

  async function enablePush() {
    setBusy(true);
    setMessage(null);
    try {
      if (!vapid) {
        setMessage("Push is ready in the app, but the free VAPID keys are not set on this deployment yet.");
        return;
      }
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        setMessage("This browser does not support lock-screen push. On iPhone, add Fouza Admin to the Home Screen (iOS 16.4 or later) and open it from there.");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setMessage("Notification permission was not granted. You can allow it in the browser or device settings.");
        return;
      }
      const reg = await navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin" });
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapid),
      });
      const json = sub.toJSON();
      const result = await saveAdminPushSubscriptionAction({
        endpoint: sub.endpoint,
        p256dh: json.keys?.p256dh ?? keyToBase64(sub.getKey("p256dh")),
        auth: json.keys?.auth ?? keyToBase64(sub.getKey("auth")),
      });
      if (!result.ok) {
        setEnabled(false);
        setMessage(
          result.reason === "not_migrated"
            ? "This device allowed notifications, but the push subscriptions table is not on the database yet. Nothing was stored."
            : "Could not save this device for push alerts.",
        );
        return;
      }
      setEnabled(true);
      setMessage("Lock-screen alerts are on for this device. Alerts never include patient names or clinical details.");
    } catch {
      setMessage("Could not turn on push alerts on this device.");
    } finally {
      setBusy(false);
    }
  }

  async function disablePush() {
    setBusy(true);
    setMessage(null);
    try {
      const reg = await navigator.serviceWorker.getRegistration("/admin");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await removeAdminPushSubscriptionAction(sub.endpoint);
        await sub.unsubscribe();
      }
      setEnabled(false);
      setMessage("Lock-screen alerts are off for this device.");
    } catch {
      setMessage("Could not turn off push alerts.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h5">Lock-screen push alerts</CardTitle>
        <CardDescription>
          Free Web Push for the installed Admin app. Works on Android, desktop, and iPhone Home Screen apps on iOS 16.4 or later. Payloads stay generic.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border px-3 py-3">
          <div>
            <p className="text-sm font-medium">Push alerts on this device</p>
            <p className="text-xs text-muted-foreground">
              {vapid ? "VAPID public key is configured." : "Waiting for NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT."}
            </p>
          </div>
          <Switch
            checked={enabled}
            disabled={busy}
            aria-label="Push alerts on this device"
            onCheckedChange={(next) => {
              if (next) void enablePush();
              else void disablePush();
            }}
          />
        </div>
        {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={() => (enabled ? void disablePush() : void enablePush())}>
            {enabled ? "Turn off push alerts" : "Turn on push alerts"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              void sendTestAdminPushAction()
                .then((result) => setMessage(result.message))
                .catch(() => setMessage("The test alert could not be sent."))
                .finally(() => setBusy(false));
            }}
          >
            Send test alert
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
