"use client";

import * as React from "react";
import { FOUZA_BRAND_MARK_SRC } from "@/config/hubs";

export function FouzaInstallBanner({
  appName,
  subtitle = "Open from your home screen like an app — no app store needed.",
  storageKey = "fouza_admin_install_dismissed",
}: {
  appName: string;
  subtitle?: string;
  storageKey?: string;
}) {
  const [dismissed, setDismissed] = React.useState(false);
  const [showSteps, setShowSteps] = React.useState(false);

  React.useEffect(() => {
    try {
      if (localStorage.getItem(storageKey) === "1") setDismissed(true);
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  if (dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // ignore
    }
  };

  return (
    <div className="fouza-hub-install mb-5 rounded-2xl border border-[#D4E6E8] bg-white p-3.5 shadow-sm print:hidden">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4E6E8] bg-[#F2FAFB]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={FOUZA_BRAND_MARK_SRC}
            alt=""
            className="h-7 w-auto object-contain"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#2F3436]">Install {appName}</p>
          <p className="text-xs text-[#54585A]">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowSteps((v) => !v)}
          className="fouza-hub-tap min-h-[44px] shrink-0 rounded-xl bg-[#1B6670] px-3.5 text-xs font-semibold text-white hover:bg-[#15525A]"
        >
          {showSteps ? "Hide steps" : "How to install"}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install banner"
          className="fouza-hub-tap flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#54585A] hover:bg-[#F2FAFB]"
        >
          ✕
        </button>
      </div>
      {showSteps && (
        <div className="mt-3 space-y-1.5 rounded-xl border border-[#D4E6E8] bg-[#F2FAFB] p-3 text-xs text-[#2F3436]">
          <p>
            <strong>iPhone (Safari):</strong> Tap the <strong>Share</strong> icon,
            then choose <strong>Add to Home Screen</strong>.
          </p>
          <p>
            <strong>Android (Chrome):</strong> Tap the <strong>⋮ menu</strong>,
            then choose <strong>Add to Home screen</strong> or{" "}
            <strong>Install app</strong>.
          </p>
        </div>
      )}
    </div>
  );
}

export function FouzaAddToHomeScreenCard({ appName }: { appName: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="rounded-2xl border border-[#D4E6E8] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#2F3436]">
            Add to Home Screen
          </p>
          <p className="text-xs text-[#54585A]">
            Pin {appName} to your phone for one-tap access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="fouza-hub-tap min-h-[44px] rounded-xl border border-[#C2DCDF] bg-[#F2FAFB] px-4 text-sm font-semibold text-[#1B6670] hover:bg-[#E1F1F3]"
        >
          {open ? "Hide guide" : "Show steps"}
        </button>
      </div>
      {open && (
        <div className="mt-3 space-y-1.5 rounded-xl border border-[#D4E6E8] bg-[#F2FAFB] p-3 text-xs text-[#2F3436]">
          <p>
            <strong>iPhone (Safari):</strong> Tap <strong>Share</strong> →{" "}
            <strong>Add to Home Screen</strong>.
          </p>
          <p>
            <strong>Android (Chrome):</strong> Tap <strong>⋮</strong> →{" "}
            <strong>Add to Home screen</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
