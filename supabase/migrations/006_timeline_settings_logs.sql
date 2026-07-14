create table if not exists public.timeline_events (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  event_date date not null,
  description text,
  image_url text,
  storage_path text,
  special_phrase text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.couple_settings (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null unique references public.couples(id) on delete cascade,
  wedding_date date,
  relationship_start_date date,
  main_phrase text,
  cover_image_url text,
  currency text not null default 'BRL',
  theme text not null default 'romantic',
  show_financial_values boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  description text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_couple_id_idx on public.activity_logs(couple_id);
create index if not exists activity_logs_created_at_idx on public.activity_logs(created_at desc);
create unique index if not exists timeline_events_couple_title_uidx
  on public.timeline_events(couple_id, lower(title));
