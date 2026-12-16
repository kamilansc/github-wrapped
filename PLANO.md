# PLANO.md — GitHub Wrapped (Next.js 16 + Supabase)

Programação para Internet II · IFPI · entrega até 16/12/2026

## Decisões do projeto

- **Framework:** Next.js 16 (App Router) + TypeScript, criado com `npx create-next-app@latest --yes`
- **Banco:** Supabase, acessado só no servidor com `@supabase/supabase-js` e a chave secreta
- **Estilo:** CSS Modules, com variáveis CSS (`--bg`, `--fg`, `--accent`) para a identidade visual e as paletas
- **Hospedagem:** Vercel (Hobby)
- **Bônus escolhido:** paletas aleatórias. Cada Wrapped gerado recebe uma paleta sorteada, guardada no banco e aplicada na capa, nas telas e no resumo
- **Identidade visual:** protótipo `proposta-02-aprimorada.html` (stories 9:16, mobile primeiro, tipografia grande, números como protagonistas), com liberdade para ajustes durante a implementação. Pontos que o protótipo define e que viram base do projeto:
  - Moldura 9:16 centralizada (`container-type: size`) com medidas em `cqw`, que escalam com a largura da moldura
  - Fundo azul-escuro `#0a0a23`, destaque ciano `#00e5c3`, roxo `#7b5cff` e rosa `#e0508f`
  - Fonte principal Trebuchet MS/system-ui e fonte monoespaçada nos rótulos pequenos
  - Gradiente de fundo diferente em cada tela (`--a` e `--b`), animação de entrada com blur, contagem animada dos números e barras de progresso
  - Áreas de toque: 30% esquerdo volta, 70% direito avança
  - Avanço automático de 6 segundos por tela (valor do protótipo, pode mudar)

## Como trabalhar cada etapa

1. Pedir ao agente só aquela etapa, citando o requisito do enunciado.
2. Pedir que explique o que gerou e por que o Next.js resolve daquele jeito.
3. Rodar, testar e conferir o "Pronto quando".
4. Fazer o commit da etapa.
5. Escrever em 2 ou 3 linhas o que aprendi, na seção "Aprendi" da etapa.

Regra: se eu não consigo explicar a etapa, eu não avanço.

Prompt-modelo para o agente:

> Siga o AGENTS.md e a documentação do Next.js instalada no projeto. Vamos implementar apenas a etapa N do PLANO.md. Implemente, depois me explique cada arquivo criado e por que essa é a forma do Next.js 16 resolver isso.

## Cronograma

| Quando | Etapas |
| --- | --- |
| 14/12 (hoje) | 0 a 5: projeto no ar, rotas, layouts, dados e geração do Wrapped |
| 15/12 | 6 a 11: player, loading, erros, cache, API Routes, reações e ranking |
| 16/12 (manhã) | 12 e 13: modal de compartilhar, README, deploy final, vídeo e entrega no Classroom |

Se o tempo apertar, a ordem de corte é: modal de compartilhar com polimento, paletas extras, ranking por reações. Os 10 recursos mínimos vêm antes de qualquer extra.

---

## Etapa 0 — Preparação e primeiro deploy

**Objetivo:** ter o esqueleto publicado desde o início, para não descobrir problema de deploy no último dia.

- Criar o projeto com `npx create-next-app@latest --yes` e ler o `AGENTS.md` gerado
- Criar o repositório público no GitHub e dar o primeiro push
- Criar o projeto no Supabase, rodar o script do enunciado no SQL Editor e salvar em `supabase/schema.sql`
- A paleta não exige mudança no schema: ela é gravada pelo app dentro do `data` (jsonb), por exemplo `data.palette`. Opcional: documentar o formato em um comentário no `schema.sql`
- Criar o token pessoal do GitHub
- Configurar `.env.local` com `GITHUB_TOKEN`, `SUPABASE_URL` e `SUPABASE_SECRET_KEY`, todos sem `NEXT_PUBLIC_`
- Conectar o repositório à Vercel e cadastrar as mesmas variáveis

**Arquivos:** `supabase/schema.sql`, `.env.local` (fora do Git), `.gitignore`
**Pronto quando:** a página inicial padrão abre na URL da Vercel e `.env.local` não está no repositório.
**Commit:** `chore: projeto base, schema do banco e primeiro deploy`

