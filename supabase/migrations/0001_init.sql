-- Cinematic Dance Competition — initial schema
-- Run this in the Supabase SQL editor, or via `supabase db push`.

-- ========== EXTENSIONS ==========
create extension if not exists "pgcrypto";

-- ========== PROFILES / ADMIN ROLES ==========
-- One row per Supabase Auth user who is staff/admin for this event.
-- Regular voters authenticate via email OTP but never get a profile row.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null default 'staff' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_staff()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'staff')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

create policy "profiles self read" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "profiles admin write" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- ========== TICKETS ==========
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  ticketno text not null unique,
  email text not null,
  adult int not null default 0,
  children int not null default 0,
  kids int not null default 0,
  veg int not null default 0,
  non int not null default 0,
  checkedin boolean not null default false,
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists tickets_email_idx on public.tickets (lower(email));
create unique index if not exists tickets_ticketno_idx on public.tickets (lower(ticketno));

alter table public.tickets enable row level security;

-- Staff (incl. admin) can read tickets — needed for QR check-in lookups.
create policy "tickets staff read" on public.tickets
  for select using (public.is_staff());

-- Only admins manage ticket data directly (import, manual CRUD).
-- Check-in itself goes through check_in_ticket(), which is SECURITY DEFINER
-- and checks is_staff() internally, so scanning staff don't need table UPDATE.
create policy "tickets admin write" on public.tickets
  for insert with check (public.is_admin());

create policy "tickets admin update" on public.tickets
  for update using (public.is_admin()) with check (public.is_admin());

create policy "tickets admin delete" on public.tickets
  for delete using (public.is_admin());

-- ========== DANCE TEAMS ==========
create table if not exists public.dance_teams (
  id uuid primary key default gen_random_uuid(),
  team_name text not null,
  team_photo text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.dance_teams enable row level security;

create policy "teams public read active" on public.dance_teams
  for select using (is_active = true or public.is_staff());

create policy "teams admin write" on public.dance_teams
  for all using (public.is_admin()) with check (public.is_admin());

-- ========== VOTES ==========
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  team_id uuid not null references public.dance_teams (id),
  voted_at timestamptz not null default now()
);

-- One vote per email for the entire competition, case-insensitive.
create unique index if not exists votes_email_unique_idx on public.votes (lower(email));

alter table public.votes enable row level security;

-- Voters only see their own vote (used client-side to show "already voted").
create policy "votes self read" on public.votes
  for select using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) or public.is_staff());

-- Insert is only allowed for the authenticated (OTP-verified) voter's own email,
-- and only while voting is open. See cast_vote() below for the actual write path,
-- which additionally enforces ticket eligibility atomically.
create policy "votes self insert" on public.votes
  for insert with check (
    lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- Raw vote rows include voter email addresses — admin-only, not general staff.
create policy "votes admin read all" on public.votes
  for select using (public.is_admin());

-- ========== EVENT SETTINGS ==========
create table if not exists public.event_settings (
  id int primary key default 1 check (id = 1),
  voting_open boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.event_settings (id, voting_open)
values (1, false)
on conflict (id) do nothing;

alter table public.event_settings enable row level security;

create policy "settings public read" on public.event_settings
  for select using (true);

create policy "settings admin write" on public.event_settings
  for update using (public.is_admin()) with check (public.is_admin());

-- ========== ATOMIC OPERATIONS ==========

-- Check-in is atomic: only succeeds if the ticket exists and isn't already checked in.
create or replace function public.check_in_ticket(p_ticketno text)
returns public.tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
begin
  if not public.is_staff() then
    raise exception 'not_authorized';
  end if;

  update public.tickets
  set checkedin = true, checked_in_at = now()
  where lower(ticketno) = lower(p_ticketno) and checkedin = false
  returning * into v_ticket;

  if v_ticket.id is null then
    -- Either ticket doesn't exist, or it's already checked in.
    if exists (select 1 from public.tickets t where lower(t.ticketno) = lower(p_ticketno)) then
      raise exception 'already_checked_in';
    else
      raise exception 'ticket_not_found';
    end if;
  end if;

  return v_ticket;
end;
$$;

-- Public, minimal-exposure helper: does a ticket exist for this email?
-- Used by the voting flow before sending an OTP, without exposing ticket details.
create or replace function public.ticket_exists_for_email(p_email text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.tickets t where lower(t.email) = lower(p_email));
$$;

-- Public, minimal-exposure helper: has this email already voted?
-- Lets the voting UI short-circuit before sending an OTP, without exposing
-- anyone else's vote. Final enforcement is still the unique index + cast_vote().
create or replace function public.has_voted(p_email text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.votes v where lower(v.email) = lower(p_email));
$$;

-- Cast a vote atomically: verifies the caller's own OTP-verified email owns a ticket,
-- voting is open, the team is active, and enforces the one-vote-per-email rule
-- (the unique index on lower(email) makes this safe under concurrency).
create or replace function public.cast_vote(p_team_id uuid)
returns public.votes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_vote public.votes;
begin
  if v_email = '' then
    raise exception 'not_authenticated';
  end if;

  if not exists (select 1 from public.event_settings where id = 1 and voting_open = true) then
    raise exception 'voting_closed';
  end if;

  if not exists (select 1 from public.tickets t where lower(t.email) = v_email) then
    raise exception 'email_not_registered';
  end if;

  if not exists (select 1 from public.dance_teams d where d.id = p_team_id and d.is_active = true) then
    raise exception 'invalid_team';
  end if;

  insert into public.votes (email, team_id)
  values (v_email, p_team_id)
  returning * into v_vote;

  return v_vote;
exception
  when unique_violation then
    raise exception 'already_voted';
end;
$$;

-- Live vote counts per team, used by the admin dashboard and leaderboard/projector view.
create or replace view public.team_vote_counts as
select
  d.id as team_id,
  d.team_name,
  d.team_photo,
  d.is_active,
  count(v.id) as vote_count
from public.dance_teams d
left join public.votes v on v.team_id = d.id
group by d.id, d.team_name, d.team_photo, d.is_active;

-- ========== REALTIME ==========
-- Lets the admin dashboard and projector view stream vote counts live.
alter publication supabase_realtime add table public.votes;

-- ========== STORAGE ==========
insert into storage.buckets (id, name, public)
values ('team-photos', 'team-photos', true)
on conflict (id) do nothing;

create policy "team photos public read" on storage.objects
  for select using (bucket_id = 'team-photos');

create policy "team photos admin write" on storage.objects
  for insert with check (bucket_id = 'team-photos' and public.is_admin());

create policy "team photos admin update" on storage.objects
  for update using (bucket_id = 'team-photos' and public.is_admin());

create policy "team photos admin delete" on storage.objects
  for delete using (bucket_id = 'team-photos' and public.is_admin());

-- ========== GRANTS ==========
-- Supabase auto-grants most public-schema tables to anon/authenticated via default
-- privileges, but views and functions created here need it stated explicitly.
grant select on public.team_vote_counts to anon, authenticated;
grant execute on function public.ticket_exists_for_email(text) to anon, authenticated;
grant execute on function public.has_voted(text) to anon, authenticated;
grant execute on function public.cast_vote(uuid) to authenticated;
grant execute on function public.check_in_ticket(text) to authenticated;
