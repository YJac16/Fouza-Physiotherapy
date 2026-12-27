/**
 * Pure, timezone-safe (Africa/Johannesburg) chart data builders for /admin and /admin/analytics.
 * Zero patient PII — operates only on aggregate daily counts and non-PII appointment statuses/services.
 */

export type AnalyticsRangeDays = 7 | 30 | 90;

export type WebAnalyticsRow = {
  day: string;
  event_name: string;
  path: string;
  dimension_key: string;
  count: number;
};

export type AppointmentChartRow = {
  starts_at: string;
  status: string;
  service_name: string | null;
};

export type DailyTrendPoint = {
  date: string;
  shortLabel: string;
  visits: number;
  bookings: number;
};

export type FunnelStep = {
  key: string;
  label: string;
  count: number;
  pctOfStart: number;
  dropOffPct: number | null;
  isSteepestDrop: boolean;
};

export type WeeklyOutcomeBucket = {
  weekStart: string;
  label: string;
  completed: number;
  cancelled: number;
  noShow: number;
  total: number;
};

export type RankedItem = {
  key: string;
  label: string;
  count: number;
  pct: number;
};

export type MixBreakdowns = {
  ctas: RankedItem[];
  pages: RankedItem[];
  sources: RankedItem[];
  services: RankedItem[];
};

export function parseAnalyticsRange(raw?: string | null): AnalyticsRangeDays {
  if (raw === "7" || raw === "7d") return 7;
  if (raw === "90" || raw === "90d") return 90;
  return 30;
}

/** Convert an ISO timestamp to YYYY-MM-DD in Africa/Johannesburg (SAST). */
export function isoToSastDateKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Johannesburg",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** Enumerate inclusive YYYY-MM-DD keys between fromDate and toDate (SAST). */
export function listSastDateKeys(fromDate: string, toDate: string): string[] {
  const keys: string[] = [];
  if (!fromDate || !toDate || fromDate > toDate) return keys;
  const cursor = new Date(`${fromDate}T12:00:00+02:00`);
  const end = new Date(`${toDate}T12:00:00+02:00`);
  let guard = 0;
  while (cursor <= end && guard < 400) {
    keys.push(isoToSastDateKey(cursor.toISOString()));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    guard += 1;
  }
  return keys;
}

function shortDayLabel(dateKey: string): string {
  const d = new Date(`${dateKey}T12:00:00+02:00`);
  if (Number.isNaN(d.getTime())) return dateKey.slice(5);
  return new Intl.DateTimeFormat("en-ZA", {
    timeZone: "Africa/Johannesburg",
    day: "numeric",
    month: "short",
  }).format(d);
}

/**
 * Chart 1 & Dashboard 7-day strip: daily Site Visits (page_view with dimension_key = "")
 * and Bookings (non-cancelled appointments or book_completed).
 */
export function buildDailyVisitsAndBookings(
  fromDate: string,
  toDate: string,
  analyticsRows: WebAnalyticsRow[],
  appointments: AppointmentChartRow[],
): DailyTrendPoint[] {
  const dates = listSastDateKeys(fromDate, toDate);
  const visitsByDay = new Map<string, number>();
  const bookingsByDay = new Map<string, number>();

  for (const row of analyticsRows) {
    if (row.event_name === "page_view" && row.dimension_key === "") {
      visitsByDay.set(row.day, (visitsByDay.get(row.day) ?? 0) + Number(row.count || 0));
    }
  }

  for (const appt of appointments) {
    if (appt.status === "cancelled") continue;
    const day = isoToSastDateKey(appt.starts_at);
    if (!day) continue;
    bookingsByDay.set(day, (bookingsByDay.get(day) ?? 0) + 1);
  }

  return dates.map((date) => ({
    date,
    shortLabel: shortDayLabel(date),
    visits: visitsByDay.get(date) ?? 0,
    bookings: bookingsByDay.get(date) ?? 0,
  }));
}

const FUNNEL_DEF = [
  { key: "cta_book", label: "Book CTA tapped" },
  { key: "book_step_1_service", label: "1. Service" },
  { key: "book_step_2_practitioner", label: "2. Practitioner" },
  { key: "book_step_3_datetime", label: "3. Date & time" },
  { key: "book_step_4_details", label: "4. Details" },
  { key: "book_step_5_consent", label: "5. Consent" },
  { key: "book_step_6_review", label: "6. Review" },
  { key: "book_completed", label: "Booked (/book/success)" },
] as const;

/**
 * Chart 2: 6-step /book horizontal funnel with % of start, % drop-off from prior step,
 * and steepest drop highlight.
 */
export function buildBookingFunnel(analyticsRows: WebAnalyticsRow[]): FunnelStep[] {
  const totals = new Map<string, number>();
  for (const row of analyticsRows) {
    // Count only base rows (dimension_key === "" or cta: for cta_book) to avoid double counting.
    if (row.event_name === "cta_book") {
      if (row.dimension_key === "" || row.dimension_key.startsWith("cta:")) {
        totals.set("cta_book", (totals.get("cta_book") ?? 0) + Number(row.count || 0));
      }
      continue;
    }
    if (row.dimension_key === "") {
      totals.set(row.event_name, (totals.get(row.event_name) ?? 0) + Number(row.count || 0));
    }
  }

  const rawCounts = FUNNEL_DEF.map((step) => ({
    ...step,
    count: totals.get(step.key) ?? 0,
  }));

  // Anchor % of start on the first non-zero step (or Book CTA / Step 1).
  const startBase = rawCounts.find((s) => s.count > 0)?.count ?? 0;

  let steepestIdx = -1;
  let steepestDrop = 0;

  const steps: FunnelStep[] = rawCounts.map((step, idx) => {
    const prevItem = idx > 0 ? rawCounts[idx - 1] : undefined;
    const prev = prevItem ? prevItem.count : null;
    let dropOffPct: number | null = null;
    if (prev !== null && prev > 0) {
      const drop = Math.max(0, Math.round(((prev - step.count) / prev) * 100));
      dropOffPct = drop;
      if (drop > steepestDrop) {
        steepestDrop = drop;
        steepestIdx = idx;
      }
    }
    const pctOfStart =
      startBase > 0 ? Math.min(100, Math.round((step.count / startBase) * 100)) : 0;
    return {
      key: step.key,
      label: step.label,
      count: step.count,
      pctOfStart,
      dropOffPct,
      isSteepestDrop: false,
    };
  });

  const steepestStep = steepestIdx >= 0 ? steps[steepestIdx] : undefined;
  if (steepestStep && steepestDrop > 0) {
    steepestStep.isSteepestDrop = true;
  }

  return steps;
}