**O que fiz:**
- Criei o projeto Next.js com `create-next-app` e hospedei na Vercel.
- Criei o projeto no Supabase e rodei o script SQL no SQL Editor, gerando as tabelas `wrapped` e `reactions`.
- Armazenei as chaves secretas (da API do GitHub e do Supabase) e as defini como variáveis de ambiente  no `.env.local` e na Vercel.

**O que aprendi:**

| Tema | Aprendizado |
| --- | --- |
| RLS (Row Level Security) | É uma restrição de acesso às linhas de uma tabela, definida no próprio banco. Com a chave publicável, uma operação (select, insert, update, delete) só é permitida se existir uma policy que a autorize. No meu script só há policy de leitura. |
| Chave secreta | Tem o papel `service_role`, ignora a RLS e dá acesso total ao banco. Por isso fica só no servidor: no `.env.local` e como variável de ambiente na Vercel, sem o prefixo `NEXT_PUBLIC_`. |
| Vazamento | Se a chave secreta vazar, qualquer pessoa pode ler e alterar todo o banco. É preciso apagá-la no painel e criar outra. |
| Campo `data` (jsonb) | Guarda as métricas num JSON dentro da própria linha, sem colunas separadas para cada métrica. |
| `unique (username, year)` | Garante uma única retrospectiva por usuário e ano, o que permite atualizar em vez de duplicar. |

## Etapa 1 — Sistema de Roteamento (recurso 1)

**Objetivo:** montar todas as rotas com páginas provisórias.

- Rotas estáticas: `/` e `/ranking`
- Rotas dinâmicas: `/[usuario]` e `/[usuario]/[tela]`
- Route group `(site)` envolvendo tudo
- Pastas `compartilhar/page.tsx` e `@modal/(.)compartilhar/page.tsx` com `default.tsx` (conteúdo real fica para a etapa 12)

**Arquivos:** `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/[tela]/page.tsx`
**Pronto quando:** todas as URLs abrem uma página provisória, inclusive `/torvalds/numeros`.
**Commit:** `feat: estrutura de rotas`

**O que fiz:**
- Organizei as rotas da aplicação dentro do route group app/(site) e removi o app/page.tsx padrão.
- Criei as páginas provisórias das rotas estáticas (/ e /ranking) e das rotas dinâmicas (/[usuario] e /[usuario]/[tela]).
- Estruturei a rota de compartilhamento completa ([usuario]/compartilhar/page.tsx) junto com o @modal (default.tsx e (.)compartilhar/page.tsx).
- Chequei com o build e testei todas as URLs que responderam com o conteúdo de forma esperada, inclusive /torvalds/numeros.

**Aprendi:**
| Tema | Aprendizado |
| --- | --- |
| Roteamento por pastas e (site) - App Router | Sistema da pasta app/ que transforma pastas em URLs e integra páginas, layouts, cliente e servidor em um só lugar. |
| Rotas dinâmicas | Nomes de pastas entre colchetes ([usuario], [tela]) representam as rotas dinâmicas, as quais capturam valores variáveis da URL. A função principal de uma rota dinâmica recebe o _params_ como _Promise_ e tem suas props tipadas com PageProps seguindo a documentação do Next.js 16. |
| cacheComponents e <Suspense> | Com `cacheComponents: true`, os elementos estáticos são pré-renderizados no build e Next.js exige `<Suspense>` em volta do componente dinâmico que lê `await params` na requisição. |
| @modal, (.)compartilhar e default.tsx | @modal cria um espaço paralelo sem mudar a URL; (.)compartilhar intercepta cliques internos para abrir como modal, enquanto compartilhar/page.tsx atende acesso direto/F5; default.tsx (null) evita erro quando o modal está fechado (e o modal só aparece quando {modal} estiver conectado no layout.tsx na Etapa 2). |

## Etapa 2 — Sistema de Layouts e identidade visual (recurso 2)

**Objetivo:** layout raiz, layout do player e a base visual.

- `app/layout.tsx` com `metadata` e fontes via `next/font`
- `app/(site)/[usuario]/layout.tsx` que recebe o slot `{modal}`
- `app/(site)/[usuario]/(player)/layout.tsx` com o esqueleto do player (acima de `[tela]`, onde fica a barra de progresso para não remontar entre telas; a pasta `[tela]/` vai dentro de `(player)/`)
- Variáveis CSS globais portadas do protótipo (`--bg`, `--fg`, `--ac`, `--a`, `--b`, fontes) em `globals.css`
- Fonte monoespaçada carregada com `next/font` (por exemplo, JetBrains Mono ou Geist Mono), já que o requisito pede `next/font`; a fonte principal pode continuar Trebuchet MS/system-ui ou ser trocada
- Módulo de estilo da moldura 9:16 (`container-type: size`, unidades `cqw`) e das animações (`in`, `pop`, `dr`, `fl`) em CSS Modules
- Atenção: seletores de elemento puro (como `button`, `input`, `svg` do protótipo) não funcionam isolados em CSS Modules; use classes ou `:global` com cuidado

