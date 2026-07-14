create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  first_name text,
  avatar_url text,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  wedding_date date,
  relationship_start_date date,
  cover_image_url text,
  main_phrase text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.couple_members (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  member_name text not null,
  member_role text not null default 'member',
  created_at timestamptz not null default now(),
  unique(couple_id, user_id)
);

create index if not exists couple_members_user_id_idx on public.couple_members(user_id);
create index if not exists couple_members_couple_id_idx on public.couple_members(couple_id);

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  metadata_display_name text;
  metadata_first_name text;
  fallback_name text;
begin
  metadata_display_name := new.raw_user_meta_data ->> 'display_name';
  metadata_first_name := new.raw_user_meta_data ->> 'first_name';
  fallback_name := split_part(coalesce(new.email, 'usuario'), '@', 1);

  insert into public.profiles (id, display_name, first_name)
  values (
    new.id,
    coalesce(nullif(metadata_display_name, ''), nullif(metadata_first_name, ''), fallback_name),
    nullif(metadata_first_name, '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
  after insert on auth.users
  for each row execute function public.handle_new_user_profile();

create or replace function public.is_couple_member(target_couple_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.couple_members
    where couple_members.couple_id = target_couple_id
      and couple_members.user_id = auth.uid()
  );
$$;
