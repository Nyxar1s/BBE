-- =====================================================================
-- Migration 004: photo albums, new packages
-- Run once in Supabase → SQL Editor. Safe to re-run.
--
-- Also adds the columns from migrations 002 and 003, so this is the only
-- file to run if you skipped those.
-- =====================================================================

begin;

-- ---------- Bookings: columns from 002 and 003 ----------
alter table public.bookings add column if not exists service_details jsonb;
alter table public.bookings add column if not exists phone text;
alter table public.bookings add column if not exists consented_at timestamptz;

alter table public.bookings drop constraint if exists bookings_service_details_size;
alter table public.bookings add constraint bookings_service_details_size
    check (service_details is null or pg_column_size(service_details) <= 8000);

alter table public.bookings drop constraint if exists bookings_phone_format;
alter table public.bookings add constraint bookings_phone_format
    check (phone is null or phone ~ '^\+?\(?[0-9][0-9 ()-]{6,19}$');

-- ---------- Bookings: allow the new packages ----------
alter table public.bookings drop constraint if exists bookings_service_package_check;
alter table public.bookings add constraint bookings_service_package_check
    check (service_package in ('Full Service', 'Half Service', 'Customized Package',
                               'Basic Wedding Package', 'Premium Wedding Package'));

-- ---------- Albums ----------
create table if not exists public.albums (
    id            uuid primary key default gen_random_uuid(),
    title         text not null check (char_length(title) between 1 and 120),
    description   text check (char_length(description) <= 1000),
    event_date    date,
    is_published  boolean not null default false,
    sort_order    integer not null default 0,
    created_at    timestamptz not null default now()
);

alter table public.gallery
    add column if not exists album_id uuid references public.albums (id) on delete cascade;
create index if not exists gallery_album_idx on public.gallery (album_id, sort_order);

alter table public.albums enable row level security;
grant select on public.albums to anon;
grant select, insert, update, delete on public.albums to authenticated;

drop policy if exists "public reads published albums" on public.albums;
create policy "public reads published albums" on public.albums
    for select to anon, authenticated using (is_published or public.is_admin());

drop policy if exists "admins manage albums" on public.albums;
create policy "admins manage albums" on public.albums
    for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- A photo is public only if it is shown AND its album is published.
drop policy if exists "public reads published gallery" on public.gallery;
create policy "public reads published gallery" on public.gallery
    for select to anon, authenticated using (
        public.is_admin()
        or (is_published and (
            album_id is null
            or exists (select 1 from public.albums a where a.id = album_id and a.is_published)
        ))
    );

-- ---------- Group existing photos: one album per caption ----------
insert into public.albums (title, description, is_published, sort_order, created_at)
select g.caption,
       (array_agg(g.description order by g.uploaded_at desc) filter (where g.description is not null))[1],
       bool_or(g.is_published),
       min(g.sort_order),
       max(g.uploaded_at)
from public.gallery g
where g.album_id is null
  and char_length(g.caption) > 0
  and not exists (select 1 from public.albums a where a.title = g.caption)
group by g.caption;

-- In an unpublished album the album itself hides the photos, so they are marked as shown.
update public.gallery g
set album_id = a.id,
    is_published = g.is_published or not a.is_published
from (select distinct on (title) id, title, is_published from public.albums order by title, created_at desc) a
where g.album_id is null and a.title = g.caption;

commit;

-- Make the API pick up the changes immediately.
notify pgrst, 'reload schema';