**Arquivos:** `app/layout.tsx`, `app/globals.css`, `[usuario]/layout.tsx`, `(player)/layout.tsx` (movendo `[tela]/` para dentro de `(player)/`)

**Pronto quando:** trocar de tela não reinicia o layout do player, e o título da aba vem do `metadata`.
**Commit:** `feat: layouts raiz e do player, tokens visuais`

**O que fiz:**
- Analisei o funcionamento do arquivo layout.tsx da rota dinâmica [usuario].
- Identifiquei a função das propriedades children e modal.
- Relacionei o layout com a página principal e com o modal interceptado de compartilhamento.
- Verifiquei os usos dos arquivos default.tsx, (.)compartilhar/page.tsx e compartilhar/page.tsx.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| Função do layout | O `layout da rota usuário` envolve todas as páginas relacionadas ao usuário. |
| Propriedade `children` | Representa o conteúdo da página principal da URL atual. |
| Rota paralela `@modal` | Permite renderizar um modal independente da página principal. |
| Arquivo `default.tsx` | Serve como alternativa quando não existe uma página específica correspondente ao modal. |
| Retorno `null` | Impede que um modal padrão seja exibido. |
| Navegação interna | Pode mostrar a página de compartilhamento dentro de um modal sobre a capa. |
| Acesso direto à URL | Exibe a página de compartilhamento normalmente, como uma página completa. |

## Etapa 3 — Busca de dados e Server Components (recursos 6 e 7)

**Objetivo:** buscar no GitHub, calcular as métricas e ler/gravar no Supabase, tudo no servidor.

- `lib/github.ts`: `getUser`, `getRepos`, `getEvents`, com `Authorization: Bearer` só no servidor
- `lib/metrics.ts`: números do ano, top 5 linguagens, repositório destaque, ritmo (dia da semana e faixa de horário), com aviso dos últimos 30 dias e até 300 eventos
- `lib/supabase.ts`: cliente do servidor, sem cookies
- 404 do GitHub vira `notFound()`; 403 e 429 viram erro que sobe para o `error.tsx`
- Testar as funções com uma página provisória em Server Component

**Arquivos:** `lib/github.ts`, `lib/metrics.ts`, `lib/supabase.ts`
**Pronto quando:** uma página provisória mostra as métricas de um usuário real e o token não aparece no navegador (conferir nas ferramentas do navegador).
**Commit:** `feat: adiciona busca de dados e cálculo de métricas`

**O que foi feito:**
- Foram criadas funções no servidor para buscar usuário, repositórios e eventos públicos da API do GitHub usando o token por `Authorization: Bearer`.
- O cálculo das métricas foi separado em um módulo próprio e foi adicionada uma página provisória Server Component para testar os dados reais.
- Foi criado o cliente do Supabase sem cookies e foi implementada leitura e gravação por `upsert` com `username + year`.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| Server Components | Permitem buscar dados e acessar variáveis secretas no servidor, sem enviar o token ou a chave do banco ao navegador. |
| API do GitHub | A resposta foi dividida em usuário, repositórios e eventos; os dados públicos e o limite de 300 eventos exigem tratamento específico. |
| Métricas | Linguagens são agrupadas por repositório, o repositório destaque considera estrelas e atualização, e o ritmo usa dia da semana e faixa de horário dos eventos. |
| Tratamento de erros | O status 404 do GitHub é convertido em `notFound()` e os limites ou bloqueios 403/429 são lançados como erros do servidor. |
| Supabase no servidor | O cliente é criado com a chave secreta, sem sessão ou cookies, e é usado apenas por módulos server-side. |
| Upsert | Não é necessário verificar manualmente se o Wrapped existe: o `upsert` insere quando não há conflito e atualiza a linha existente em `username + year`. |

## Etapa 4 — Server Action `gerarWrapped` e paletas aleatórias (recurso 9, parte 1 + bônus)

