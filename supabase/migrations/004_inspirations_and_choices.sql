create table if not exists public.inspirations (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  type text not null,
  wedding_category_id uuid references public.wedding_categories(id) on delete set null,
  house_room_id uuid references public.house_rooms(id) on delete set null,
  title text not null,
  description text,
  image_url text not null,
  storage_path text,
  source_url text,
  tags text[] not null default '{}',
  status text not null default 'idea',
  is_couple_choice boolean not null default false,
  estimated_price numeric(12,2),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint inspirations_type_check check (type in ('wedding', 'house')),
  constraint inspirations_status_check check (
    status in ('idea', 'favorite', 'comparing', 'chosen', 'discarded', 'purchased', 'contracted', 'completed')
  ),
  constraint inspirations_price_check check (estimated_price is null or estimated_price >= 0),
  constraint inspirations_single_context_check check (
    not (wedding_category_id is not null and house_room_id is not null)
    and (
      (type = 'wedding' and house_room_id is null)
      or (type = 'house' and wedding_category_id is null)
    )
  )
);

create table if not exists public.inspiration_favorites (
  id uuid primary key default gen_random_uuid(),
  inspiration_id uuid not null references public.inspirations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(inspiration_id, user_id)
);

create table if not exists public.comparisons (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null,
  question text,
  option_a_inspiration_id uuid not null references public.inspirations(id) on delete cascade,
  option_b_inspiration_id uuid not null references public.inspirations(id) on delete cascade,
  status text not null default 'open',
  winner_inspiration_id uuid references public.inspirations(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint comparisons_status_check check (status in ('open', 'closed', 'cancelled')),
  constraint comparisons_options_check check (option_a_inspiration_id <> option_b_inspiration_id)
);

create table if not exists public.comparison_votes (
  id uuid primary key default gen_random_uuid(),
  comparison_id uuid not null references public.comparisons(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  selected_inspiration_id uuid not null references public.inspirations(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(comparison_id, user_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  inspiration_id uuid references public.inspirations(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  content text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.choices (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  type text not null,
  inspiration_id uuid references public.inspirations(id) on delete set null,
  wedding_category_id uuid references public.wedding_categories(id) on delete set null,
  house_room_id uuid references public.house_rooms(id) on delete set null,
  title text not null,
  description text,
  decision_date date not null default current_date,
  estimated_value numeric(12,2),
  actual_value numeric(12,2),
  status text not null default 'chosen',
  decided_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint choices_type_check check (type in ('wedding', 'house')),
  constraint choices_status_check check (
    status in ('chosen', 'awaiting_quote', 'awaiting_purchase', 'purchased', 'contracted', 'completed', 'cancelled')
  ),
  constraint choices_values_check check (
    (estimated_value is null or estimated_value >= 0)
    and (actual_value is null or actual_value >= 0)
  )
);

create index if not exists inspirations_couple_id_idx on public.inspirations(couple_id);
create index if not exists inspirations_wedding_category_id_idx on public.inspirations(wedding_category_id);
create index if not exists inspirations_house_room_id_idx on public.inspirations(house_room_id);
create index if not exists inspirations_created_at_idx on public.inspirations(created_at desc);
create index if not exists inspiration_favorites_inspiration_id_idx on public.inspiration_favorites(inspiration_id);
create index if not exists comparison_votes_comparison_id_idx on public.comparison_votes(comparison_id);
create index if not exists comments_inspiration_id_idx on public.comments(inspiration_id);
create index if not exists comments_created_at_idx on public.comments(created_at desc);