/** Return the Monday YYYY-MM-DD (SAST) for a given YYYY-MM-DD date key. */
function mondayOfWeek(dateKey: string): string {
  const d = new Date(`${dateKey}T12:00:00+02:00`);
  if (Number.isNaN(d.getTime())) return dateKey;
  const dow = d.getUTCDay(); // 0=Sun..6=Sat (at 12:00+02:00 = 10:00Z, same calendar day)
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
  d.setUTCDate(d.getUTCDate() + diffToMonday);
  return isoToSastDateKey(d.toISOString());
}

/**
 * Chart 3: Weekly Appointment Outcomes stacked bars (Completed / Cancelled / No-show).
 */
export function buildWeeklyOutcomes(
  fromDate: string,
  toDate: string,
  appointments: AppointmentChartRow[],
): WeeklyOutcomeBucket[] {
  const dates = listSastDateKeys(fromDate, toDate);
  const buckets = new Map<string, WeeklyOutcomeBucket>();

  for (const d of dates) {
    const wk = mondayOfWeek(d);
    if (!buckets.has(wk)) {
      buckets.set(wk, {
        weekStart: wk,
        label: shortDayLabel(wk),
        completed: 0,
        cancelled: 0,
        noShow: 0,
        total: 0,
      });
    }
  }

  for (const appt of appointments) {
    const d = isoToSastDateKey(appt.starts_at);
    if (!d) continue;
    const wk = mondayOfWeek(d);
    const bucket = buckets.get(wk);
    if (!bucket) continue;
    if (appt.status === "completed") {
      bucket.completed += 1;
      bucket.total += 1;
    } else if (appt.status === "cancelled") {
      bucket.cancelled += 1;
      bucket.total += 1;
    } else if (appt.status === "no_show") {
      bucket.noShow += 1;
      bucket.total += 1;
    }
  }

  return Array.from(buckets.values()).sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}

function toRankedList(entries: Array<[string, string, number]>, limit = 8): RankedItem[] {
  const sorted = entries
    .filter(([, , count]) => count > 0)
    .sort((a, b) => b[2] - a[2])
    .slice(0, limit);
  const total = sorted.reduce((s, [, , c]) => s + c, 0);
  return sorted.map(([key, label, count]) => ({
    key,
    label,
    count,
    pct: total > 0 ? Math.round((count / total) * 100) : 0,
  }));
}

const CTA_LABELS: Record<string, string> = {
  cta_book: "Book appointment",
  cta_whatsapp: "WhatsApp",
  cta_phone: "Phone call",
  cta_email: "Email",
  cta_map: "Google Maps",
};

/**
 * Chart 4: Switchable Mix Card — CTA taps | Top Pages & Referrers/UTM | Booked Service Mix.
 */
export function buildMixBreakdowns(
  analyticsRows: WebAnalyticsRow[],
  appointments: AppointmentChartRow[],
): MixBreakdowns {
  const ctaTotals = new Map<string, number>();
  const pageTotals = new Map<string, number>();
  const sourceTotals = new Map<string, number>();
  const serviceTotals = new Map<string, number>();

  for (const row of analyticsRows) {
    const c = Number(row.count || 0);
    if (c <= 0) continue;

    if (row.event_name in CTA_LABELS) {
      ctaTotals.set(row.event_name, (ctaTotals.get(row.event_name) ?? 0) + c);
    }

    if (row.event_name === "page_view") {
      if (row.dimension_key === "") {
        pageTotals.set(row.path, (pageTotals.get(row.path) ?? 0) + c);
      } else if (row.dimension_key.startsWith("ref:") || row.dimension_key.startsWith("utm:")) {
        sourceTotals.set(row.dimension_key, (sourceTotals.get(row.dimension_key) ?? 0) + c);
      }
    }
  }

  for (const appt of appointments) {
    if (appt.status === "cancelled") continue;
    const name = appt.service_name?.trim() || "Other service";
    serviceTotals.set(name, (serviceTotals.get(name) ?? 0) + 1);
  }

  const ctas = toRankedList(
    Object.entries(CTA_LABELS).map(([k, label]) => [k, label, ctaTotals.get(k) ?? 0]),
    6,
  );
  const pages = toRankedList(
    Array.from(pageTotals.entries()).map(([path, count]) => [path, path === "/" ? "/ (Home)" : path, count]),
    6,
  );
  const sources = toRankedList(
    Array.from(sourceTotals.entries()).map(([dim, count]) => {
      const label = dim.startsWith("utm:")
        ? `UTM: ${dim.slice(4)}`
        : dim.startsWith("ref:")
          ? dim.slice(4)
          : dim;
      return [dim, label, count];
    }),
    6,
  );
  const services = toRankedList(
    Array.from(serviceTotals.entries()).map(([name, count]) => [name, name, count]),
    6,
  );

  return { ctas, pages, sources, services };
}
