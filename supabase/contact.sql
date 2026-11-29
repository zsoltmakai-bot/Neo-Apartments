begin;
create table if not exists public.neo_contact_settings (
  id integer primary key check (id=1),
  recipient text not null default '' check (length(recipient)<=254)
);
insert into public.neo_contact_settings(id) values(1) on conflict do nothing;
alter table public.neo_contact_settings enable row level security;
revoke all on public.neo_contact_settings from public, anon, authenticated;
grant select, update(recipient) on public.neo_contact_settings to authenticated;
grant select on public.neo_contact_settings to service_role;
drop policy if exists neo_manage_recipient on public.neo_contact_settings;
create policy neo_manage_recipient on public.neo_contact_settings for all to authenticated
using (exists(select 1 from public.neo_admin_users where user_id=(select auth.uid())))
with check (exists(select 1 from public.neo_admin_users where user_id=(select auth.uid())));

create table if not exists public.neo_contact_limits (
  token text primary key, started timestamptz not null, attempts integer not null
);
alter table public.neo_contact_limits enable row level security;
revoke all on public.neo_contact_limits from public,anon,authenticated;
grant select,insert,update,delete on public.neo_contact_limits to service_role;
create or replace function public.neo_allow_enquiry(client_token text) returns boolean
language plpgsql set search_path='' as $$
declare total integer;
begin
  delete from public.neo_contact_limits where started < now()-interval '1 day';
  insert into public.neo_contact_limits as limits(token,started,attempts)
  values(client_token,now(),1)
  on conflict(token) do update set
    attempts=case when limits.started < now()-interval '15 minutes' then 1 else limits.attempts+1 end,
    started=case when limits.started < now()-interval '15 minutes' then now() else limits.started end
  returning attempts into total;
  return total<=5;
end $$;
revoke all on function public.neo_allow_enquiry(text) from public,anon,authenticated;
grant execute on function public.neo_allow_enquiry(text) to service_role;
commit;
