# Supabase

Execute os arquivos em `supabase/migrations/` na ordem numérica:

1. `001_extensions_and_functions.sql`
2. `002_profiles_and_couples.sql`
3. `003_wedding_and_house.sql`
4. `004_inspirations_and_choices.sql`
5. `005_tasks_and_budget.sql`
6. `006_timeline_settings_logs.sql`
7. `007_triggers.sql`
8. `008_rls_policies.sql`
9. `009_storage_policies.sql`

Depois:

1. Crie os usuários Alessandro e Larissa em Authentication > Users.
2. Copie os UUIDs dos dois usuários.
3. Edite `setup-couple.sql`.
4. Execute `setup-couple.sql` no SQL Editor.
5. Confirme que o bucket `couple-media` está privado.

O arquivo `seed.sql` é opcional. O setup já inclui as categorias, ambientes e eventos iniciais.
