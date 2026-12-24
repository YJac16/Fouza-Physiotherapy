import { FOUZA_BRAND_MARK_SRC } from "@/config/hubs";

/**
 * Approved Fouza Physiotherapy GoOps-style branded hub loader (patient & admin).
 * Centred breathing icon-only mark + orbiting brand arc & dot (1.2s seamless loop).
 * Under prefers-reduced-motion: static mark + simple progress bar, zero movement.
 */
export function FouzaHubLoader({
  variant = "patient",
  label = "Loading…",
}: {
  variant?: "patient" | "admin";
  label?: string;
}) {
  const isAdmin = variant === "admin";
  const gradId = isAdmin ? "arc-fouza-admin" : "arc-fouza-patient";
  const hubTitle = isAdmin ? "Fouza admin" : "Fouza patient portal";

  return (
    <div
      data-hub-loader={variant}
      className="fouza-loader-stage flex min-h-[65vh] flex-col items-center justify-center gap-7 bg-[#FBFDFD] px-6 py-12 text-[#54585A]"
    >
      <div
        className="relative grid h-[168px] w-[168px] place-items-center"
        role="status"
        aria-live="polite"
        aria-label={`Loading ${hubTitle}`}
      >
        <svg
          className="fouza-loader-orbit absolute inset-0 h-full w-full"
          viewBox="-640 -640 1280 1280"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient
              id={gradId}
              x1="-592"
              y1="0"
              x2="592"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="var(--arc-a)" />
              <stop offset="1" stopColor="var(--arc-b)" />
            </linearGradient>
          </defs>
          <circle
            r="592"
            fill="none"
            stroke="var(--track)"
            strokeWidth="16"
            strokeOpacity="0.3"
          />
          <path
            d="M -583.006 102.800 A 592 592 0 0 1 -0.000 -592.000"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="28"
            strokeLinecap="round"
          />
          <circle cx="0" cy="-592" r="42" fill="var(--dot)" />
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={FOUZA_BRAND_MARK_SRC}
          alt="Fouza Physiotherapy"
          className="fouza-loader-mark block h-[104px] w-auto object-contain"
        />
      </div>
      <div
        className="fouza-loader-progress h-1 w-[140px] overflow-hidden rounded-full bg-[var(--bar)]"
        aria-hidden="true"
      >
        <i className="block h-full w-3/5 rounded-full bg-[var(--bar-fill)]" />
      </div>
      <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#5B6063]">
        {hubTitle}
      </p>
      <p className="-mt-4 text-[15px] text-[#54585A]">{label}</p>
    </div>
  );
}
