alter table public.profiles enable row level security;
alter table public.couples enable row level security;
alter table public.couple_members enable row level security;
alter table public.wedding_categories enable row level security;
alter table public.house_rooms enable row level security;
alter table public.inspirations enable row level security;
alter table public.inspiration_favorites enable row level security;
alter table public.comparisons enable row level security;
alter table public.comparison_votes enable row level security;
alter table public.comments enable row level security;
alter table public.choices enable row level security;
alter table public.tasks enable row level security;
alter table public.budget_items enable row level security;
alter table public.timeline_events enable row level security;
alter table public.couple_settings enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "profiles_select_couple_members" on public.profiles;
create policy "profiles_select_couple_members"
on public.profiles for select to authenticated
using (
  id = auth.uid()
  or exists (
    select 1
    from public.couple_members me
    join public.couple_members target_member
      on target_member.couple_id = me.couple_id
    where me.user_id = auth.uid()
      and target_member.user_id = profiles.id
  )
);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "couples_select_members" on public.couples;
create policy "couples_select_members"
on public.couples for select to authenticated
using (public.is_couple_member(id));

drop policy if exists "couples_update_members" on public.couples;
create policy "couples_update_members"
on public.couples for update to authenticated
using (public.is_couple_member(id))
with check (public.is_couple_member(id));

drop policy if exists "couple_members_select_own_couple" on public.couple_members;
create policy "couple_members_select_own_couple"
on public.couple_members for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "wedding_categories_select_members" on public.wedding_categories;
create policy "wedding_categories_select_members"
on public.wedding_categories for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "wedding_categories_insert_members" on public.wedding_categories;
create policy "wedding_categories_insert_members"
on public.wedding_categories for insert to authenticated
with check (
  public.is_couple_member(couple_id)
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "wedding_categories_update_members" on public.wedding_categories;
create policy "wedding_categories_update_members"
on public.wedding_categories for update to authenticated
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "wedding_categories_delete_members" on public.wedding_categories;
create policy "wedding_categories_delete_members"
on public.wedding_categories for delete to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "house_rooms_select_members" on public.house_rooms;
create policy "house_rooms_select_members"
on public.house_rooms for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "house_rooms_insert_members" on public.house_rooms;
create policy "house_rooms_insert_members"
on public.house_rooms for insert to authenticated
with check (
  public.is_couple_member(couple_id)
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "house_rooms_update_members" on public.house_rooms;
create policy "house_rooms_update_members"
on public.house_rooms for update to authenticated
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "house_rooms_delete_members" on public.house_rooms;
create policy "house_rooms_delete_members"
on public.house_rooms for delete to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "inspirations_select_members" on public.inspirations;
create policy "inspirations_select_members"
on public.inspirations for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "inspirations_insert_members" on public.inspirations;
create policy "inspirations_insert_members"
on public.inspirations for insert to authenticated
with check (
  public.is_couple_member(couple_id)
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "inspirations_update_members" on public.inspirations;
create policy "inspirations_update_members"
on public.inspirations for update to authenticated
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "inspirations_delete_members" on public.inspirations;
create policy "inspirations_delete_members"
on public.inspirations for delete to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "favorites_select_members" on public.inspiration_favorites;
create policy "favorites_select_members"
on public.inspiration_favorites for select to authenticated
using (
  exists (
    select 1
    from public.inspirations i
    where i.id = inspiration_favorites.inspiration_id
      and public.is_couple_member(i.couple_id)
  )
);

drop policy if exists "favorites_insert_self" on public.inspiration_favorites;
create policy "favorites_insert_self"
on public.inspiration_favorites for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1
    from public.inspirations i
    where i.id = inspiration_favorites.inspiration_id
      and public.is_couple_member(i.couple_id)
  )
);

drop policy if exists "favorites_delete_self" on public.inspiration_favorites;
create policy "favorites_delete_self"
on public.inspiration_favorites for delete to authenticated
using (
  user_id = auth.uid()
  and exists (
    select 1
    from public.inspirations i
    where i.id = inspiration_favorites.inspiration_id
      and public.is_couple_member(i.couple_id)
  )
);

drop policy if exists "comparisons_select_members" on public.comparisons;
create policy "comparisons_select_members"
on public.comparisons for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "comparisons_insert_members" on public.comparisons;
create policy "comparisons_insert_members"
on public.comparisons for insert to authenticated
with check (
  public.is_couple_member(couple_id)
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "comparisons_update_members" on public.comparisons;
create policy "comparisons_update_members"
on public.comparisons for update to authenticated
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "comparisons_delete_members" on public.comparisons;
create policy "comparisons_delete_members"
on public.comparisons for delete to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "comparison_votes_select_members" on public.comparison_votes;
create policy "comparison_votes_select_members"
on public.comparison_votes for select to authenticated
using (
  exists (
    select 1
    from public.comparisons c
    where c.id = comparison_votes.comparison_id
      and public.is_couple_member(c.couple_id)
  )
);

drop policy if exists "comparison_votes_insert_self" on public.comparison_votes;
create policy "comparison_votes_insert_self"
on public.comparison_votes for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1
    from public.comparisons c
    where c.id = comparison_votes.comparison_id
      and public.is_couple_member(c.couple_id)
      and comparison_votes.selected_inspiration_id in (
        c.option_a_inspiration_id,
        c.option_b_inspiration_id
      )
  )
);

