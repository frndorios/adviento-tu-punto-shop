-- ============================================================================
-- Adviento Libre · Esquema SQL para Supabase (Postgres + RLS + Storage)
-- ============================================================================
-- Ejecuta este script en el SQL Editor de tu proyecto de Supabase.

-- 1. Tabla principal de calendarios
create table if not exists public.advent_calendars (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  share_slug text not null unique,
  recipient_name text not null,
  sender_name text not null,
  wrapper text not null default 'giftbox' check (wrapper in ('envelope', 'giftbox', 'door')),
  theme text not null default 'burgundy' check (theme in ('burgundy', 'midnight', 'forest', 'rose')),
  year integer not null default extract(year from now())::integer,
  unlock_mode text not null default 'december' check (unlock_mode in ('december', 'all_open', 'custom_start')),
  custom_start_date date,
  snowfall boolean not null default true,
  pin_code text,
  doors jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_advent_calendars_owner on public.advent_calendars(owner_id);
create index if not exists idx_advent_calendars_slug on public.advent_calendars(share_slug);

-- Actualización automática de updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_advent_calendars_updated_at on public.advent_calendars;
create trigger trg_advent_calendars_updated_at
  before update on public.advent_calendars
  for each row execute function public.set_updated_at();

-- 2. Permisos de roles y Row Level Security (RLS)
grant usage on schema public to anon, authenticated;
grant select on table public.advent_calendars to anon;
grant select, insert, update, delete on table public.advent_calendars to authenticated;

alter table public.advent_calendars enable row level security;

-- El dueño puede leer, crear, actualizar y borrar sus propios calendarios
drop policy if exists "Owners can manage own calendars" on public.advent_calendars;
create policy "Owners can manage own calendars"
  on public.advent_calendars
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Cualquier visitante que conozca el share_slug puede ver el calendario compartido
drop policy if exists "Public can read shared calendars by slug" on public.advent_calendars;
create policy "Public can read shared calendars by slug"
  on public.advent_calendars
  for select
  using (true);

-- 3. Bucket de Storage para fotos, notas de voz y vídeos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'adviento-media',
  'adviento-media',
  true,
  20971520, -- 20 MB máximo por archivo (las fotos y vídeos se comprimen antes en el cliente)
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic',
    'audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/wav',
    'video/mp4', 'video/webm', 'video/quicktime'
  ]
)
on conflict (id) do nothing;

-- Lectura pública de archivos multimedia de calendarios compartidos
drop policy if exists "Public read adviento media" on storage.objects;
create policy "Public read adviento media"
  on storage.objects
  for select
  using (bucket_id = 'adviento-media');

-- Usuarios autenticados pueden subir/actualizar/borrar archivos dentro de su carpeta <user_id>/...
drop policy if exists "Authenticated users upload own media" on storage.objects;
create policy "Authenticated users upload own media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'adviento-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Authenticated users update own media" on storage.objects;
create policy "Authenticated users update own media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'adviento-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Authenticated users delete own media" on storage.objects;
create policy "Authenticated users delete own media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'adviento-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
