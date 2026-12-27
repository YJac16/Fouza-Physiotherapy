"use client";

import * as React from "react";
import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  type SettingsActionState,
  savePracticeSettingsAction,
} from "@/features/practice/actions/settings";
import type { OpeningHourRow } from "@/lib/site/resolved-config";

const initialState: SettingsActionState = {};

function SettingSwitch({
  name,
  label,
  description,
  checked,
  defaultChecked,
  onCheckedChange,
  valueWhenChecked = "true",
  valueWhenUnchecked = "false",
}: {
  name: string;
  label: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Value submitted when the switch is on. */
  valueWhenChecked?: string;
  valueWhenUnchecked?: string;
}) {
  const [internal, setInternal] = React.useState(Boolean(defaultChecked));
  const on = checked ?? internal;
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-secondary/30 px-3 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      <input type="hidden" name={name} value={on ? valueWhenChecked : valueWhenUnchecked} />
      <Switch
        checked={on}
        onCheckedChange={(next) => {
          if (checked === undefined) setInternal(next);
          onCheckedChange?.(next);
        }}
        aria-label={label}
      />
    </div>
  );
}


export interface ExtendedSettingsDefaults {
  practiceNumber: string;
  ptNumber: string;
  vatNumber: string;
  notVatRegistered: boolean;
  bufferMinutes: number;
  holdMinutes: number;
  consentHoldMinutes: number;
  minLeadHours: number;
  maxHorizonDays: number;
  hoursSummary: string;
  hours: readonly OpeningHourRow[];
  remindersEnabled: boolean;
  reminderHoursBefore: number;
  confirmationsEnabled: boolean;
  address: string;
  whatsapp: string;
  instagramUrl: string;
  facebookUrl: string;
  googleReviewUrl: string;
  cancellationNotice: string;
  onlineBookingEnabled: boolean;
  newPatientBookingEnabled: boolean;
}