drop policy if exists "comparison_votes_update_self" on public.comparison_votes;
create policy "comparison_votes_update_self"
on public.comparison_votes for update to authenticated
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and exists (
    select 1
    from public.comparisons c
    where c.id = comparison_votes.comparison_id
      and public.is_couple_member(c.couple_id)
      and comparison_votes.selected_inspiration_id in (
        c.option_a_inspiration_id,
        c.option_b_inspiration_id
      )
  )
);

drop policy if exists "comments_select_members" on public.comments;
create policy "comments_select_members"
on public.comments for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "comments_insert_self" on public.comments;
create policy "comments_insert_self"
on public.comments for insert to authenticated
with check (
  created_by = auth.uid()
  and public.is_couple_member(couple_id)
);

drop policy if exists "comments_update_self" on public.comments;
create policy "comments_update_self"
on public.comments for update to authenticated
using (created_by = auth.uid())
with check (created_by = auth.uid() and public.is_couple_member(couple_id));

drop policy if exists "comments_delete_self" on public.comments;
create policy "comments_delete_self"
on public.comments for delete to authenticated
using (created_by = auth.uid() and public.is_couple_member(couple_id));

drop policy if exists "choices_select_members" on public.choices;
create policy "choices_select_members"
on public.choices for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "choices_insert_members" on public.choices;
create policy "choices_insert_members"
on public.choices for insert to authenticated
with check (
  public.is_couple_member(couple_id)
  and (decided_by is null or decided_by = auth.uid())
);

drop policy if exists "choices_update_members" on public.choices;
create policy "choices_update_members"
on public.choices for update to authenticated
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "choices_delete_members" on public.choices;
create policy "choices_delete_members"
on public.choices for delete to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "tasks_select_members" on public.tasks;
create policy "tasks_select_members"
on public.tasks for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "tasks_insert_members" on public.tasks;
create policy "tasks_insert_members"
on public.tasks for insert to authenticated
with check (
  public.is_couple_member(couple_id)
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "tasks_update_members" on public.tasks;
create policy "tasks_update_members"
on public.tasks for update to authenticated
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "tasks_delete_members" on public.tasks;
create policy "tasks_delete_members"
on public.tasks for delete to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "budget_select_members" on public.budget_items;
create policy "budget_select_members"
on public.budget_items for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "budget_insert_members" on public.budget_items;
create policy "budget_insert_members"
on public.budget_items for insert to authenticated
with check (
  public.is_couple_member(couple_id)
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "budget_update_members" on public.budget_items;
create policy "budget_update_members"
on public.budget_items for update to authenticated
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "budget_delete_members" on public.budget_items;
create policy "budget_delete_members"
on public.budget_items for delete to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "timeline_select_members" on public.timeline_events;
create policy "timeline_select_members"
on public.timeline_events for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "timeline_insert_members" on public.timeline_events;
create policy "timeline_insert_members"
on public.timeline_events for insert to authenticated
with check (
  public.is_couple_member(couple_id)
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "timeline_update_members" on public.timeline_events;
create policy "timeline_update_members"
on public.timeline_events for update to authenticated
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "timeline_delete_members" on public.timeline_events;
create policy "timeline_delete_members"
on public.timeline_events for delete to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "settings_select_members" on public.couple_settings;
create policy "settings_select_members"
on public.couple_settings for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "settings_insert_members" on public.couple_settings;
create policy "settings_insert_members"
on public.couple_settings for insert to authenticated
with check (public.is_couple_member(couple_id));

drop policy if exists "settings_update_members" on public.couple_settings;
create policy "settings_update_members"
on public.couple_settings for update to authenticated
using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

drop policy if exists "settings_delete_members" on public.couple_settings;
create policy "settings_delete_members"
on public.couple_settings for delete to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "activity_select_members" on public.activity_logs;
create policy "activity_select_members"
on public.activity_logs for select to authenticated
using (public.is_couple_member(couple_id));

drop policy if exists "activity_insert_self" on public.activity_logs;
create policy "activity_insert_self"
on public.activity_logs for insert to authenticated
with check (
  user_id = auth.uid()
  and public.is_couple_member(couple_id)
);
