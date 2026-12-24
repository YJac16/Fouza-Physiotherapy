import Link from "next/link";

import { EmptyState } from "@/components/shared/states";
import { AppointmentHistoryCard } from "@/components/patient/cards";
import { Button } from "@/components/ui/button";
import { getPortalView, listMyAppointments } from "@/features/patients/api/patients";
import { patientDisplayName } from "@/features/patients/lib/access";
import { routes } from "@/config/routes";

export default async function PortalAppointmentsPage() {
  const { selected: patient } = await getPortalView();
  const { data: appointments } = await listMyAppointments(false, patient?.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#2F3436]">
            Visits
          </h1>
          <p className="text-sm text-[#54585A]">
            {patient
              ? `Visit history and upcoming appointments for ${patientDisplayName(patient)}.`
              : "Your visit history and upcoming bookings."}
          </p>
        </div>
        <Button asChild className="min-h-[44px]">
          <Link href={routes.booking.root}>Book appointment</Link>
        </Button>
      </div>

      {!patient ? (
        <EmptyState
          title="No patient record linked"
          description="Contact the practice to link your account."
        />
      ) : !appointments?.length ? (
        <EmptyState
          title="No upcoming appointments"
          description="Book your next physiotherapy session online."
          action={
            <Button asChild className="min-h-[44px]">
              <Link href={routes.booking.root}>Book appointment</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {appointments.map((appt) => {
            const service = (Array.isArray(appt.services) ? appt.services[0] : appt.services) as
              | { name: string }
              | null
              | undefined;
            return (
              <Link
                key={appt.id}
                href={routes.portal.appointment(appt.id)}
                className="fouza-hub-tap block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6670]"
              >
                <AppointmentHistoryCard
                  title={service?.name ?? "Appointment"}
                  date={new Date(appt.starts_at).toLocaleString("en-ZA", {
                    timeZone: "Africa/Johannesburg",
                  })}
                  practitioner="Fouza Physiotherapy"
                  outcome={appt.status}
                />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
