import { createCipheriv, createECDH, createHmac, createPrivateKey, randomBytes, sign } from "crypto";

import { createServiceClient } from "@/lib/supabase/admin";

/**
 * Server-only admin Web Push dispatcher.
 * Payloads are chosen only from ADMIN_PUSH_KINDS — callers cannot pass free text.
 */

export const ADMIN_PUSH_KINDS = {
  new_booking: {
    body: "New booking request — open Fouza Admin",
    url: "/admin/appointments",
  },
  appointment_updated: {
    body: "Appointment updated — open Fouza Admin",
    url: "/admin/appointments",
  },
  test: {
    body: "Test alert — Fouza Admin notifications are active",
    url: "/admin/settings",
  },
} as const;

export type AdminPushKind = keyof typeof ADMIN_PUSH_KINDS;

export type AdminPushPayload = {
  title: "Fouza Admin";
  body: (typeof ADMIN_PUSH_KINDS)[AdminPushKind]["body"];
  url: string;
};

const ALLOWED_BODIES = new Set<string>(
  Object.values(ADMIN_PUSH_KINDS).map((item) => item.body),
);

export function isAdminPushKind(value: unknown): value is AdminPushKind {
  return typeof value === "string" && value in ADMIN_PUSH_KINDS;
}

/** Build a lock-screen payload from an allowlisted kind only. */
export function buildAdminPushPayload(kind: AdminPushKind): AdminPushPayload {
  const item = ADMIN_PUSH_KINDS[kind];
  return { title: "Fouza Admin", body: item.body, url: item.url };
}

export function isAllowedAdminPushBody(body: unknown): boolean {
  return typeof body === "string" && ALLOWED_BODIES.has(body);
}

export type VapidConfig = {
  publicKey: string;
  privateKey: string;
  subject: string;
};

export function readVapidConfig(
  env: Record<string, string | undefined> = process.env,
): VapidConfig | null {
  const publicKey = (env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || env.VAPID_PUBLIC_KEY || "").trim();
  const privateKey = (env.VAPID_PRIVATE_KEY || "").trim();
  const subject = (env.VAPID_SUBJECT || "").trim();
  if (!publicKey || !privateKey || !subject) return null;
  return { publicKey, privateKey, subject };
}

export type PushSubscriptionRecord = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

export type AdminPushResult = {
  skipped?: "missing_vapid" | "not_migrated" | "no_subscriptions" | "unconfigured";
  sent: number;
  removed: number;
  failed: number;
};

function b64urlToBuffer(value: string): Buffer {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

function bufferToB64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function hkdfExpand(prk: Buffer, info: Buffer, length: number): Buffer {
  const blocks: Buffer[] = [];
  let prev = Buffer.alloc(0);
  let counter = 1;
  while (Buffer.concat(blocks).length < length) {
    prev = createHmac("sha256", prk).update(prev).update(info).update(Buffer.from([counter])).digest();
    blocks.push(prev);
    counter += 1;
  }
  return Buffer.concat(blocks).subarray(0, length);
}

function hmac(key: Buffer, data: Buffer): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

/** RFC 8291 aes128gcm encryption for a Web Push payload. */
export function encryptPushPayload(
  payload: string,
  p256dh: string,
  authSecret: string,
): Buffer {
  const userPublic = b64urlToBuffer(p256dh);
  const auth = b64urlToBuffer(authSecret);
  const local = createECDH("prime256v1");
  local.generateKeys();
  const localPublic = local.getPublicKey();
  const shared = local.computeSecret(userPublic);

  const keyInfo = Buffer.concat([
    Buffer.from("WebPush: info\0", "utf8"),
    userPublic,
    localPublic,
  ]);
  const ikm = hkdfExpand(hmac(auth, shared), keyInfo, 32);
  const salt = randomBytes(16);
  const prk = hmac(salt, ikm);
  const cek = hkdfExpand(prk, Buffer.from("Content-Encoding: aes128gcm\0", "utf8"), 16);
  const nonce = hkdfExpand(prk, Buffer.from("Content-Encoding: nonce\0", "utf8"), 12);

  const cipher = createCipheriv("aes-128-gcm", cek, nonce);
  const plaintext = Buffer.concat([Buffer.from(payload, "utf8"), Buffer.from([2])]);
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final(), cipher.getAuthTag()]);

  const rs = Buffer.alloc(4);
  rs.writeUInt32BE(4096, 0);
  return Buffer.concat([salt, rs, Buffer.from([localPublic.length]), localPublic, encrypted]);
}

function vapidPrivateKey(vapid: VapidConfig) {
  const priv = b64urlToBuffer(vapid.privateKey);
  const pub = b64urlToBuffer(vapid.publicKey);
  if (pub.length !== 65 || priv.length !== 32) {
    throw new Error("invalid_vapid_key");
  }
  return createPrivateKey({
    key: {
      kty: "EC",
      crv: "P-256",
      d: bufferToB64url(priv),
      x: bufferToB64url(pub.subarray(1, 33)),
      y: bufferToB64url(pub.subarray(33, 65)),
    },
    format: "jwk",
  });
}