**Objetivo:** formulário da Home que gera, salva e redireciona.

- `lib/palettes.ts` com 6 a 8 paletas já testadas para contraste. Modelo sugerido a partir do protótipo: fundo, texto, destaque (`--ac`) e três cores base (`c1`, `c2`, `c3`); cada tela monta seu gradiente (`--a` e `--b`) combinando duas delas por rotação, em vez de guardar cinco pares por paleta. A paleta original do protótipo (azul-escuro, ciano, roxo, rosa) pode ser uma das opções
- `gerarWrapped` em `lib/actions.ts`: valida o nome de usuário (formato do GitHub), busca e calcula, sorteia a paleta, grava em `wrapped` (upsert por `username` + `year`) com a paleta dentro de `data`, chama `updateTag` e redireciona para `/[usuario]`
- Formulário na Home como Client Component (`'use client'` só nele), com estado pendente
- Ao atualizar um Wrapped existente, a paleta já gravada é mantida

**Arquivos:** `lib/palettes.ts`, `lib/actions.ts`, `app/(site)/page.tsx`, componente do formulário
**Pronto quando:** digitar um usuário cria a linha no Supabase, redireciona para a capa, e usuários diferentes recebem paletas diferentes.
**Commit:** `feat: gerarWrapped com paleta aleatória`

**O que foi feito:**
- Foi criado um conjunto de paletas e uma Server Action para validar o usuário, buscar suas métricas, escolher ou preservar uma paleta e salvar o Wrapped.
- Foi criado um formulário Client Component com `useActionState`, exibindo estado pendente e mensagens de validação ou erro antes do redirecionamento à capa.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| Server Actions | Permitem que um formulário execute trabalho seguro no servidor, envie erros esperados ao formulário e redirecione após a gravação. |
| `useActionState` | Gerencia o estado da ação, como mensagem de retorno e indicador pendente, em um componente cliente separado da lógica server-side. |
| Upsert com JSON | O upsert combina os dados existentes com novas métricas e mantém os campos anteriores, evitando substituir a paleta junto com uma atualização. |
| Invalidação de cache | `updateTag` foi chamado na Server Action para marcar o Wrapped do usuário e preparar uma atualização imediata; a tag será consumida pelo cache nas etapas seguintes. |

## Etapa 5 — Capa e telas da retrospectiva (recurso 6, parte visual)

**Objetivo:** as 5 telas lendo do banco, em Server Components.

- Capa `/[usuario]`: avatar, nome, ano, botão "Começar" (com `<Link>`)
- Telas: `numeros`, `linguagens`, `destaque`, `ritmo`, `resumo`
- O layout aplica a paleta do Wrapped como variáveis CSS (`style` no contêiner)
- Resumo mostra os destaques e a contagem de reações (valor provisório até a etapa 11)

**Arquivos:** `lib/actions.ts`, `lib/supabase.ts`, `next.config.ts`, `[usuario]/layout.tsx`, `[usuario]/page.tsx`, `[usuario]/wrapped.module.css`, `[usuario]/(player)/[tela]/page.tsx`, `[usuario]/(player)/[tela]/TelasWrapped.tsx`
**Pronto quando:** as 5 telas abrem na ordem, cada uma com a paleta do seu Wrapped.
**Commit:** `feat: adiciona capa e telas da retrospectiva com estilização e utilização dos dados persistidos no supabase.`

**O que foi feito:**
- A geração passou a salvar o avatar recebido do GitHub em `data.avatarUrl`, separado de `data.metrics`, sem exigir mudança no schema do Supabase.
- A capa lê o Wrapped do Supabase e mostra avatar, username, ano e o link "Começar", que abre a primeira tela.
- O layout da rota do usuário aplica a paleta salva como variáveis CSS e mantém o slot do modal.
- As cinco telas (`numeros`, `linguagens`, `destaque`, `ritmo` e `resumo`) leem as métricas salvas e são Server Components; seus estilos foram organizados em um CSS Module.
- Slugs de tela inválidos e Wrapped ausente são tratados com `notFound()`. O resumo mantém as reações como conteúdo provisório.
- `next/image` foi configurado para aceitar imagens apenas do host de avatares do GitHub.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| Estrutura do JSON | `data.avatarUrl` guarda um dado do perfil, enquanto `data.metrics` fica reservado às métricas; como `data` é JSONB, não foi necessário criar uma coluna no banco. |
| Server Components | A capa e as telas leem do Supabase no servidor, sem repetir a busca de métricas na API do GitHub a cada visualização. |
| Rotas dinâmicas e `<Link>` | `[usuario]` e `[tela]` capturam partes variáveis da URL; o link "Começar" navega para a rota da primeira tela. |
| Layouts e tema | O layout compartilhado aplica a paleta por variáveis CSS, e o layout do player mantém a moldura comum às telas. |
| `params` e `<Suspense>` no Next.js 16 | `params` é assíncrono; com Cache Components, o acesso aos dados dinâmicos fica dentro de um limite `<Suspense>` com fallback. |
| `notFound()` | A validação limita `[tela]` às cinco opções e mostra a resposta de não encontrado quando o Wrapped não existe. |
| `next/image` | Imagens externas precisam de hosts autorizados em `remotePatterns`; a configuração limita o carregamento aos avatares do GitHub. |

