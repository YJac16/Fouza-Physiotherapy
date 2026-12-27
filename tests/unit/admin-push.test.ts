import { describe, expect, it } from "vitest";

import {
  ADMIN_PUSH_KINDS,
  buildAdminPushPayload,
  dispatchAdminPush,
  isAllowedAdminPushBody,
  readVapidConfig,
} from "@/lib/push/admin-push";

const vapid = {
  publicKey: "public",
  privateKey: "private",
  subject: "mailto:admin@example.com",
};

describe("admin web push dispatcher", () => {
  it("skips cleanly when VAPID env vars are missing", async () => {
    expect(readVapidConfig({})).toBeNull();
    expect(
      readVapidConfig({
        NEXT_PUBLIC_VAPID_PUBLIC_KEY: "pub",
        VAPID_PRIVATE_KEY: "priv",
      }),
    ).toBeNull();
    expect(
      readVapidConfig({
        VAPID_PUBLIC_KEY: "pub",
        VAPID_PRIVATE_KEY: "priv",
        VAPID_SUBJECT: "mailto:practice@example.com",
      }),
    ).toEqual({
      publicKey: "pub",
      privateKey: "priv",
      subject: "mailto:practice@example.com",
    });

    const result = await dispatchAdminPush("new_booking", {
      vapid: null,
      subscriptions: [{ endpoint: "https://push.example/1", p256dh: "a", auth: "b" }],
      sender: async () => {
        throw new Error("sender should not run");
      },
    });
    expect(result).toMatchObject({ skipped: "missing_vapid", sent: 0, removed: 0 });
  });

  it("only builds allowlisted generic POPIA payloads", () => {
    expect(buildAdminPushPayload("new_booking")).toEqual({
      title: "Fouza Admin",
      body: "New booking request — open Fouza Admin",
      url: "/admin/appointments",
    });
    expect(buildAdminPushPayload("appointment_updated").body).toBe(
      "Appointment updated — open Fouza Admin",
    );
    expect(buildAdminPushPayload("test").body).toBe(
      "Test alert — Fouza Admin notifications are active",
    );

    for (const kind of Object.keys(ADMIN_PUSH_KINDS) as Array<keyof typeof ADMIN_PUSH_KINDS>) {
      const payload = buildAdminPushPayload(kind);
      expect(isAllowedAdminPushBody(payload.body)).toBe(true);
      expect(payload.body).not.toMatch(/@|\+27|patient|booking ref/i);
      expect(JSON.stringify(payload)).not.toMatch(/phone|email|clinical/i);
    }

    expect(isAllowedAdminPushBody("Jane Doe booked at 09:00")).toBe(false);
    expect(isAllowedAdminPushBody("New booking for 0821234567")).toBe(false);
  });

  it("removes subscriptions that return 404 or 410 and keeps others", async () => {
    const removed: string[] = [];
    const result = await dispatchAdminPush("appointment_updated", {
      vapid,
      subscriptions: [
        { endpoint: "https://push.example/gone", p256dh: "a", auth: "b" },
        { endpoint: "https://push.example/missing", p256dh: "a", auth: "b" },
        { endpoint: "https://push.example/ok", p256dh: "a", auth: "b" },
      ],
      sender: async (subscription, payload) => {
        expect(payload.body).toBe("Appointment updated — open Fouza Admin");
        expect(isAllowedAdminPushBody(payload.body)).toBe(true);
        if (subscription.endpoint.endsWith("/gone")) return { status: 410 };
        if (subscription.endpoint.endsWith("/missing")) return { status: 404 };
        return { status: 201 };
      },
      removeSubscription: async (endpoint) => {
        removed.push(endpoint);
      },
    });

    expect(removed.sort()).toEqual([
      "https://push.example/gone",
      "https://push.example/missing",
    ]);
    expect(result).toMatchObject({ sent: 1, removed: 2, failed: 0 });
  });
});
