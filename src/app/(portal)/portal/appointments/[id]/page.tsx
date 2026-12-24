import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { getPortalView, listMyAppointments } from "@/features/patients/api/patients";
import { patientDisplayName } from "@/features/patients/lib/access";

export default async function PortalAppointmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { selected: patient } = await getPortalView();
  const { data: appointments } = await listMyAppointments(false, patient?.id);

  const appointment = appointments?.find((a) => a.id === id);
  if (!appointment) {
    notFound();
  }

  const service = (
    Array.isArray(appointment.services)
      ? appointment.services[0]
      : appointment.services
  ) as { name?: string; duration_minutes?: number | null } | null | undefined;

  const startsAt = new Date(appointment.starts_at);
  const dateLabel = startsAt.toLocaleDateString("en-ZA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Johannesburg",
  });
  const timeLabel = startsAt.toLocaleTimeString("en-ZA", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Johannesburg",
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={routes.portal.appointments}
          className="fouza-hub-tap inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4E6E8] bg-white px-3.5 text-sm font-semibold text-[#1B6670] hover:bg-[#F2FAFB]"
        >
          <ArrowLeft className="size-4" aria-hidden />
          <span>Back to visits</span>
        </Link>
        <span className="rounded-full bg-[#E1EEF0] px-3 py-1 text-xs font-bold capitalize text-[#1B6670]">
          {appointment.status}
        </span>
      </div>

      <section className="rounded-2xl border border-[#D4E6E8] bg-white p-5 shadow-sm sm:p-6 space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1B6670]">
            Appointment detail
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-[#2F3436]">
            {service?.name ?? "Physiotherapy Session"}
          </h1>
          {patient && (
            <p className="mt-1 text-sm text-[#54585A]">
              Patient: {patientDisplayName(patient)}
            </p>
          )}
        </div>

        <dl className="grid gap-3 rounded-xl border border-[#D4E6E8] bg-[#FBFDFD] p-4 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 size-5 shrink-0 text-[#1B6670]" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#54585A]">
                Date
              </dt>
              <dd className="text-sm font-semibold text-[#2F3436]">{dateLabel}</dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 size-5 shrink-0 text-[#1B6670]" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#54585A]">
                Time (SAST)
              </dt>
              <dd className="text-sm font-semibold text-[#2F3436]">
                {timeLabel}
                {service?.duration_minutes ? ` · ${service.duration_minutes} min` : ""}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-5 shrink-0 text-[#1B6670]" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#54585A]">
                Practice
              </dt>
              <dd className="text-sm font-semibold text-[#2F3436]">
                Fouza Physiotherapy · Cape Town
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#1B6670]" aria-hidden />
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-[#54585A]">
                Reference
              </dt>
              <dd className="text-sm font-semibold text-[#2F3436]">
                {appointment.id.slice(0, 8).toUpperCase()}
              </dd>
            </div>
          </div>
        </dl>

        {"notes" in appointment && typeof appointment.notes === "string" && appointment.notes && (
          <div className="rounded-xl border border-[#D4E6E8] bg-[#F2FAFB] p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B6670]">
              Session notes
            </h2>
            <p className="mt-1 text-sm text-[#2F3436]">{appointment.notes}</p>
          </div>
        )}

        <div className="rounded-xl border border-[#D4E6E8] bg-[#FBFDFD] p-4 space-y-1.5">
          <h2 className="text-sm font-bold text-[#2F3436]">Before your visit</h2>
          <ul className="list-disc pl-5 text-sm text-[#54585A] space-y-1">
            <li>Wear comfortable clothing that allows easy movement.</li>
            <li>Bring any recent X-rays, scans, or referral letters if relevant.</li>
            <li>Need to reschedule? Contact the practice at least 24 hours ahead.</li>
          </ul>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild className="min-h-[44px]">
            <Link href={routes.booking.root}>Book follow-up</Link>
          </Button>
          <Button asChild variant="outline" className="min-h-[44px]">
            <Link href={routes.marketing.contact}>Contact practice</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
