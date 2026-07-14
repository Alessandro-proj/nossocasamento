create table if not exists public.wedding_categories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null,
  description text,
  cover_image_url text,
  status text not null default 'not_started',
  progress integer not null default 0,
  estimated_budget numeric(12,2) not null default 0,
  sort_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wedding_categories_status_check check (
    status in ('not_started', 'researching', 'deciding', 'chosen', 'contracted', 'completed')
  ),
  constraint wedding_categories_progress_check check (progress between 0 and 100),
  constraint wedding_categories_budget_check check (estimated_budget >= 0)
);

create table if not exists public.house_rooms (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null,
  description text,
  style text,
  color_palette jsonb not null default '[]'::jsonb,
  cover_image_url text,
  status text not null default 'not_started',
  progress integer not null default 0,
  estimated_budget numeric(12,2) not null default 0,
  sort_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint house_rooms_status_check check (
    status in ('not_started', 'researching', 'planning', 'chosen', 'buying', 'completed')
  ),
  constraint house_rooms_progress_check check (progress between 0 and 100),
  constraint house_rooms_budget_check check (estimated_budget >= 0),
  constraint house_rooms_palette_array_check check (jsonb_typeof(color_palette) = 'array')
);

create index if not exists wedding_categories_couple_id_idx on public.wedding_categories(couple_id);
create unique index if not exists wedding_categories_couple_name_uidx
  on public.wedding_categories(couple_id, lower(name));
create index if not exists house_rooms_couple_id_idx on public.house_rooms(couple_id);
create unique index if not exists house_rooms_couple_name_uidx
  on public.house_rooms(couple_id, lower(name));
