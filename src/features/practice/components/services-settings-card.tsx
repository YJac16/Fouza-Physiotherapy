"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type ServiceActionState,
  createServiceAction,
  saveServiceAction,
} from "@/features/practice/actions/services";

export type AdminServiceRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  duration_minutes: number;
  price_cents: number;
  is_bookable_online: boolean;
  is_active: boolean;
};

const initialState: ServiceActionState = {};

function ServiceRowForm({ service }: { service: AdminServiceRow }) {
  const [state, action, pending] = useActionState(saveServiceAction, initialState);

  return (
    <form
      action={action}
      className="space-y-3 rounded-xl border border-border bg-card/50 p-4"
    >
      <input type="hidden" name="id" value={service.id} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-mono text-muted-foreground">{service.slug}</span>
        <span className="text-xs text-muted-foreground">
          {service.is_active ? "Active" : "Inactive"} ·{" "}
          {service.is_bookable_online ? "Online bookable" : "Invoice / staff only"}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1 sm:col-span-2">
          <Label htmlFor={`svc-name-${service.id}`}>Service name</Label>
          <Input
            id={`svc-name-${service.id}`}
            name="name"
            defaultValue={service.name}
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`svc-dur-${service.id}`}>Duration (min)</Label>
          <Input
            id={`svc-dur-${service.id}`}
            name="durationMinutes"
            type="number"
            min={10}
            max={240}
            step={5}
            defaultValue={service.duration_minutes}
            required
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`svc-fee-${service.id}`}>Fee (ZAR)</Label>
          <Input
            id={`svc-fee-${service.id}`}
            name="priceRands"
            type="number"
            min={0}
            max={50000}
            step={10}
            defaultValue={(service.price_cents / 100).toFixed(0)}
            required
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor={`svc-desc-${service.id}`}>Short description (shown on /pricing &amp; /book)</Label>
        <Input
          id={`svc-desc-${service.id}`}
          name="description"
          defaultValue={service.description ?? ""}
          placeholder="Concise description for patients"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              name="isBookableOnline"
              value="true"
              defaultChecked={service.is_bookable_online}
              className="size-4 rounded border-input"
            />
            <span>Bookable online &amp; shown on /pricing</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              name="isActive"
              value="true"
              defaultChecked={service.is_active}
              className="size-4 rounded border-input"
            />
            <span>Active</span>
          </label>
        </div>
        <Button type="submit" size="sm" loading={pending}>
          Save service
        </Button>
      </div>

      {state.error ? <FormMessage tone="error">{state.error}</FormMessage> : null}
      {state.success ? <FormMessage tone="success">{state.success}</FormMessage> : null}
    </form>
  );
}

export function ServicesSettingsCard({ services }: { services: AdminServiceRow[] }) {
  const [createState, createAction, createPending] = useActionState(
    createServiceAction,
    initialState,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-h5">Services, durations &amp; fees</CardTitle>
        <CardDescription>
          Single source of truth for online booking, invoicing, and the public /pricing page.
          Changes sync immediately.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {services.length ? (
          <div className="space-y-3">
            {services.map((service) => (
              <ServiceRowForm key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No services found in the catalogue yet.</p>
        )}

        <form
          action={createAction}
          className="space-y-3 rounded-xl border border-dashed border-border p-4"
        >
          <p className="text-sm font-medium">Add a service or invoice add-on</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="new-svc-name">Service name</Label>
              <Input id="new-svc-name" name="name" placeholder="e.g. Dry Needling Session" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-svc-dur">Duration (min)</Label>
              <Input
                id="new-svc-dur"
                name="durationMinutes"
                type="number"
                min={10}
                max={240}
                step={5}
                defaultValue={45}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-svc-fee">Fee (ZAR)</Label>
              <Input
                id="new-svc-fee"
                name="priceRands"
                type="number"
                min={0}
                max={50000}
                step={10}
                defaultValue={700}
                required
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="new-svc-desc">Short description</Label>
            <Input
              id="new-svc-desc"
              name="description"
              placeholder="Optional description shown to patients"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isBookableOnline"
                value="true"
                defaultChecked
                className="size-4 rounded border-input"
              />
              <span>Bookable online &amp; shown on /pricing</span>
            </label>
            <Button type="submit" variant="outline" size="sm" loading={createPending}>
              Add service
            </Button>
          </div>
          {createState.error ? <FormMessage tone="error">{createState.error}</FormMessage> : null}
          {createState.success ? (
            <FormMessage tone="success">{createState.success}</FormMessage>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
