# Guia Supabase para Alessandro

Este guia explica como configurar o Supabase para o app **Do Sim ao Nosso Lar**.

## 1. Criar o projeto

1. Entre em [supabase.com](https://supabase.com).
2. Clique em New project.
3. Escolha nome, senha do banco e região.
4. Espere o projeto ficar pronto.

## 2. Copiar variáveis

1. Vá em Project Settings > API.
2. Copie a Project URL.
3. Copie a Publishable key.
4. No projeto local, crie `.env.local` com:

```bash
NEXT_PUBLIC_SUPABASE_URL=SUA_PROJECT_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=SUA_PUBLISHABLE_KEY
```

Não use secret key nem service role no app.

## 3. Executar migrations

1. Abra SQL Editor.
2. Execute, um por vez, os arquivos de `supabase/migrations/`:
   - `001_extensions_and_functions.sql`
   - `002_profiles_and_couples.sql`
   - `003_wedding_and_house.sql`
   - `004_inspirations_and_choices.sql`
   - `005_tasks_and_budget.sql`
   - `006_timeline_settings_logs.sql`
   - `007_triggers.sql`
   - `008_rls_policies.sql`
   - `009_storage_policies.sql`
3. Se algum erro aparecer, pare e corrija antes de continuar.

## 4. Criar Alessandro e Larissa

1. Vá em Authentication > Users.
2. Clique em Add user.
3. Crie o usuário Alessandro com e-mail e senha.
4. Crie o usuário Larissa com e-mail e senha.
5. Não precisa criar tela de cadastro no app.

## 5. Copiar UUIDs

1. Ainda em Authentication > Users, clique no usuário Alessandro.
2. Copie o campo User UID.
3. Faça o mesmo para Larissa.

## 6. Associar os dois ao casal

1. Abra `supabase/setup-couple.sql`.
2. Substitua:
   - `00000000-0000-0000-0000-000000000001` pelo UUID do Alessandro.
   - `00000000-0000-0000-0000-000000000002` pelo UUID da Larissa.
3. Cole o arquivo no SQL Editor.
4. Execute.

Esse script cria:

- Casal Alessandro & Larissa.
- Perfis com os nomes corretos.
- Associação dos dois ao mesmo casal.
- Configurações iniciais.
- Categorias do casamento.
- Ambientes da casa.
- Linha do tempo inicial.

## 7. Verificar perfis e tabelas

Vá em Table Editor e confira:

- `profiles`: deve ter Alessandro e Larissa.
- `couples`: deve ter Alessandro & Larissa.
- `couple_members`: deve ter os dois no mesmo `couple_id`.
- `wedding_categories`: deve ter as categorias iniciais.
- `house_rooms`: deve ter os ambientes iniciais.

## 8. Verificar bucket privado

1. Vá em Storage.
2. Abra o bucket `couple-media`.
3. Confirme que ele está privado.
4. Ele deve aceitar somente imagens e até 10 MB.

## 9. Testar login

1. Rode:

```bash
npm run dev
```

2. Entre com Alessandro.
3. Crie uma inspiração.
4. Saia.
5. Entre com Larissa.
6. Confira se a inspiração aparece.
7. Favorite a inspiração com Larissa.
8. Entre novamente com Alessandro e confira o favorito da Larissa.

## 10. Testar upload

1. Vá em Inspirações.
2. Clique em Adicionar inspiração.
3. Selecione uma imagem.
4. Clique em Enviar imagem.
5. Salve a inspiração.
6. No Supabase Storage, confira se o arquivo entrou em:

```text
couples/{coupleId}/wedding/
couples/{coupleId}/house/
```

## 11. Erro de RLS

Se aparecer erro de permissão:

1. Confira se o usuário está em `couple_members`.
2. Confira se o registro tem o mesmo `couple_id`.
3. Confira se a migration `008_rls_policies.sql` foi executada.
4. Para favoritos e votos, confirme que o app está usando o usuário logado, não o parceiro.

## 12. Vercel

1. Envie o projeto ao GitHub.
2. Na Vercel, importe o repositório.
3. Em Environment Variables, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Faça deploy.
5. No Supabase, em Authentication > URL Configuration, adicione a URL da Vercel se necessário.

## 13. Confirmar sincronização

Abra o app em dois navegadores diferentes:

1. Alessandro em um navegador.
2. Larissa em outro.
3. Crie uma tarefa com Alessandro.
4. Veja se Larissa recebe a atualização.
5. Vote em uma comparação com cada conta.
6. Confirme que cada um só vota por si.
