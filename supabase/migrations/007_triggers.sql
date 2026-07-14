drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists couples_set_updated_at on public.couples;
create trigger couples_set_updated_at
  before update on public.couples
  for each row execute function public.set_updated_at();

drop trigger if exists wedding_categories_set_updated_at on public.wedding_categories;
create trigger wedding_categories_set_updated_at
  before update on public.wedding_categories
  for each row execute function public.set_updated_at();

drop trigger if exists house_rooms_set_updated_at on public.house_rooms;
create trigger house_rooms_set_updated_at
  before update on public.house_rooms
  for each row execute function public.set_updated_at();

drop trigger if exists inspirations_set_updated_at on public.inspirations;
create trigger inspirations_set_updated_at
  before update on public.inspirations
  for each row execute function public.set_updated_at();

drop trigger if exists comparisons_set_updated_at on public.comparisons;
create trigger comparisons_set_updated_at
  before update on public.comparisons
  for each row execute function public.set_updated_at();

drop trigger if exists comparison_votes_set_updated_at on public.comparison_votes;
create trigger comparison_votes_set_updated_at
  before update on public.comparison_votes
  for each row execute function public.set_updated_at();

drop trigger if exists comments_set_updated_at on public.comments;
create trigger comments_set_updated_at
  before update on public.comments
  for each row execute function public.set_updated_at();

drop trigger if exists choices_set_updated_at on public.choices;
create trigger choices_set_updated_at
  before update on public.choices
  for each row execute function public.set_updated_at();

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

drop trigger if exists budget_items_set_updated_at on public.budget_items;
create trigger budget_items_set_updated_at
  before update on public.budget_items
  for each row execute function public.set_updated_at();

drop trigger if exists timeline_events_set_updated_at on public.timeline_events;
create trigger timeline_events_set_updated_at
  before update on public.timeline_events
  for each row execute function public.set_updated_at();

drop trigger if exists couple_settings_set_updated_at on public.couple_settings;
create trigger couple_settings_set_updated_at
  before update on public.couple_settings
  for each row execute function public.set_updated_at();
