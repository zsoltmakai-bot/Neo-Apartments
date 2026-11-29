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
