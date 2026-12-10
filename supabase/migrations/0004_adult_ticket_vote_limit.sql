-- Allow one vote per adult ticket, rather than one vote per email.
drop index if exists public.votes_email_unique_idx;

create or replace function public.cast_vote(p_email text, p_team_id uuid)
returns public.votes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
  v_adult_limit bigint;
  v_vote_count bigint;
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

  -- Serialize submissions for this email so concurrent requests cannot exceed its limit.
  perform pg_advisory_xact_lock(hashtext(v_email)::bigint);

  select coalesce(sum(greatest(t.adult, 0)), 0)
  into v_adult_limit
  from public.tickets t
  where lower(t.email) = v_email;

  if v_adult_limit = 0 then
    raise exception 'no_adult_tickets';
  end if;

  select count(*)
  into v_vote_count
  from public.votes v
  where lower(v.email) = v_email;

  if v_vote_count >= v_adult_limit then
    raise exception 'vote_limit_reached';
  end if;

  insert into public.votes (email, team_id)
  values (v_email, p_team_id)
  returning * into v_vote;

  return v_vote;
end;
$$;

grant execute on function public.cast_vote(text, uuid) to anon, authenticated;
