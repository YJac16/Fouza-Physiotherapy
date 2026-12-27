-- Admin Web Push subscriptions for the installed Fouza Admin PWA.
-- NOT applied automatically. Apply only after explicit founder approval.
-- Stores staff device push endpoints only. Never stores patient names,
-- phone numbers, booking references, or clinical details.
-- Lock-screen payloads must stay generic, e.g. "New booking request — open Fouza Admin".

create table if not exists public.admin_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_push_subscriptions_endpoint_key unique (endpoint),
  constraint admin_push_subscriptions_endpoint_len check (char_length(endpoint) between 12 and 2048)
);

create index if not exists admin_push_subscriptions_profile_idx
  on public.admin_push_subscriptions (profile_id);

alter table public.admin_push_subscriptions enable row level security;

drop policy if exists "Staff manage own admin push subscriptions" on public.admin_push_subscriptions;
create policy "Staff manage own admin push subscriptions"
  on public.admin_push_subscriptions
  for all
  using (profile_id = auth.uid() and public.is_staff())
  with check (profile_id = auth.uid() and public.is_staff());
