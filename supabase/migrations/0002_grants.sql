-- Table-level GRANTs for the roles Supabase Auth issues (anon, authenticated).
--
-- RLS policies control *which rows* a role can see/change, but Postgres still
-- requires the role to have the underlying table-level privilege first. Tables
-- created via the SQL editor don't automatically get Supabase's usual
-- "new table" default grants, which is why the app was hitting
-- "permission denied for table profiles" despite correct RLS policies.

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.tickets to authenticated;

grant select on public.dance_teams to anon, authenticated;
grant insert, update, delete on public.dance_teams to authenticated;

grant select, insert on public.votes to authenticated;

grant select on public.event_settings to anon, authenticated;
grant update on public.event_settings to authenticated;