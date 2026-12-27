import { NextResponse } from "next/server";

import {
  extractReferrerHost,
  getSastDateKey,
  isAllowedWebEvent,
  isLikelyBot,
  normalizePublicPath,
  sanitizeDeviceClass,
  sanitizeDimensionKey,
  sanitizeUtmSource,
} from "@/lib/analytics/first-party";
import { createServiceClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function isMissingAnalyticsMigrationError(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "42883" ||
    code === "42P01" ||
    code === "PGRST202" ||
    code === "PGRST205" ||
    msg.includes("increment_web_analytics_daily") ||
    msg.includes("web_analytics_daily") ||
    msg.includes("could not find the function") ||
    msg.includes("schema cache")
  );
}

/**
 * Cookieless, POPIA-safe public analytics collector.
 * - Accepts ONLY allowlisted public events and normalized public paths (never /admin or /portal).
 * - Never reads or stores IP addresses, cookies, user agents, visitor IDs, or booking refs.
 * - Degrades gracefully (HTTP 202) if the web_analytics_daily migration is not yet applied.
 */
export async function POST(request: Request) {
  // In-memory bot filter; User-Agent is never stored.
  if (isLikelyBot(request.headers.get("user-agent"))) {
    return NextResponse.json({ ok: true, recorded: false, reason: "bot" }, { status: 202 });
  }

  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (!text || text.length > 2048) {
      return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
    }
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (!isAllowedWebEvent(body.event)) {
    return NextResponse.json({ ok: false, error: "invalid_event" }, { status: 400 });
  }

  const path = normalizePublicPath(body.path);
  if (!path) {
    return NextResponse.json({ ok: false, error: "invalid_path" }, { status: 400 });
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { ok: true, recorded: false, reason: "supabase_unconfigured" },
      { status: 202 },
    );
  }

  const day = getSastDateKey();
  const explicitDim = sanitizeDimensionKey(body.dimension);
  const ownHost = (() => {
    try {
      return new URL(request.url).hostname;
    } catch {
      return null;
    }
  })();

  const refHost = extractReferrerHost(body.referrer, ownHost);
  const utmSource = sanitizeUtmSource(body.utmSource);
  const device = sanitizeDeviceClass(body.device);

  // Build up to 2 counter increments: primary ("" or explicit dim) + optional traffic source/device on page_view.
  const dimensions: string[] = [explicitDim];
  if (body.event === "page_view") {
    if (utmSource) {
      dimensions.push(`utm:${utmSource}`);
    } else if (refHost) {
      dimensions.push(`ref:${refHost}`);
    } else if (device) {
      dimensions.push(`dev:${device}`);
    }
  }

  try {
    const admin = createServiceClient();
    for (const dim of dimensions) {
      // RPC is typed after migration; invoke via untyped rpc bridge so typecheck stays clean pre-migration.
      const rpcClient = admin as unknown as {
        rpc: (
          fn: string,
          args: Record<string, unknown>,
        ) => Promise<{ error: { code?: string; message?: string } | null }>;
      };
      const { error } = await rpcClient.rpc("increment_web_analytics_daily", {
        p_day: day,
        p_event_name: body.event,
        p_path: path,
        p_dimension_key: dim,
        p_delta: 1,
      });

      if (error) {
        if (isMissingAnalyticsMigrationError(error)) {
          return NextResponse.json(
            { ok: true, recorded: false, reason: "not_migrated" },
            { status: 202 },
          );
        }
        return NextResponse.json(
          { ok: true, recorded: false, reason: "storage_unavailable" },
          { status: 202 },
        );
      }
    }

    return NextResponse.json({ ok: true, recorded: true }, { status: 202 });
  } catch {
    return NextResponse.json(
      { ok: true, recorded: false, reason: "storage_unavailable" },
      { status: 202 },
    );
  }
}