## Etapa 6 — Sistema de Navegação e player (recurso 3)

**Objetivo:** player de stories funcional.

- Client Component do player: barra de progresso, avanço automático, clique e setas do teclado (esquerda e direita)
- `useRouter` para avançar e voltar; `<Link>` entre telas
- Tempo por tela como constante em um único lugar (6 segundos, como no protótipo; o enunciado deixa o valor em aberto)
- No protótipo tudo é uma página só com estado global; no Next.js, `PlayerClient.tsx` concentra barra, timer e controles como Client Component, renderizado pelo `(player)/layout.tsx`, que permanece Server Component. Cada tela continua sendo uma rota Server Component. Como o layout está acima de `[tela]`, o player identifica a tela atual com `useParams()` sem remontar
- Limpar timers e listeners ao sair da tela

**Arquivos:** `(player)/PlayerClient.tsx`, `(player)/telas.ts`, `(player)/layout.tsx`, `(player)/player.module.css`, `(player)/[tela]/page.tsx`, `(player)/[tela]/TelasWrapped.tsx`
**Pronto quando:** a barra avança sozinha, as setas funcionam e na última tela o player para.
**Commit:** `feat: player de stories com navegação`

**O que foi feito:**
- Foi criado `PlayerClient.tsx` para controlar o avanço automático de 6 segundos, a barra de progresso, os cliques/toques e as setas do teclado. O avanço para na última tela e voltar na primeira não navega.
- Integrada a navegação com `useRouter` para os controles e `<Link>` para permitir pular diretamente pelas etapas da barra.
- Mantidas as telas como Server Components. A lista de slugs foi extraída para `telas.ts` para ser compartilhada pelo player e pela validação das rotas.
- O layout Server Component envolve o player em `<Suspense>` para atender ao `useParams` com `cacheComponents`; timer e listener de teclado são limpos quando deixam de ser necessários.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| Client e Server Components | Layouts e páginas são Server Components por padrão. O player usa `'use client'` porque precisa de hooks, eventos do navegador e timer; as telas e a busca de dados continuam no servidor. |
| `useRouter` e `<Link>` | `useRouter` permite navegar por código, como no avanço automático e nas setas. `<Link>` é adequado para destinos conhecidos, como cada etapa da barra de progresso. |
| `useParams` | Lê os valores dos segmentos dinâmicos da URL, como `usuario` e `tela`. O layout persistente usa `tela` para atualizar a barra sem remontar. |
| `cacheComponents` e `<Suspense>` | Parâmetros dinâmicos arbitrários não são conhecidos no build; `useParams` pode suspender durante a prerenderização. `<Suspense>` fornece o fallback enquanto o Next prepara essa parte, não porque os parâmetros demorem a chegar à URL. |
| Efeitos e limpeza | `useEffect` configura o timer e o listener de teclado; a função de limpeza cancela o timer e remove o listener ao trocar de tela ou sair. |

## Etapa 7 — Loading e Streaming (recurso 4)

- `loading.tsx` nas telas da retrospectiva
- Ao menos dois `<Suspense>` independentes na Home ou no Ranking (por exemplo, "mais vistos" e "mais reagidos")

**Arquivos:** `(player)/[tela]/loading.tsx`, `page.tsx` da Home ou do Ranking
**Pronto quando:** com a rede limitada nas ferramentas do navegador, o esqueleto aparece primeiro e cada bloco da Home entra no seu tempo.
**Commit:** `feat: adiciona loading às telas da retrospectiva do wrapped e streaming à tela Home do site.`

