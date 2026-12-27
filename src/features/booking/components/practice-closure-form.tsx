"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type AvailabilityActionState,
  blockPracticeWideDateAction,
} from "@/features/booking/actions/availability";

const SA_PUBLIC_HOLIDAYS: Array<{ date: string; name: string }> = [
  { date: "2027-01-01", name: "New Year's Day (SA)" },
  { date: "2027-03-21", name: "Human Rights Day (SA)" },
  { date: "2027-03-22", name: "Human Rights Day Observed (SA)" },
  { date: "2027-03-26", name: "Good Friday (SA)" },
  { date: "2027-03-29", name: "Family Day (SA)" },
  { date: "2027-04-27", name: "Freedom Day (SA)" },
  { date: "2027-05-01", name: "Workers' Day (SA)" },
  { date: "2027-06-16", name: "Youth Day (SA)" },
  { date: "2027-08-09", name: "National Women's Day (SA)" },
  { date: "2027-09-24", name: "Heritage Day (SA)" },
  { date: "2027-12-16", name: "Day of Reconciliation (SA)" },
  { date: "2027-12-25", name: "Christmas Day (SA)" },
  { date: "2027-12-26", name: "Day of Goodwill (SA)" },
  { date: "2027-12-27", name: "Day of Goodwill Observed (SA)" },
];

const initialState: AvailabilityActionState = {};

export function PracticeWideClosureForm() {
  const [state, action, pending] = useActionState(blockPracticeWideDateAction, initialState);
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");

  function onHolidayPick(value: string) {
    if (!value) return;
    const found = SA_PUBLIC_HOLIDAYS.find((h) => h.date === value);
    if (found) {
      setDate(found.date);
      setReason(found.name);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h5">Practice-wide closure / SA public holiday</CardTitle>
        <CardDescription>
          Block a full day for all active practitioners at once — quick shortcut for South African
          public holidays or clinic closure days.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sa-holiday-preset">Quick-select SA public holiday (2027)</Label>
            <select
              id="sa-holiday-preset"
              defaultValue=""
              onChange={(e) => onHolidayPick(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Choose a South African public holiday…</option>
              {SA_PUBLIC_HOLIDAYS.map((h) => (
                <option key={h.date} value={h.date}>
                  {h.date} — {h.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="closure-date">Closure date</Label>
              <Input
                id="closure-date"
                name="exceptionDate"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="closure-reason">Reason</Label>
              <Input
                id="closure-reason"
                name="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Heritage Day / Practice closed"
              />
            </div>
          </div>

          {state.error ? <FormMessage tone="error">{state.error}</FormMessage> : null}
          {state.success ? <FormMessage tone="success">{state.success}</FormMessage> : null}

          <Button type="submit" variant="outline" loading={pending}>
            Block entire practice on this date
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