export function createVapidAuthorization(endpoint: string, vapid: VapidConfig, now = Date.now()): string {
  const audience = new URL(endpoint).origin;
  const header = bufferToB64url(Buffer.from(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = bufferToB64url(
    Buffer.from(
      JSON.stringify({
        aud: audience,
        exp: Math.floor(now / 1000) + 12 * 60 * 60,
        sub: vapid.subject,
      }),
    ),
  );
  const unsigned = `${header}.${claims}`;
  const signature = sign("sha256", Buffer.from(unsigned), {
    key: vapidPrivateKey(vapid),
    dsaEncoding: "ieee-p1363",
  });
  return `vapid t=${unsigned}.${bufferToB64url(signature)}, k=${vapid.publicKey}`;
}

function missingTable(error: { code?: string; message?: string } | null | undefined) {
  if (!error) return false;
  const msg = (error.message ?? "").toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    msg.includes("admin_push_subscriptions") ||
    msg.includes("schema cache")
  );
}

type SubscriptionQuery = {
  data: PushSubscriptionRecord[] | null;
  error: { code?: string; message?: string } | null;
};

async function loadSubscriptions(profileId?: string): Promise<SubscriptionQuery> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { data: [], error: { message: "unconfigured" } };
  }
  const admin = createServiceClient();
  const client = admin as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: string) => Promise<SubscriptionQuery>;
      } & Promise<SubscriptionQuery>;
    };
  };
  const query = client.from("admin_push_subscriptions").select("endpoint, p256dh, auth");
  if (profileId) return query.eq("profile_id", profileId);
  return query;
}

async function deleteSubscription(endpoint: string) {
  try {
    const admin = createServiceClient();
    const client = admin as unknown as {
      from: (table: string) => {
        delete: () => { eq: (col: string, val: string) => Promise<unknown> };
      };
    };
    await client.from("admin_push_subscriptions").delete().eq("endpoint", endpoint);
  } catch {
    // Cleanup must never surface to booking flows.
  }
}

export type PushSender = (
  subscription: PushSubscriptionRecord,
  payload: AdminPushPayload,
  vapid: VapidConfig,
) => Promise<{ status: number }>;

async function defaultSender(
  subscription: PushSubscriptionRecord,
  payload: AdminPushPayload,
  vapid: VapidConfig,
): Promise<{ status: number }> {
  const body = encryptPushPayload(JSON.stringify(payload), subscription.p256dh, subscription.auth);
  const response = await fetch(subscription.endpoint, {
    method: "POST",
    headers: {
      Authorization: createVapidAuthorization(subscription.endpoint, vapid),
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: "86400",
    },
    body: new Uint8Array(body),
  });
  return { status: response.status };
}

export async function dispatchAdminPush(
  kind: AdminPushKind,
  options?: {
    profileId?: string;
    sender?: PushSender;
    vapid?: VapidConfig | null;
    subscriptions?: PushSubscriptionRecord[];
    removeSubscription?: (endpoint: string) => Promise<void>;
  },
): Promise<AdminPushResult> {
  const result: AdminPushResult = { sent: 0, removed: 0, failed: 0 };
  if (!isAdminPushKind(kind)) return { ...result, skipped: "missing_vapid" };

  const vapid = options?.vapid === undefined ? readVapidConfig() : options.vapid;
  if (!vapid) return { ...result, skipped: "missing_vapid" };

  let subscriptions = options?.subscriptions;
  if (!subscriptions) {
    try {
      const loaded = await loadSubscriptions(options?.profileId);
      if (loaded.error) {
        if (loaded.error.message === "unconfigured") return { ...result, skipped: "unconfigured" };
        if (missingTable(loaded.error)) return { ...result, skipped: "not_migrated" };
        return { ...result, skipped: "not_migrated" };
      }
      subscriptions = loaded.data ?? [];
    } catch {
      return { ...result, skipped: "not_migrated" };
    }
  }

  if (!subscriptions.length) return { ...result, skipped: "no_subscriptions" };

  const payload = buildAdminPushPayload(kind);
  if (!isAllowedAdminPushBody(payload.body)) {
    return { ...result, skipped: "missing_vapid" };
  }

  const sender = options?.sender ?? defaultSender;
  const remove = options?.removeSubscription ?? deleteSubscription;

  for (const subscription of subscriptions) {
    try {
      const response = await sender(subscription, payload, vapid);
      if (response.status === 404 || response.status === 410) {
        await remove(subscription.endpoint);
        result.removed += 1;
        continue;
      }
      if (response.status >= 200 && response.status < 300) result.sent += 1;
      else result.failed += 1;
    } catch {
      result.failed += 1;
    }
  }
  return result;
}

/** Never throws and never rejects. Safe to call from booking mutations. */
export function queueAdminPush(kind: AdminPushKind) {
  void dispatchAdminPush(kind).catch(() => {});
}