**O que foi feito:**
- Adicionado `loading.tsx` nas telas do Wrapped para apresentar um skeleton dentro do player enquanto o conteúdo da rota é preparado.
- A Home passou a buscar "Wrapped mais vistos" e "Wrapped recentes" em Server Components assíncronos, cada um com sua própria fronteira `<Suspense>` e fallback.
- Os erros das consultas ao Supabase são lançados para não ocultar falhas de carregamento.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| `loading.tsx` | É uma convenção do App Router: o Next cria um limite `<Suspense>` para a página do segmento e usa esse componente como fallback enquanto ela está pendente. O layout do segmento não é envolvido por esse limite. |
| `<Suspense>` e streaming | Quando um Server Component assíncrono ainda aguarda uma operação, o React pode enviar o fallback e transmitir o conteúdo quando estiver pronto. Limites irmãos, como os dos componentes de Wrapped mais vistos e Wrapped recentes, permitem que partes diferentes da página sejam resolvidas independentemente. |
| `cacheComponents` | Dados dinâmicos não cacheados devem ficar sob um limite `<Suspense>`, para que a parte estática da página possa ser renderizada sem aguardar essas operações. |

## Etapa 8 — Tratamento de Erros (recurso 5)

- `not-found.tsx` em `[usuario]` para usuário inexistente
- `error.tsx` em `[tela]` com botão "Tentar de novo" (`retry`)
- Testar o 404 de um Wrapped inexistente e a recuperação de um erro inesperado durante a renderização de uma tela
- Falhas esperadas da API na geração são comunicadas pelo estado do formulário (`gerarWrapped`); elas não são tratadas pelo `error.tsx` do player

**Arquivos:** `[usuario]/not-found.tsx`, `[usuario]/layout.tsx`, `(player)/[tela]/error.tsx`, `[usuario]/compartilhar/page.tsx`, `[usuario]/@modal/(.)compartilhar/page.tsx`
**Pronto quando:** um Wrapped inexistente mostra a página 404 própria; um erro inesperado ao renderizar uma tela mostra o fallback com botão de nova tentativa.
**Commit:** `feat: adiciona tratamento de erros às telas referente ao usuario.`

**O que foi feito:**
- Criada a página 404 específica do segmento `[usuario]`, com link para voltar à Home.
- Criado o `error.tsx` das telas como Client Component, com mensagem de erro e botão **Tentar de novo**.
- A verificação de Wrapped ausente foi retirada do layout do usuário e deixada para as páginas filhas. O layout envolve o boundary `not-found.tsx`; por isso, o boundary do mesmo segmento não captura um `notFound()` lançado pelo próprio layout.
- As rotas provisórias de compartilhar e do modal passaram a verificar o Wrapped antes de exibir conteúdo, preservando o 404 que antes era garantido pelo layout.
- O botão usa `retry()` da documentação instalada do Next.js 16.5.1. Esse método tenta renderizar o segmento novamente; `reset()` apenas limpa o estado do boundary.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| Hierarquia de layouts e `not-found.tsx` | O layout envolve a página e o `not-found.tsx` do mesmo segmento. Por isso, um `notFound()` no layout não é capturado pelo boundary que está dentro dele; a decisão de 404 deve acontecer em uma página filha ou ser tratada por um segmento pai. |
| `error.tsx` | É um Client Component que funciona como Error Boundary para erros inesperados durante a renderização do segmento e de seus descendentes. Não substitui o tratamento de erros esperados de formulários e Server Actions. |
| `retry()` no Next.js 16.5.1 | A API documentada para o botão de nova tentativa re-renderiza o segmento e refaz o carregamento; `reset()` limpa o estado do boundary sem refazer a busca. |
| Erros esperados em Server Actions | A falha da API do GitHub em `gerarWrapped` é devolvida como estado do formulário. Portanto, token inválido deve ser testado pelo feedback do formulário, não pelo `error.tsx` do player. |
| Instant UI | Com `cacheComponents`, o Next valida o que consegue renderizar de imediato em desenvolvimento. Uma exceção lançada antes do boundary apropriado pode impedir essa validação e gerar o diagnóstico de segmento bloqueado. |

## Etapa 9 — Sistema de Cache (recurso 8)

- `'use cache'` + `cacheLife` + `cacheTag('wrapped-' + usuario)` nas chamadas ao GitHub e no Ranking
- Lembrar: dentro de função com `'use cache'` não dá para ler `cookies()` ou `headers()`
- `updateTag` com a mesma tag em `reagir` e no botão "Atualizar"
- Botão "Atualizar" (Server Action): busca de novo, regrava e invalida a tag

