-- Drop the email-OTP requirement from voting: a vote is now accepted as soon
-- as the submitted email matches a registered ticket and hasn't voted yet.
-- There is no authenticated session for voters anymore, so cast_vote() takes
-- the email as a plain argument instead of reading it off a verified JWT.
--
-- Trade-off (explicit product decision): this removes the only protection
-- against someone voting using another attendee's email address. Duplicate
-- votes are still impossible (unique index on lower(email) in votes), but
-- impersonation is no longer prevented.

drop function if exists public.cast_vote(uuid);

create or replace function public.cast_vote(p_email text, p_team_id uuid)
returns public.votes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
  v_vote public.votes;
begin
  if v_email = '' or v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'invalid_email';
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

grant execute on function public.cast_vote(text, uuid) to anon, authenticated;

-- These policies assumed an OTP-verified session (auth.jwt() ->> 'email').
-- Voting now goes entirely through cast_vote(), which is SECURITY DEFINER
-- and bypasses RLS, so the old self-service insert/read policies are dead
-- code — drop them to avoid confusing future readers.
drop policy if exists "votes self insert" on public.votes;
drop policy if exists "votes self read" on public.votes;