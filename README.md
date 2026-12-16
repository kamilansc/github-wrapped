# GitHub Wrapped

Aplicação Next.js que gera uma retrospectiva anual com dados públicos do GitHub, salva o Wrapped no Supabase e apresenta as métricas em telas navegáveis.

## Requisitos

- Node.js 20.9.0 ou superior
- npm
- Projeto no Supabase com o schema da aplicação
- Token da API do GitHub

## Executar localmente

1. Instale as dependências na raiz do projeto:

   ```bash
   npm install
   ```

2. Crie um arquivo `.env.local` na raiz e configure as variáveis:

   ```env
   GITHUB_TOKEN=seu_token_do_github
   SUPABASE_URL=https://seu-projeto.supabase.co
   SUPABASE_SECRET_KEY=sua_chave_secreta_do_supabase
   ```

   `GITHUB_TOKEN` autentica as consultas à API do GitHub. `SUPABASE_URL` e `SUPABASE_SECRET_KEY` conectam o servidor ao banco. A chave secreta do Supabase e o token do GitHub são usados apenas no servidor: não os renomeie com o prefixo `NEXT_PUBLIC_` nem os compartilhe ou envie ao repositório.

3. No SQL Editor do seu projeto Supabase, execute [`supabase/schema.sql`](./supabase/schema.sql) para criar as tabelas, políticas de leitura e a função de contagem de visualizações.

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

5. Acesse [http://localhost:3000](http://localhost:3000), informe um nome de usuário do GitHub e gere o Wrapped.

Para validar a versão de produção localmente:

```bash
npm run build
npm start
```

O arquivo `.env.local` é ignorado pelo Git. Configure as mesmas variáveis de ambiente no provedor de deploy antes de publicar a aplicação.

## Requisito → arquivos

| # | Recurso | Arquivo(s) |
| --- | --- | --- |
| 1 | Roteamento | `app/(site)/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/page.tsx`, `app/(site)/[usuario]/compartilhar/page.tsx`, `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` |
| 2 | Layouts | `app/layout.tsx`, `app/(site)/[usuario]/layout.tsx`, `app/(site)/[usuario]/(player)/layout.tsx` |
| 3 | Navegação | `app/(site)/[usuario]/(player)/PlayerClient.tsx`, `app/(site)/[usuario]/(player)/telas.ts` |
| 4 | Loading e streaming | `app/(site)/[usuario]/(player)/[tela]/loading.tsx`, `app/(site)/page.tsx` |
| 5 | Erros | `app/(site)/[usuario]/not-found.tsx`, `app/(site)/[usuario]/(player)/[tela]/error.tsx` |
| 6 | Server Components | `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/page.tsx`, `app/(site)/ranking/page.tsx` |
| 7 | Busca e cálculo de dados | `lib/github.ts`, `lib/metrics.ts`, `lib/supabase.ts` |
| 8 | Cache | `lib/github.ts`, `lib/supabase.ts`, `lib/actions.ts`, `app/(site)/page.tsx` |
| 9 | Server Actions | `lib/actions.ts`, `app/GerarWrappedForm.tsx`, `app/(site)/[usuario]/(player)/AtualizarWrapped.tsx`, `app/(site)/[usuario]/(player)/[tela]/ReacoesWrapped.tsx` |
| 10 | API Routes | `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts` |