**Arquivos:** `lib/github.ts`, funções do Ranking, `lib/actions.ts`
**Pronto quando:** a segunda abertura de um Wrapped não chama o GitHub, e "Atualizar" mostra os dados novos.
**Commit:** `feat: adiciona mecanismo de cache com tags e atualização nas chamadas da api do GitHub e nas operações de buscar wrappeds mais vistos e wrappeds recentes.`

**O que foi feito:**
- As funções `getUser`, `getRepos` e `getEvents` passaram a usar cache com a tag `github-${username}`. A geração normal aproveita esse cache e não invalida a tag do GitHub.
- Criada a Server Action `atualizarWrapped`: invalida o cache do GitHub antes de buscar novamente usuário, repositórios e eventos, recalcula as métricas e atualiza o Wrapped existente pelo `upsertWrapped`, preservando sua paleta.
- Após a persistência, a action invalida as tags do Wrapped e dos rankings e redireciona para `/${username}/numeros`. Em caso de erro, mantém o usuário na tela final e apresenta uma mensagem.
- Adicionado o botão "Atualizar" somente após o conteúdo da última tela, com indicação de carregamento e bloqueio de cliques repetidos.
- ESLint e build executados com sucesso.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| Tags de cache e `updateTag` | `updateTag` expira imediatamente os dados associados à tag e pode ser usado em uma Server Action para que a próxima leitura busque dados novos. A geração normal não precisa invalidar a tag do GitHub quando deve aproveitar o cache. |
| Persistência e invalidação | Invalidar as tags do Wrapped e dos rankings somente depois de `upsertWrapped` evita anunciar dados novos no cache quando a gravação falha. Reutilizar o `upsert` também preserva a estrutura e a paleta já salvas. |
| Redirecionamento em Server Actions | Redirecionar para a primeira tela após atualizar reinicia a navegação do player e carrega os dados persistidos, sem precisar manter a tela atual nem chamar `router.refresh()`. |

## Etapa 10 — API Routes (recurso 10)

- `GET /api/wrapped/[usuario]`: JSON salvo, 404 se não existir
- `POST /api/wrapped/[usuario]/view`: chama `increment_views` no Supabase
- Disparar o registro de visualização na capa (uma vez por visita)

**Arquivos:** `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts`
**Pronto quando:** o GET devolve o JSON (e 404 para quem não existe) e o contador `views` sobe no banco.
**Commit:** `feat(etapa 10): adiciona API Routes de consulta e visualização.`

**O que foi feito:**
- Criadas as rotas GET e POST, usando `getWrapped` para localizar o Wrapped do ano corrente e respostas de erro sem detalhes internos.
- O POST chama a função `increment_views` com o ID do Wrapped encontrado.
- A capa inclui um componente cliente mínimo que registra a visualização sem atrasar a renderização e evita chamadas duplicadas do Strict Mode.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| Route Handlers no App Router | Os arquivos `route.ts` expõem métodos HTTP e recebem parâmetros dinâmicos de forma assíncrona; `Response.json` permite responder com JSON e status HTTP explícitos. |
| Reutilização do acesso ao Supabase | Reaproveitar `getWrapped` mantém a consulta alinhada à página e ao ano corrente; a função `increment_views` recebe o ID do registro para atualizar o Wrapped correto. |
| Server e Client Components | Um componente cliente pequeno pode cuidar do efeito de visualização sem transformar a página da capa em Client Component nem bloquear sua renderização. |
| Efeitos e React Strict Mode | Uma referência (`useRef`) registra o usuário já processado e impede que a repetição do efeito de desenvolvimento dispare a mesma visualização duas vezes. |
| Erros em endpoints | Respostas de erro podem informar o status adequado sem enviar detalhes internos do Supabase ao cliente, mantendo os detalhes apenas nos logs do servidor. |

## Etapa 11 — Reações e Ranking (recurso 9, parte 2)

- `reagir` com `useActionState` e estado pendente, validando o `kind` (fogo, palmas, uau)
- Contagem de reações no resumo
- `/ranking`: mais vistos e mais reagidos, com cache e tag

**Arquivos:** `lib/actions.ts`, componente de reações, `ranking/page.tsx`
**Pronto quando:** reagir grava no banco, atualiza a contagem e o Ranking reflete os dados.
**Commit:** `feat(etapa 11): adiciona funcionalidades de reações e página de ranking individual.`

