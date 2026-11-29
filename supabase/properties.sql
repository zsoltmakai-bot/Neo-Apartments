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
