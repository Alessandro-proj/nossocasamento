# Do Sim ao Nosso Lar

Aplicação privada para Alessandro e Larissa organizarem casamento, futura casa, inspirações, escolhas, tarefas, orçamento, votos, comentários, linha do tempo e histórico.

## Tecnologias

- Next.js App Router 15.5.20
- React 19
- TypeScript
- Tailwind CSS
- Lucide React
- Framer Motion
- React Hook Form
- Zod
- Recharts
- Supabase Auth, Database, Realtime e Storage

## Instalação

```bash
git clone URL_DO_REPOSITORIO
cd do-sim-ao-nosso-lar
npm install
```

## Ambiente local

```bash
cp .env.example .env.local
```

Preencha:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Nunca use `service_role`, secret key ou senha do banco no frontend.

## Executar

```bash
npm run dev
```

## Build de produção

```bash
npm run build
npm start
```

## Preparar Supabase

1. Crie um projeto no Supabase.
2. Abra SQL Editor.
3. Execute as migrations em `supabase/migrations/` na ordem numérica.
4. Crie Alessandro e Larissa em Authentication > Users.
5. Copie os UUIDs dos dois usuários.
6. Edite `supabase/setup-couple.sql`.
7. Execute `supabase/setup-couple.sql`.
8. Confirme que o bucket `couple-media` existe e está privado.
9. Teste login com as duas contas.

## Vercel

1. Envie o projeto ao GitHub.
2. Importe o repositório na Vercel.
3. Adicione as variáveis:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Aplique em Production, Preview e Development conforme desejar.
5. Faça deploy.
6. No Supabase, configure as URLs de autenticação do projeto se necessário.

## Estrutura

- `src/app`: rotas e páginas.
- `src/components`: layout, UI, formulários e módulos visuais.
- `src/services`: camada de acesso ao Supabase.
- `src/utils/supabase`: clientes browser/server/proxy.
- `src/types`: tipos de domínio e banco.
- `supabase/migrations`: schema, triggers, RLS e storage.
- `supabase/setup-couple.sql`: configuração inicial do casal.

## Imagens

As imagens iniciais ficam em `public/images/inspiracoes/`. Novos uploads usam o bucket privado `couple-media` e salvam `storage_path` no banco. A aplicação gera URLs assinadas para exibição.

## Backup

Em Configurações, use Exportar JSON. O backup inclui dados do casal, configurações, categorias, ambientes, inspirações, favoritos, escolhas, tarefas, orçamento e linha do tempo. Não inclui senhas, tokens, cookies, chaves ou URLs assinadas expiradas.

## Supabase

A aplicação usa:

- Login por e-mail e senha.
- Sessão persistente via cookies com `@supabase/ssr`.
- Proteção de rotas por `proxy.ts`.
- RLS em todas as tabelas públicas.
- Storage privado com políticas por casal.
- Realtime para inspirações, favoritos, comentários, tarefas, comparações e votos.

Veja `GUIA-SUPABASE.md` para o passo a passo detalhado.