**O que foi feito:**
- Criada a Server Action `registrarReacao`, validando o UUID do Wrapped e o tipo da reação antes de inserir o registro no Supabase.
- Adicionado o componente cliente `ReacoesWrapped`, com `useActionState`, estado de envio e três opções de reação: fogo, palmas e uau.
- A tela de resumo passou a carregar e mostrar a contagem de reações, atualizada após o envio por meio da invalidação da tag do Wrapped.
- Criadas as funções do ranking para consultar os Wrappeds mais vistos e mais reagidos, agregando as reações por tipo e ordenando os resultados.
- A página `/ranking` passou a apresentar os dois rankings com contagens totais e detalhamento por tipo de reação.

**Aprendi:**
| Tema | Aprendizado |
|---|---|
| Server Actions com `useActionState` | A ação recebe `FormData`, valida os dados no servidor e devolve um estado usado pelo componente cliente para indicar sucesso, erro ou envio pendente. |
| Validação dos dados da ação | O tipo da reação é limitado pelo conjunto `fogo`, `palmas` e `uau`, evitando que valores fora da interface sejam inseridos no banco. |
| Contagem e agregação no Supabase | As reações podem ser buscadas em páginas e agregadas em memória para calcular o total e a quantidade de cada tipo por Wrapped. |
| Invalidação de cache | `updateTag` invalida a tag do Wrapped e o ranking de reações após uma nova inserção, mantendo a interface alinhada ao banco. |
| Ranking composto | O ranking mais reagido usa o total de reações como critério principal e visualizações, nome e ano como desempates para resultados previsíveis. |

## Etapa 12 — Compartilhar como modal (fechamento do recurso 1)

- Conteúdo real em `compartilhar/page.tsx` (página completa) e em `@modal/(.)compartilhar/page.tsx` (modal)
- Link "Compartilhar" no resumo; botão de copiar o link público
- Conferir: clicando abre modal; abrindo a URL direto mostra a página completa

**O que foi feito:** 
- Página completa e modal com conteúdo compartilhado
- link "Compartilhar" no resumo, cópia da URL pública e fechamento do modal ao navegar para a capa ou o resumo.

**Commit:** `feat: adiciona rota interceptada do compartilhar`

**Aprendi:**

| Tema | Aprendizado |
| --- | --- |
| Rotas interceptadas e slots paralelos | O slot do modal precisa corresponder às rotas de destino e retornar `null` para fechá-lo em navegações internas; `default.tsx` cobre acessos diretos e recarregamentos. |

## Etapa 13 — Fechamento: README, deploy e vídeo

- README com como rodar localmente, variáveis de ambiente e a tabela requisito → arquivo(s) dos 10 recursos (abaixo)
- Conferir deploy na Vercel com o banco em nuvem e as variáveis certas
- Revisar `.gitignore`, repositório público e histórico de commits
- Gravar o vídeo no YouTube (público ou não listado) com a avaliação crítica do Next.js, seguindo o roteiro do enunciado
- Entregar no Classroom: link do repositório, do app e do vídeo

**Commit:** `docs: README e plano final`
**Aprendi:** _(preencher)_

---

## Tabela para o README: requisito → arquivo(s)

| # | Recurso | Arquivo(s) |
| --- | --- | --- |
| 1 | Roteamento | `app/(site)/...`, `@modal/(.)compartilhar/page.tsx` |
| 2 | Layouts | `app/layout.tsx`, `(player)/layout.tsx` |
| 3 | Navegação | componente do player |
| 4 | Loading e Streaming | `(player)/[tela]/loading.tsx`, Home/Ranking |
| 5 | Erros | `not-found.tsx`, `error.tsx` |
| 6 | Server Components | páginas em `app/(site)/` |
| 7 | Busca de dados | `lib/github.ts`, `lib/supabase.ts`, `lib/metrics.ts` |
| 8 | Cache | `lib/github.ts`, Ranking |
| 9 | Server Actions | `lib/actions.ts` |
| 10 | API Routes | `app/api/wrapped/...` |

## Anotações para o vídeo (preencher durante o desenvolvimento)

- Primeira impressão:
- Pontos positivos (com exemplo do código):
- Pontos negativos (cache, Server × Client, erros, documentação, deploy):
- Comparação com React puro ou outro framework:
- Veredito:
