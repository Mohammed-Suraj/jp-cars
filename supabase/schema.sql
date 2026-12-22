-- ============================================================================
-- Sri JP Cars Kovai — Phase 3 Supabase Schema & Security Policies
-- Run this in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Create the "cars" table (publicly safe fields only; no full registration number)
create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  variant text default '',
  year integer not null check (year >= 1990 and year <= 2035),
  km_driven integer not null check (km_driven >= 0),
  fuel text not null,
  transmission text default 'Manual',
  owners integer default 1 check (owners >= 1),
  price integer not null check (price >= 0),
  color text default '',
  registration_district text default '',
  description text default '',
  photos text[] not null default '{}',
  status text not null default 'available' check (status in ('available', 'reserved', 'sold')),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Automatically update "updated_at" every time a car row is edited
create or replace function public.handle_cars_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_cars_updated_at on public.cars;
create trigger trg_cars_updated_at
  before update on public.cars
  for each row
  execute function public.handle_cars_updated_at();

-- 3. Turn on Row Level Security (RLS) on the "cars" table
alter table public.cars enable row level security;

-- Policy 1 (Public Read): Anyone visiting the website can view cars.
drop policy if exists "Public can read cars" on public.cars;
create policy "Public can read cars"
  on public.cars
  for select
  to anon, authenticated
  using (true);

-- Policy 2 (Admin Insert): Only a logged-in admin can add a new car.
drop policy if exists "Authenticated admin can insert cars" on public.cars;
create policy "Authenticated admin can insert cars"
  on public.cars
  for insert
  to authenticated
  with check (true);

-- Policy 3 (Admin Update): Only a logged-in admin can edit a car.
drop policy if exists "Authenticated admin can update cars" on public.cars;
create policy "Authenticated admin can update cars"
  on public.cars
  for update
  to authenticated
  using (true)
  with check (true);

-- Policy 4 (Admin Delete): Only a logged-in admin can delete a car.
drop policy if exists "Authenticated admin can delete cars" on public.cars;
create policy "Authenticated admin can delete cars"
  on public.cars
  for delete
  to authenticated
  using (true);

-- 4. Create the "car-photos" Storage bucket (public read, images only, max 5 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'car-photos',
  'car-photos',
  true,
  5242880, -- 5 MB in bytes
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage Policy 1 (Public Read): Anyone can view photos inside "car-photos".
drop policy if exists "Public can view car photos" on storage.objects;
create policy "Public can view car photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'car-photos');

-- Storage Policy 2 (Admin Upload): Only a logged-in admin can upload photos.
drop policy if exists "Authenticated admin can upload car photos" on storage.objects;
create policy "Authenticated admin can upload car photos"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'car-photos');

-- Storage Policy 3 (Admin Delete): Only a logged-in admin can delete photos.
drop policy if exists "Authenticated admin can delete car photos" on storage.objects;
create policy "Authenticated admin can delete car photos"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'car-photos');
