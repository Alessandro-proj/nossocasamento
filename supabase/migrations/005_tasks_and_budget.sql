create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  type text not null,
  wedding_category_id uuid references public.wedding_categories(id) on delete set null,
  house_room_id uuid references public.house_rooms(id) on delete set null,
  title text not null,
  description text,
  assigned_to uuid references auth.users(id) on delete set null,
  assigned_to_both boolean not null default false,
  due_date date,
  priority text not null default 'medium',
  status text not null default 'pending',
  kanban_column text not null default 'ideas',
  completed_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_type_check check (type in ('wedding', 'house')),
  constraint tasks_priority_check check (priority in ('low', 'medium', 'high', 'urgent')),
  constraint tasks_status_check check (status in ('pending', 'in_progress', 'waiting', 'completed', 'cancelled')),
  constraint tasks_kanban_column_check check (
    kanban_column in ('ideas', 'research', 'in_progress', 'awaiting_decision', 'completed')
  )
);

create table if not exists public.budget_items (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  type text not null,
  wedding_category_id uuid references public.wedding_categories(id) on delete set null,
  house_room_id uuid references public.house_rooms(id) on delete set null,
  title text not null,
  description text,
  supplier_name text,
  estimated_value numeric(12,2) not null default 0,
  actual_value numeric(12,2) not null default 0,
  amount_paid numeric(12,2) not null default 0,
  due_date date,
  payment_date date,
  status text not null default 'planned',
  responsible_user_id uuid references auth.users(id) on delete set null,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint budget_items_type_check check (type in ('wedding', 'house')),
  constraint budget_items_status_check check (
    status in ('planned', 'researching', 'quoted', 'partially_paid', 'paid', 'cancelled')
  ),
  constraint budget_items_values_check check (
    estimated_value >= 0 and actual_value >= 0 and amount_paid >= 0
  )
);

create index if not exists tasks_couple_id_idx on public.tasks(couple_id);
create index if not exists tasks_status_idx on public.tasks(status);
create index if not exists tasks_due_date_idx on public.tasks(due_date);
create index if not exists budget_items_couple_id_idx on public.budget_items(couple_id);
