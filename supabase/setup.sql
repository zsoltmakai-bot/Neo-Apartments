begin;

create table if not exists public.neo_admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.neo_admin_users enable row level security;
revoke all on public.neo_admin_users from public, anon, authenticated;
grant select on public.neo_admin_users to authenticated;

drop policy if exists "Neo admins can read own membership" on public.neo_admin_users;
create policy "Neo admins can read own membership"
  on public.neo_admin_users for select to authenticated
  using (user_id = (select auth.uid()));

create table if not exists public.neo_site_content (
  id integer primary key check (id = 1),
  content jsonb not null default '{}'::jsonb
    check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 262144),
  revision uuid not null default gen_random_uuid()
);

insert into public.neo_site_content (id) values (1) on conflict (id) do nothing;

alter table public.neo_site_content enable row level security;
revoke all on public.neo_site_content from public, anon, authenticated;
grant select on public.neo_site_content to anon, authenticated;
grant update (content, revision) on public.neo_site_content to authenticated;

drop policy if exists "Anyone can read published Neo content" on public.neo_site_content;
create policy "Anyone can read published Neo content"
  on public.neo_site_content for select to anon, authenticated
  using (id = 1);

drop policy if exists "Neo admins can publish website content" on public.neo_site_content;
create policy "Neo admins can publish website content"
  on public.neo_site_content for update to authenticated
  using (id = 1 and exists (
    select 1 from public.neo_admin_users where user_id = (select auth.uid())
  ))
  with check (id = 1 and exists (
    select 1 from public.neo_admin_users where user_id = (select auth.uid())
  ));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'neo-site-images', 'neo-site-images', true, 8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Neo admins can upload website images" on storage.objects;
create policy "Neo admins can upload website images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'neo-site-images'
    and name ~ '^(logo|hero)/[0-9a-f-]{36}\.(jpg|png|webp|avif)$'
    and exists (
      select 1 from public.neo_admin_users where user_id = (select auth.uid())
    )
  );

