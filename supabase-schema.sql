-- JB | FM wedding RSVP database
-- Run this whole script in Supabase Dashboard → SQL Editor.

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  name_key text generated always as (lower(regexp_replace(btrim(name), '\s+', ' ', 'g'))) stored,
  status text not null default 'pending' check (status in ('coming', 'declined', 'pending')),
  email text,
  phone text,
  responded_at date,
  created_at timestamptz not null default now()
);

create unique index if not exists rsvps_name_key_unique on public.rsvps(name_key);
create index if not exists rsvps_status_idx on public.rsvps(status);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.rsvps enable row level security;
alter table public.admin_users enable row level security;

-- Do not grant anonymous users direct table access. Guests submit via the
-- narrowly-scoped RPC below; only listed host accounts can read/manage records.
revoke all on table public.rsvps from anon, authenticated;
grant select, insert, update, delete on table public.rsvps to authenticated;
revoke all on table public.admin_users from anon, authenticated;
grant select on table public.admin_users to authenticated;

drop policy if exists "Listed hosts can manage RSVPs" on public.rsvps;
create policy "Listed hosts can manage RSVPs"
on public.rsvps for all to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));

drop policy if exists "Hosts can read their own admin record" on public.admin_users;
create policy "Hosts can read their own admin record"
on public.admin_users for select to authenticated
using (user_id = (select auth.uid()));

-- Guest-facing function: accepts a new response or updates a pre-added Pending
-- guest with the same name. A response already received cannot be overwritten
-- through the public form. No guest/contact data is returned to the browser.
create or replace function public.submit_rsvp(
  p_name text,
  p_status text,
  p_email text default null,
  p_phone text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  if timezone('Australia/Darwin', now()) > timestamp '2027-04-05 23:59:00' then
    raise exception 'The RSVP deadline has passed. Please contact JB & FM directly.';
  end if;
  if p_name is null or char_length(btrim(p_name)) < 2 or char_length(btrim(p_name)) > 100 then
    raise exception 'Please enter a valid guest name.';
  end if;
  if p_status is null or p_status not in ('coming', 'declined') then
    raise exception 'Invalid RSVP response.';
  end if;
  if p_status = 'coming' then
    if p_email is null or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
      raise exception 'Please enter a valid email address.';
    end if;
    if p_phone is null or length(regexp_replace(p_phone, '[^0-9]', '', 'g')) < 8 then
      raise exception 'Please enter a valid phone number.';
    end if;
  end if;

  insert into public.rsvps(name, status, email, phone, responded_at)
  values (
    btrim(p_name), p_status,
    case when p_status = 'coming' then btrim(p_email) else null end,
    case when p_status = 'coming' then btrim(p_phone) else null end,
    (timezone('Australia/Darwin', now()))::date
  )
  on conflict (name_key) do update
    set name = excluded.name,
        status = excluded.status,
        email = excluded.email,
        phone = excluded.phone,
        responded_at = excluded.responded_at
    where public.rsvps.status = 'pending'
  returning id into v_id;

  if v_id is null then
    raise exception 'An RSVP using this name has already been received. Please contact JB & FM directly if you need to change it.';
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.submit_rsvp(text, text, text, text) from public;
grant execute on function public.submit_rsvp(text, text, text, text) to anon, authenticated;

-- Enable live updates for the host dashboard. The dashboard also has a Refresh button.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'rsvps'
  ) then
    execute 'alter publication supabase_realtime add table public.rsvps';
  end if;
end $$;