export function ExtendedSettingsForms({ defaults }: { defaults: ExtendedSettingsDefaults }) {
  const [invoiceIdState, invoiceIdAction, invoiceIdPending] = useActionState(
    savePracticeSettingsAction,
    initialState,
  );
  const [bookingState, bookingAction, bookingPending] = useActionState(
    savePracticeSettingsAction,
    initialState,
  );
  const [hoursState, hoursAction, hoursPending] = useActionState(
    savePracticeSettingsAction,
    initialState,
  );
  const [notifState, notifAction, notifPending] = useActionState(
    savePracticeSettingsAction,
    initialState,
  );
  const [contactState, contactAction, contactPending] = useActionState(
    savePracticeSettingsAction,
    initialState,
  );
  const [policyState, policyAction, policyPending] = useActionState(
    savePracticeSettingsAction,
    initialState,
  );

  const [bookingAccessState, bookingAccessAction, bookingAccessPending] = useActionState(
    savePracticeSettingsAction,
    initialState,
  );
  const [notVat, setNotVat] = useState(defaults.notVatRegistered);

  return (
    <div className="space-y-6">
      {/* P0 #1: Invoice Practice / HPCSA (PT) / VAT numbers */}
      <Card>
        <CardHeader>
          <CardTitle className="text-h5">Invoice registration numbers (HPCSA &amp; VAT)</CardTitle>
          <CardDescription>
            Printed on patient invoices and statements. Database values take priority over
            environment defaults.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={invoiceIdAction} className="space-y-4 max-w-xl">
            <input type="hidden" name="section" value="invoice_ids" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="practiceNumber">BHF / Practice number</Label>
                <Input
                  id="practiceNumber"
                  name="practiceNumber"
                  defaultValue={defaults.practiceNumber}
                  placeholder="e.g. 0123456"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ptNumber">HPCSA PT registration number</Label>
                <Input
                  id="ptNumber"
                  name="ptNumber"
                  defaultValue={defaults.ptNumber}
                  placeholder="e.g. PT 0123456"
                />
              </div>
            </div>

            <SettingSwitch
              name="notVatRegistered"
              label="VAT registered"
              description="Turn off if the practice is not VAT registered. Invoices then show “Not VAT registered”."
              checked={!notVat}
              onCheckedChange={(registered) => setNotVat(!registered)}
              valueWhenChecked="false"
              valueWhenUnchecked="true"
            />

            {!notVat ? (
              <div className="space-y-2">
                <Label htmlFor="vatNumber">VAT registration number</Label>
                <Input
                  id="vatNumber"
                  name="vatNumber"
                  defaultValue={defaults.vatNumber}
                  placeholder="e.g. 4123456789"
                />
              </div>
            ) : null}

            {invoiceIdState.error ? (
              <FormMessage tone="error">{invoiceIdState.error}</FormMessage>
            ) : null}
            {invoiceIdState.success ? (
              <FormMessage tone="success">{invoiceIdState.success}</FormMessage>
            ) : null}
            <Button type="submit" loading={invoiceIdPending}>
              Save invoice numbers
            </Button>
          </form>
        </CardContent>
      </Card>


      <Card>
        <CardHeader>
          <CardTitle className="text-h5">Online booking switches</CardTitle>
          <CardDescription>
            Turn public online booking on or off, and choose whether new patients can book online.
            Existing appointments are not changed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={bookingAccessAction} className="max-w-xl space-y-3">
            <input type="hidden" name="section" value="booking_access" />
            <SettingSwitch
              name="onlineBookingEnabled"
              label="Online booking"
              description="When off, /book shows WhatsApp, phone and email instead of the booking wizard."
              defaultChecked={defaults.onlineBookingEnabled}
            />
            <SettingSwitch
              name="newPatientBookingEnabled"
              label="New-patient online booking"
              description="When off, guests and unverified patients are asked to contact the practice instead of booking online."
              defaultChecked={defaults.newPatientBookingEnabled}
            />
            {bookingAccessState.error ? <FormMessage tone="error">{bookingAccessState.error}</FormMessage> : null}
            {bookingAccessState.success ? <FormMessage tone="success">{bookingAccessState.success}</FormMessage> : null}
            <Button type="submit" loading={bookingAccessPending}>
              Save booking switches
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* P0 #2 & #3: Booking buffer, holds, min lead time, max booking horizon */}
      <Card>
        <CardHeader>
          <CardTitle className="text-h5">Booking rules &amp; hold windows</CardTitle>
          <CardDescription>
            Controls slot buffers, temporary slot holds during checkout, minimum advance notice,
            and how far ahead patients can book online.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={bookingAction} className="space-y-4 max-w-2xl">
            <input type="hidden" name="section" value="booking_rules" />
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="bufferMinutes">Buffer between slots (min)</Label>
                <Input
                  id="bufferMinutes"
                  name="bufferMinutes"
                  type="number"
                  min={0}
                  max={120}
                  step={5}
                  defaultValue={defaults.bufferMinutes}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="holdMinutes">Slot hold duration (min)</Label>
                <Input
                  id="holdMinutes"
                  name="holdMinutes"
                  type="number"
                  min={5}
                  max={60}
                  defaultValue={defaults.holdMinutes}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="consentHoldMinutes">Guest consent hold (min)</Label>
                <Input
                  id="consentHoldMinutes"
                  name="consentHoldMinutes"
                  type="number"
                  min={10}
                  max={120}
                  defaultValue={defaults.consentHoldMinutes}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="minLeadHours">Minimum booking notice (hours)</Label>
                <Input
                  id="minLeadHours"
                  name="minLeadHours"
                  type="number"
                  min={0}
                  max={168}
                  defaultValue={defaults.minLeadHours}
                />
                <p className="text-xs text-muted-foreground">
                  0 allows same-day slots up to start time; e.g. 2 or 4 prevents last-minute online
                  bookings.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxHorizonDays">Maximum booking horizon (days ahead)</Label>
                <Input
                  id="maxHorizonDays"
                  name="maxHorizonDays"
                  type="number"
                  min={7}
                  max={365}
                  defaultValue={defaults.maxHorizonDays}
                />
                <p className="text-xs text-muted-foreground">
                  Limits how far in advance public online slots are offered (e.g. 60 or 90 days).
                </p>
              </div>
            </div>

            {bookingState.error ? <FormMessage tone="error">{bookingState.error}</FormMessage> : null}
            {bookingState.success ? (
              <FormMessage tone="success">{bookingState.success}</FormMessage>
            ) : null}
            <Button type="submit" loading={bookingPending}>
              Save booking rules
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* P0 #5: Public opening-hours display editor */}
      <Card>
        <CardHeader>
          <CardTitle className="text-h5">Public opening hours display</CardTitle>
          <CardDescription>
            Shown on the public website footer, contact page, and Google structured data. (Bookable
            practitioner slots and holiday closures live on Availability.)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={hoursAction} className="space-y-4 max-w-2xl">
            <input type="hidden" name="section" value="opening_hours" />
            <div className="space-y-2">
              <Label htmlFor="hoursSummary">Short hours summary</Label>
              <Input
                id="hoursSummary"
                name="hoursSummary"
                defaultValue={defaults.hoursSummary}
                placeholder="Mon–Fri · 09:00–17:00"
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Daily display schedule</p>
              <div className="divide-y rounded-xl border border-border">
                {defaults.hours.map((row) => (
                  <div
                    key={row.day}
                    className="grid grid-cols-1 items-center gap-2 p-3 md:grid-cols-[120px_1fr_1fr_auto]"
                  >
                    <span className="text-sm font-medium">{row.day}</span>
                    <Input
                      name={`opens_${row.day}`}
                      type="time"
                      defaultValue={row.opens ?? "09:00"}
                      aria-label={`${row.day} opening time`}
                    />
                    <Input
                      name={`closes_${row.day}`}
                      type="time"
                      defaultValue={row.closes ?? "17:00"}
                      aria-label={`${row.day} closing time`}
                    />
                    <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <input
                        type="checkbox"
                        name={`closed_${row.day}`}
                        value="true"
                        defaultChecked={!row.opens || !row.closes}
                        className="size-4 rounded border-input"
                      />
                      Closed
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {hoursState.error ? <FormMessage tone="error">{hoursState.error}</FormMessage> : null}
            {hoursState.success ? (
              <FormMessage tone="success">{hoursState.success}</FormMessage>
            ) : null}
            <Button type="submit" loading={hoursPending}>
              Save opening hours
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-h5">Practice closures &amp; SA public holidays</CardTitle>
          <CardDescription>
            Close the whole practice for a date, including South African public holidays. This lives
            with Availability so booking slots stay in one place.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <a href="/admin/availability">Open practice-wide closure shortcut</a>
          </Button>
        </CardContent>
      </Card>

      {/* P1 #6: Reminder & confirmation email toggles + timing */}
      <Card>
        <CardHeader>
          <CardTitle className="text-h5">Reminder &amp; confirmation emails</CardTitle>
          <CardDescription>
            Control automatic booking confirmation emails and daily appointment reminder timing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={notifAction} className="space-y-4 max-w-xl">
            <input type="hidden" name="section" value="notifications" />
            <SettingSwitch
              name="confirmationsEnabled"
              label="Booking confirmation emails"
              description="Emails patients automatically when an appointment is booked."
              defaultChecked={defaults.confirmationsEnabled}
            />

            <SettingSwitch
              name="remindersEnabled"
              label="Appointment reminder emails"
              description="Daily reminder emails to patients and practitioners ahead of upcoming sessions."
              defaultChecked={defaults.remindersEnabled}
            />

            <div className="space-y-2 max-w-xs">
              <Label htmlFor="reminderHoursBefore">Reminder window (hours before visit)</Label>
              <Input
                id="reminderHoursBefore"
                name="reminderHoursBefore"
                type="number"
                min={6}
                max={168}
                defaultValue={defaults.reminderHoursBefore}
              />
            </div>

            {notifState.error ? <FormMessage tone="error">{notifState.error}</FormMessage> : null}
            {notifState.success ? (
              <FormMessage tone="success">{notifState.success}</FormMessage>
            ) : null}
            <Button type="submit" loading={notifPending}>
              Save email preferences
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* P1 #7: Practice address, WhatsApp & social links */}
      <Card>
        <CardHeader>
          <CardTitle className="text-h5">Address, WhatsApp &amp; social links</CardTitle>
          <CardDescription>
            Public clinic address, WhatsApp click-to-chat number, and social profile links.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={contactAction} className="space-y-4 max-w-xl">
            <input type="hidden" name="section" value="contact_social" />
            <div className="space-y-2">
              <Label htmlFor="practiceAddress">Clinic street address</Label>
              <Input id="practiceAddress" name="address" defaultValue={defaults.address} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="practiceWhatsapp">WhatsApp number (digits with country code)</Label>
              <Input
                id="practiceWhatsapp"
                name="whatsapp"
                defaultValue={defaults.whatsapp}
                placeholder="27645136210"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="instagramUrl">Instagram URL</Label>
                <Input
                  id="instagramUrl"
                  name="instagramUrl"
                  type="url"
                  defaultValue={defaults.instagramUrl}
                  placeholder="https://instagram.com/..."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="facebookUrl">Facebook URL</Label>
                <Input
                  id="facebookUrl"
                  name="facebookUrl"
                  type="url"
                  defaultValue={defaults.facebookUrl}
                  placeholder="https://facebook.com/..."
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="googleReviewUrl">Google review link</Label>
              <Input
                id="googleReviewUrl"
                name="googleReviewUrl"
                type="url"
                defaultValue={defaults.googleReviewUrl}
              />
            </div>

            {contactState.error ? <FormMessage tone="error">{contactState.error}</FormMessage> : null}
            {contactState.success ? (
              <FormMessage tone="success">{contactState.success}</FormMessage>
            ) : null}
            <Button type="submit" loading={contactPending}>
              Save address &amp; links
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* P1 #9: Cancellation policy wording */}
      <Card>
        <CardHeader>
          <CardTitle className="text-h5">Cancellation policy wording</CardTitle>
          <CardDescription>
            Displayed on the public /pricing page so patients know notice periods and late-cancel
            terms before booking.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={policyAction} className="space-y-4 max-w-2xl">
            <input type="hidden" name="section" value="policies" />
            <div className="space-y-2">
              <Label htmlFor="cancellationNotice">Cancellation policy notice</Label>
              <textarea
                id="cancellationNotice"
                name="cancellationNotice"
                rows={3}
                defaultValue={defaults.cancellationNotice}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            {policyState.error ? <FormMessage tone="error">{policyState.error}</FormMessage> : null}
            {policyState.success ? (
              <FormMessage tone="success">{policyState.success}</FormMessage>
            ) : null}
            <Button type="submit" loading={policyPending}>
              Save cancellation policy
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