-- Restrict this bucket even when older storage policies allow broader writes.
drop policy if exists "Protect Neo image uploads" on storage.objects;
create policy "Protect Neo image uploads"
  on storage.objects as restrictive for insert to authenticated
  with check (
    bucket_id <> 'neo-site-images' or (
      name ~ '^(logo|hero)/[0-9a-f-]{36}\.(jpg|png|webp|avif)$'
      and exists (
        select 1 from public.neo_admin_users where user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "Block anonymous Neo image uploads" on storage.objects;
create policy "Block anonymous Neo image uploads"
  on storage.objects as restrictive for insert to anon
  with check (bucket_id <> 'neo-site-images');

drop policy if exists "Keep published Neo images immutable" on storage.objects;
create policy "Keep published Neo images immutable"
  on storage.objects as restrictive for update to anon, authenticated
  using (bucket_id <> 'neo-site-images')
  with check (bucket_id <> 'neo-site-images');

drop policy if exists "Protect published Neo images from deletion" on storage.objects;
create policy "Protect published Neo images from deletion"
  on storage.objects as restrictive for delete to anon, authenticated
  using (bucket_id <> 'neo-site-images');

commit;
begin;
create table if not exists public.neo_property_drafts (
  id uuid primary key,
  draft jsonb not null check (jsonb_typeof(draft->'fields') = 'object' and jsonb_typeof(draft->'photos') = 'array'),
  status text not null check (status in ('Draft','Published','Inactive')),
  revision uuid not null default gen_random_uuid(),
  action text not null check (action in ('save','publish','deactivate'))
);
create table if not exists public.neo_property_listings (
  id uuid primary key references public.neo_property_drafts(id) on delete cascade,
  data jsonb not null,
  published_at timestamptz not null default now()
);
alter table public.neo_property_drafts enable row level security;
alter table public.neo_property_listings enable row level security;
revoke all on public.neo_property_drafts, public.neo_property_listings from public, anon, authenticated;
grant select, insert, update on public.neo_property_drafts to authenticated;
grant select on public.neo_property_listings to anon, authenticated;
drop policy if exists neo_admin_properties on public.neo_property_drafts;
create policy neo_admin_properties on public.neo_property_drafts for all to authenticated
using (exists (select 1 from public.neo_admin_users where user_id = (select auth.uid())))
with check (exists (select 1 from public.neo_admin_users where user_id = (select auth.uid())));
drop policy if exists neo_public_properties on public.neo_property_listings;
create policy neo_public_properties on public.neo_property_listings for select to anon, authenticated using (true);

create or replace function public.neo_property_status() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := gen_random_uuid();
  if new.action = 'publish' then
    new.status := 'Published';
  elsif new.action = 'deactivate' then
    new.status := 'Inactive';
  elsif tg_op = 'INSERT' then
    new.status := 'Draft';
  else
    new.status := old.status;
  end if;
  return new;
end $$;
drop trigger if exists neo_set_status on public.neo_property_drafts;
create trigger neo_set_status before insert or update on public.neo_property_drafts
for each row execute function public.neo_property_status();

create or replace function public.neo_publish_property() returns trigger
language plpgsql security definer set search_path = '' as $$
declare f jsonb := new.draft->'fields'; photo text;
begin
  if new.action = 'deactivate' then
    delete from public.neo_property_listings where id = new.id;
  elsif new.action = 'publish' then
    if coalesce(trim(f->>'Title'),'') = '' or coalesce(trim(f->>'City'),'') = ''
       or coalesce(trim(f->>'Description'),'') = '' or coalesce(trim(f->>'Price'),'') = ''
       or jsonb_array_length(new.draft->'photos') < 1 then
      raise exception 'Add a title, city, description, price and cover photo before publishing.';
    end if;
    for photo in select jsonb_array_elements_text(new.draft->'photos') loop
      if split_part(photo,'/',1) <> new.id::text then raise exception 'Invalid property photo'; end if;
    end loop;
    if f->>'Hide street' = 'Yes' then f := f - 'Street' - 'House number'; end if;
    if f->>'Hide house number' = 'Yes' then f := f - 'House number'; end if;
    f := f - array['Hide street','Hide house number','Land registry number','Agency reference','Agent reference','Listing reference'];
    insert into public.neo_property_listings (id,data) values
      (new.id,jsonb_build_object('fields',f,'photos',new.draft->'photos'))
      on conflict (id) do update set data = excluded.data, published_at = now();
  end if;
  return new;
end $$;
revoke all on function public.neo_publish_property() from public, anon, authenticated;
drop trigger if exists neo_publish_listing on public.neo_property_drafts;
create trigger neo_publish_listing after insert or update on public.neo_property_drafts
for each row execute function public.neo_publish_property();

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('neo-property-photos','neo-property-photos',false,8388608,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;
drop policy if exists neo_property_photo_upload on storage.objects;
create policy neo_property_photo_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'neo-property-photos' and name ~ '^[a-f0-9-]{36}/[a-f0-9-]{36}\.(jpg|png|webp|avif)$'
  and exists (select 1 from public.neo_admin_users where user_id = (select auth.uid()))
);
drop policy if exists neo_property_photo_admin on storage.objects;
create policy neo_property_photo_admin on storage.objects for select to authenticated using (
  bucket_id = 'neo-property-photos' and exists (select 1 from public.neo_admin_users where user_id = (select auth.uid()))
);
drop policy if exists neo_property_photo_public on storage.objects;
create policy neo_property_photo_public on storage.objects for select to anon, authenticated using (
  bucket_id = 'neo-property-photos' and exists (
    select 1 from public.neo_property_listings p where p.id::text = split_part(name,'/',1) and (p.data->'photos') ? name
  )
);
-- Keep legacy storage policies from exposing drafts or replacing gallery files.
drop policy if exists neo_photo_anon_read_guard on storage.objects;
create policy neo_photo_anon_read_guard on storage.objects as restrictive for select to anon
using (bucket_id <> 'neo-property-photos' or exists (
  select 1 from public.neo_property_listings p where p.id::text = split_part(name,'/',1) and (p.data->'photos') ? name
));
drop policy if exists neo_photo_member_read_guard on storage.objects;
create policy neo_photo_member_read_guard on storage.objects as restrictive for select to authenticated
using (bucket_id <> 'neo-property-photos' or exists (
  select 1 from public.neo_admin_users where user_id=(select auth.uid())
) or exists (
  select 1 from public.neo_property_listings p where p.id::text = split_part(name,'/',1) and (p.data->'photos') ? name
));
drop policy if exists neo_photo_anon_insert_guard on storage.objects;
create policy neo_photo_anon_insert_guard on storage.objects as restrictive for insert to anon
with check (bucket_id <> 'neo-property-photos');
drop policy if exists neo_photo_member_insert_guard on storage.objects;
create policy neo_photo_member_insert_guard on storage.objects as restrictive for insert to authenticated
with check (bucket_id <> 'neo-property-photos' or exists (
  select 1 from public.neo_admin_users where user_id=(select auth.uid())
));
drop policy if exists neo_photo_replace_guard on storage.objects;
create policy neo_photo_replace_guard on storage.objects as restrictive for update to anon, authenticated
using (bucket_id <> 'neo-property-photos') with check (bucket_id <> 'neo-property-photos');
drop policy if exists neo_photo_delete_guard on storage.objects;
create policy neo_photo_delete_guard on storage.objects as restrictive for delete to anon, authenticated
using (bucket_id <> 'neo-property-photos');
commit;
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
