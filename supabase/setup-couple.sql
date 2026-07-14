-- Execute este arquivo depois de:
-- 1. Criar Alessandro e Larissa em Authentication > Users.
-- 2. Copiar os UUIDs reais dos dois usuários.
-- 3. Substituir os UUIDs abaixo.

begin;

do $$
declare
  alessandro_id uuid := '00000000-0000-0000-0000-000000000001'::uuid; -- Substituir
  larissa_id uuid := '00000000-0000-0000-0000-000000000002'::uuid; -- Substituir
  couple_uuid uuid;
begin
  if alessandro_id = '00000000-0000-0000-0000-000000000001'::uuid
     or larissa_id = '00000000-0000-0000-0000-000000000002'::uuid then
    raise exception 'Substitua alessandro_id e larissa_id pelos UUIDs reais antes de executar.';
  end if;

  insert into public.couples (
    name,
    slug,
    relationship_start_date,
    cover_image_url,
    main_phrase
  )
  values (
    'Alessandro & Larissa',
    'alessandro-larissa',
    date '2025-05-04',
    '/images/inspiracoes/casamento-convite-floral.png',
    'Planejando o nosso casamento, construindo o nosso lar e escrevendo juntos o futuro que sempre sonhamos.'
  )
  on conflict (slug) do update
  set
    name = excluded.name,
    relationship_start_date = excluded.relationship_start_date,
    cover_image_url = excluded.cover_image_url,
    main_phrase = excluded.main_phrase
  returning id into couple_uuid;

  insert into public.couple_members (couple_id, user_id, member_name, member_role)
  values
    (couple_uuid, alessandro_id, 'Alessandro', 'member'),
    (couple_uuid, larissa_id, 'Larissa', 'member')
  on conflict (couple_id, user_id) do update
  set member_name = excluded.member_name,
      member_role = excluded.member_role;

  insert into public.profiles (id, display_name, first_name)
  values (alessandro_id, 'Alessandro', 'Alessandro')
  on conflict (id) do update
  set display_name = excluded.display_name,
      first_name = excluded.first_name;

  insert into public.profiles (id, display_name, first_name)
  values (larissa_id, 'Larissa', 'Larissa')
  on conflict (id) do update
  set display_name = excluded.display_name,
      first_name = excluded.first_name;

  insert into public.couple_settings (
    couple_id,
    relationship_start_date,
    main_phrase,
    cover_image_url,
    currency,
    theme,
    show_financial_values
  )
  values (
    couple_uuid,
    date '2025-05-04',
    'Planejando o nosso casamento, construindo o nosso lar e escrevendo juntos o futuro que sempre sonhamos.',
    '/images/inspiracoes/casamento-convite-floral.png',
    'BRL',
    'Floral elegante, rosé e dourado',
    true
  )
  on conflict (couple_id) do update
  set
    relationship_start_date = excluded.relationship_start_date,
    main_phrase = excluded.main_phrase,
    cover_image_url = excluded.cover_image_url,
    currency = excluded.currency,
    theme = excluded.theme,
    show_financial_values = excluded.show_financial_values;

  insert into public.wedding_categories (
    couple_id, name, description, cover_image_url, status, progress, estimated_budget, sort_order, created_by
  )
  values
    (couple_uuid, 'Local da cerimônia', 'Escolher o lugar onde o sim vai acontecer.', '/images/inspiracoes/casamento-padrinhos-cinza.png', 'researching', 25, 12000, 1, alessandro_id),
    (couple_uuid, 'Local da recepção', 'Definir o espaço para celebrar com família e amigos.', '/images/inspiracoes/casamento-decoracao-vinho.png', 'researching', 30, 18000, 2, alessandro_id),
    (couple_uuid, 'Decoração', 'Toalhas vinho, cadeiras brancas, taças âmbar e flores delicadas.', '/images/inspiracoes/casamento-decoracao-vinho.png', 'researching', 40, 9000, 3, larissa_id),
    (couple_uuid, 'Convites', 'Convite floral elegante em branco, rosé, verde sálvia e dourado.', '/images/inspiracoes/casamento-convite-floral.png', 'chosen', 80, 1400, 4, larissa_id),
    (couple_uuid, 'Roupa do noivo', 'Definir traje do Alessandro.', '/images/inspiracoes/casamento-padrinhos-cinza.png', 'not_started', 10, 2800, 5, alessandro_id),
    (couple_uuid, 'Vestido da noiva', 'Guardar referências para a Larissa escolher com calma.', '/images/inspiracoes/casamento-convite-floral.png', 'researching', 20, 6500, 6, larissa_id),
    (couple_uuid, 'Padrinhos', 'Ternos cinza-claro para os padrinhos.', '/images/inspiracoes/casamento-padrinhos-cinza.png', 'chosen', 70, 0, 7, larissa_id),
    (couple_uuid, 'Madrinhas', 'Definir paleta e vestidos das madrinhas.', '/images/inspiracoes/casamento-convite-floral.png', 'not_started', 10, 0, 8, larissa_id),
    (couple_uuid, 'Alianças', 'Pesquisar modelos e valores.', '/images/inspiracoes/casamento-convite-floral.png', 'researching', 25, 3500, 9, alessandro_id),
    (couple_uuid, 'Fotografia', 'Escolher registros naturais e românticos.', '/images/inspiracoes/casamento-padrinhos-cinza.png', 'researching', 30, 5500, 10, alessandro_id),
    (couple_uuid, 'Filmagem', 'Pesquisar vídeo do casamento.', '/images/inspiracoes/casamento-decoracao-vinho.png', 'not_started', 5, 4500, 11, alessandro_id),
    (couple_uuid, 'Buffet', 'Definir menu e experiência dos convidados.', '/images/inspiracoes/casamento-decoracao-vinho.png', 'not_started', 10, 16000, 12, alessandro_id),
    (couple_uuid, 'Bolo e doces', 'Pesquisar bolo, doces e mesa de sobremesas.', '/images/inspiracoes/casamento-decoracao-vinho.png', 'not_started', 10, 4500, 13, larissa_id),
    (couple_uuid, 'Música', 'Definir trilha da cerimônia e festa.', '/images/inspiracoes/casamento-decoracao-vinho.png', 'not_started', 10, 4500, 14, alessandro_id),
    (couple_uuid, 'Lembrancinhas', 'Escolher lembranças delicadas para os convidados.', '/images/inspiracoes/casamento-convite-floral.png', 'not_started', 5, 1200, 15, larissa_id),
    (couple_uuid, 'Lista de convidados', 'Organizar convidados e confirmações.', '/images/inspiracoes/casamento-convite-floral.png', 'researching', 20, 0, 16, alessandro_id),
    (couple_uuid, 'Lua de mel', 'Levantar destinos para depois do casamento.', '/images/inspiracoes/casamento-convite-floral.png', 'researching', 20, 12000, 17, larissa_id)
  on conflict do nothing;

  insert into public.house_rooms (
    couple_id, name, description, style, color_palette, cover_image_url, status, progress, estimated_budget, sort_order, created_by
  )
  values
    (couple_uuid, 'Fachada', 'Entrada contemporânea e acolhedora.', 'contemporâneo acolhedor', '["Branco quente", "Madeira", "Preto suave"]'::jsonb, null, 'not_started', 12, 18000, 1, alessandro_id),
    (couple_uuid, 'Sala', 'Paleta aprovada: marrom e bege.', 'aconchegante contemporâneo', '["Marrom", "Bege", "Madeira"]'::jsonb, '/images/inspiracoes/casa-sala-bege-madeira.png', 'planning', 55, 22000, 2, larissa_id),
    (couple_uuid, 'Sala de jantar', 'Mesa para receber com conforto.', 'integrado elegante', '["Bege", "Madeira", "Dourado suave"]'::jsonb, '/images/inspiracoes/casa-sala-bege-madeira.png', 'researching', 35, 12000, 3, larissa_id),
    (couple_uuid, 'Cozinha', 'Paleta aprovada: preto e cinza.', 'moderno funcional', '["Preto", "Cinza", "Branco"]'::jsonb, '/images/inspiracoes/casa-cozinha-preto-cinza.png', 'planning', 45, 30000, 4, larissa_id),
    (couple_uuid, 'Quarto do casal', 'Paleta aprovada: cinza e branco.', 'minimalista acolhedor', '["Cinza", "Branco"]'::jsonb, null, 'researching', 22, 16000, 5, larissa_id),
    (couple_uuid, 'Closet', 'Organização clara e funcional.', 'organizado e claro', '["Branco", "Cinza claro", "Madeira"]'::jsonb, null, 'not_started', 15, 14000, 6, alessandro_id),
    (couple_uuid, 'Banheiro', 'Paleta aprovada: preto e branco.', 'sofisticado preto e branco', '["Preto", "Branco"]'::jsonb, '/images/inspiracoes/casa-banheiro-preto-branco.png', 'planning', 52, 18000, 7, larissa_id),
    (couple_uuid, 'Escritório', 'Espaço calmo e produtivo.', 'calmo e produtivo', '["Cinza claro", "Madeira", "Branco"]'::jsonb, null, 'not_started', 10, 9000, 8, alessandro_id),
    (couple_uuid, 'Quarto do nosso filho(a)', 'Quarto carinhoso, confortável e preparado para o futuro da família.', 'infantil acolhedor', '["Branco", "Bege", "Cinza claro"]'::jsonb, null, 'not_started', 8, 10000, 9, larissa_id),
    (couple_uuid, 'Área externa', 'Área verde para descanso.', 'verde e relaxante', '["Verde sálvia", "Madeira", "Branco"]'::jsonb, null, 'not_started', 18, 15000, 10, alessandro_id),
    (couple_uuid, 'Garagem', 'Área prática e limpa.', 'prática e limpa', '["Cinza", "Branco", "Preto suave"]'::jsonb, null, 'not_started', 8, 7000, 11, alessandro_id),
    (couple_uuid, 'Lavanderia', 'Área funcional e discreta.', 'funcional discreta', '["Branco", "Cinza claro", "Preto suave"]'::jsonb, null, 'not_started', 16, 8000, 12, larissa_id)
  on conflict do nothing;

  insert into public.timeline_events (
    couple_id, title, event_date, description, image_url, special_phrase, created_by
  )
  values
    (couple_uuid, 'Início do relacionamento', date '2025-05-04', 'O começo da história de Alessandro e Larissa.', '/images/historia/inicio-relacionamento.png', 'Foi ali que o futuro começou a ganhar nome.', alessandro_id),
    (couple_uuid, 'Começo dos planos do casamento', date '2026-07-13', 'As primeiras decisões começaram a sair do coração e virar planejamento.', '/images/inspiracoes/casamento-decoracao-vinho.png', 'Do sim ao nosso lar.', larissa_id),
    (couple_uuid, 'Primeiras inspirações da nossa casa', current_date, 'Sala marrom e bege, cozinha preto e cinza, quarto cinza e branco, banheiro preto e branco.', '/images/inspiracoes/casa-sala-bege-madeira.png', 'Cada ambiente com um pedacinho da vida que vem.', larissa_id)
  on conflict do nothing;

  insert into public.activity_logs (
    couple_id, user_id, action, entity_type, description
  )
  values (
    couple_uuid,
    larissa_id,
    'setup',
    'couple',
    'configurou o casal Alessandro & Larissa no Supabase.'
  );
end $$;

commit;
