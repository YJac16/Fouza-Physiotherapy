-- Cookieless, POPIA-safe first-party daily web analytics counters (R0).
-- Stores ONLY aggregate daily counts by event_name, normalized public path, and safe dimension_key.
-- NEVER stores IP addresses, user agents, cookies, visitor IDs, booking references, or patient links.
-- Retention recommendation: keep daily aggregates for 12-24 months (or roll up monthly after 90 days).

create table if not exists public.web_analytics_daily (
  day date not null,
  event_name text not null,
  path text not null,
  dimension_key text not null default '',
  count integer not null default 0 check (count >= 0),
  updated_at timestamptz not null default now(),
  primary key (day, event_name, path, dimension_key),
  constraint web_analytics_daily_event_check check (
    event_name in (
      'page_view',
      'cta_book',
      'cta_whatsapp',
      'cta_phone',
      'cta_email',
      'cta_map',
      'book_step_1_service',
      'book_step_2_practitioner',
      'book_step_3_datetime',
      'book_step_4_details',
      'book_step_5_consent',
      'book_step_6_review',
      'book_completed'
    )
  ),
  constraint web_analytics_daily_path_check check (
    char_length(path) between 1 and 120
    and left(path, 1) = '/'
    and path not like '/admin%'
    and path not like '/portal%'
    and path not like '/api%'
    and position('?' in path) = 0
  ),
  constraint web_analytics_daily_dimension_check check (
    char_length(dimension_key) <= 64
  )
);

create index if not exists web_analytics_daily_day_event_idx
  on public.web_analytics_daily (day desc, event_name);

alter table public.web_analytics_daily enable row level security;

-- Staff-only reads (no anonymous SELECT; no direct client INSERT/UPDATE/DELETE).
drop policy if exists "Staff read web_analytics_daily" on public.web_analytics_daily;
create policy "Staff read web_analytics_daily"
  on public.web_analytics_daily
  for select
  using (public.is_staff());

-- Atomic counter increment RPC called exclusively by service_role from /api/analytics/collect.
create or replace function public.increment_web_analytics_daily(
  p_day date,
  p_event_name text,
  p_path text,
  p_dimension_key text default '',
  p_delta integer default 1
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_delta integer := greatest(1, least(coalesce(p_delta, 1), 10));
  v_dim text := left(coalesce(p_dimension_key, ''), 64);
begin
  insert into public.web_analytics_daily (day, event_name, path, dimension_key, count, updated_at)
  values (p_day, p_event_name, p_path, v_dim, v_delta, now())
  on conflict (day, event_name, path, dimension_key)
  do update set
    count = public.web_analytics_daily.count + excluded.count,
    updated_at = now();
end;
$$;

revoke all on function public.increment_web_analytics_daily(date, text, text, text, integer) from public, anon, authenticated;
grant execute on function public.increment_web_analytics_daily(date, text, text, text, integer) to service_role;
