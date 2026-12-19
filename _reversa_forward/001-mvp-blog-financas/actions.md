# Actions: MVP do Blog de Finanças (novermelho)

> Identificador: `001-mvp-blog-financas`
> Data: `2026-12-18`
> Roadmap: `_reversa_forward/001-mvp-blog-financas/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 67 |
| Paralelizáveis (`[//]`) | 25 |
| Maior cadeia de dependência | 15 |

## Fase 1, Preparação

<!-- Setup, scaffolding, migrações iniciais, configuração de infraestrutura local. -->

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T001 | Conferir `.reversa/reversa-config.json` e obter de Natan a liberação de escrita dos caminhos do scaffold; se ausente ou restrito, parar e orientar Natan (não criar/editar o arquivo) | - | - | `.reversa/reversa-config.json` | 🟡 | `[X]` |
| T002 | Executar a Etapa 1 do fluxo de design (Taste) e gerar `docs/design-brief.md` com estilo, paleta, tipografia, dials, estrutura de seções e o que evitar; aguardar aprovação de Natan antes de codar UI | T001 | - | `docs/design-brief.md` | 🟡 | `[X]` |
| T003 | Obter aprovação explícita de Natan e instalar Playwright (gratuito), adicionando o script de execução dos testes em `package.json` | T001 | - | `package.json` | 🟡 | `[X]` |
| T004 | Confirmar com Natan as decisões pendentes 🔴 antes das integrações (adaptador/hospedagem, provedor de newsletter com double opt-in, URL de apoio, domínio real, IDs GA4/AdSense, textos jurídicos/controlador/encarregado/retenção); não preencher valores por conta própria | T001 | - | — (decisão de Natan) | 🔴 | `[X]` |
| T005 | Criar `src/data/categories.json` com as 3 categorias iniciais (`curiosidades`/Curiosidades, `impostos`/Impostos, `como-funciona`/Como funciona) | T001 | `[//]` | `src/data/categories.json` | 🟡 | `[X]` |
| T006 | Remover os 5 arquivos de exemplo de `src/content/blog/` (`first-post.md`, `second-post.md`, `third-post.md`, `markdown-style-guide.md`, `using-mdx.mdx`), conforme D-16/D-03b | T001 | `[//]` | `src/content/blog/` | 🟡 | `[X]` |
| T007 | Criar `.env.example` documentando variáveis públicas (`PUBLIC_*`) e segredos de servidor da newsletter, sem valores reais | T001 | - | `.env.example` | 🟡 | `[X]` |
| T008 | Criar `src/config/site.ts` lendo e validando variáveis `PUBLIC_*` via `import.meta.env`, com fallback desativado para GA4, AdSense, apoio e newsletter e campos configuráveis da política | T007 | - | `src/config/site.ts` | 🟡 | `[X]` |
| T009 | Atualizar `src/content.config.ts` com o novo schema de `blog` (`category` via `reference('categories')`, `draft` default `true`, `heroImageAlt` obrigatório quando houver `heroImage`, `slug` opcional) e a collection `categories` (`file()` em `src/data/categories.json`) | T005, T006 | - | `src/content.config.ts` | 🟡 | `[X]` |
| T010 | Atualizar `src/consts.ts` com título e descrição do `novermelho` em português | T001 | `[//]` | `src/consts.ts` | 🟡 | `[X]` |

## Fase 2, Testes

<!-- Especificações executáveis escritas antes do núcleo; a execução e correção ocorrem em T063. -->

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T011 | Configurar `playwright.config.ts` com projects 375×812, 768×1024 e 1280×800, `webServer` com `npm run dev` em `http://localhost:4321` e artefatos fora do git | T003 | - | `playwright.config.ts` | 🟡 | `[X]` |
| T012 | Criar utilitários de teste em `tests/helpers.ts`: mock de rede (`page.route`) para GA4/AdSense e `/api/newsletter`, injeção/limpeza da chave `novermelho:cookie-consent` e checagem de console/requisições falhas | T011 | - | `tests/helpers.ts` | 🟡 | `[X]` |
| T013 | Criar fixtures de conteúdo de teste (0, 9 e 10+ artigos publicados, rascunho e categoria sem artigos) isoladas do acervo real, com preparação e limpeza antes/depois da suíte | T009, T011 | - | `tests/fixtures/content.ts` | 🟡 | `[X]` |
| T014 | Escrever `tests/navegacao.spec.ts` (execução em T063): links internos/âncoras/externos (HTTPS, `target="_blank"`, `rel="noopener noreferrer"`), menu mobile abrir/fechar, foco visível e ativação por teclado, console sem erros e sem requisições falhando nas 3 larguras | T012, T013 | `[//]` | `tests/navegacao.spec.ts` | 🟡 | `[X]` |
| T015 | Escrever `tests/listagem-categorias.spec.ts` (execução em T063): paginação com 0, 9 e 10+ itens, Anterior/Próxima inativos nas pontas, `aria-current="page"`, filtro por categoria, `?categoria=`/`&pagina=N`, restaurar ao recarregar/voltar, categoria inválida e estados vazios | T012, T013 | `[//]` | `tests/listagem-categorias.spec.ts` | 🟡 | `[X]` |
| T016 | Escrever `tests/artigos.spec.ts` (execução em T063): página própria do artigo, rascunho sem rota, metadados (`title`/description/canonical/lang), data em pt-BR, RSS só com publicados e 404 para artigo inexistente | T012, T013 | `[//]` | `tests/artigos.spec.ts` | 🟡 | `[X]` |
| T017 | Escrever `tests/consentimento.spec.ts` (execução em T063): banner sem pré-seleção e com botões de igual destaque, ausência de requisições ao Google antes do aceite, persistência/versão em `localStorage`, "Preferências de cookies", revogação com recarregamento e ausência de anúncio em 404/estados vazios/apoio | T012 | `[//]` | `tests/consentimento.spec.ts` | 🟡 | `[X]` |
| T018 | Escrever `tests/newsletter.spec.ts` (execução em T063): checkbox obrigatório desmarcado, link da Política, `trim`, mensagens exatas, estado "Enviando..." e mocks de `/api/newsletter` para 200/400/409/502/503/504 e erro de rede | T012 | `[//]` | `tests/newsletter.spec.ts` | 🟡 | `[X]` |
| T019 | Escrever `tests/google-analytics.spec.ts` (execução em T063, com rotas mockadas): `page_view` com URL/título do artigo, `tempo_leitura_artigo` só com aba visível e sem PII, ID ausente/inválido desliga e erros silenciosos | T012 | `[//]` | `tests/google-analytics.spec.ts` | 🟡 | `[X]` |
| T020 | Escrever `tests/google-adsense.spec.ts` (execução em T063, com rotas mockadas): posições home/artigo, rótulo "Publicidade", alturas reservadas, colapso de bloco vazio (`data-ad-status`), ausência de rolagem horizontal em 375 px e de anúncio em páginas vedadas | T012 | `[//]` | `tests/google-adsense.spec.ts` | 🟡 | `[X]` |
| T021 | Escrever `tests/paginas-institucionais.spec.ts` (execução em T063): `/seja-membro/` sem anúncios/login com aviso ou botão externo condicionado à URL válida, e `/politica-de-privacidade/` com seções LGPD, data de atualização e avisos/links obrigatórios do AdSense | T012 | `[//]` | `tests/paginas-institucionais.spec.ts` | 🟡 | `[X]` |

## Fase 3, Núcleo

<!-- Componentes, layout base, páginas estáticas e scripts de cliente de filtro, newsletter e consentimento. -->

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T022 | Atualizar `src/components/FormattedDate.astro` para formatar datas em português do Brasil | T002 | `[//]` | `src/components/FormattedDate.astro` | 🟡 | `[X]` |
| T023 | Atualizar `src/components/BaseHead.astro`: `title`, meta descrição, canonical, Open Graph/Twitter em pt-BR e remoção do fallback de imagem placeholder; sem scripts de GA/AdSense | T002 | `[//]` | `src/components/BaseHead.astro` | 🟡 | `[X]` |
| T024 | Atualizar `src/components/HeaderLink.astro` para o estado ativo das novas rotas (home, artigo e apoio) | T002 | `[//]` | `src/components/HeaderLink.astro` | 🟡 | `[X]` |
| T025 | Atualizar `src/components/Footer.astro`: links "Política de Privacidade" e "Preferências de cookies" e copyright do novermelho; remover "Your name here" e redes do Astro | T002 | `[//]` | `src/components/Footer.astro` | 🟡 | `[X]` |
| T026 | Atualizar `src/components/Header.astro`: marca novermelho, links Home e "Seja membro e me pague um café", menu mobile acessível; remover links e ícones do Astro | T002, T024 | - | `src/components/Header.astro` | 🟡 | `[X]` |
| T027 | Criar `src/components/CookieBanner.astro` com aviso de consentimento, botões "Aceitar" e "Recusar" de igual destaque, sem pré-seleção e link para a Política de Privacidade | T002 | `[//]` | `src/components/CookieBanner.astro` | 🟡 | `[X]` |
| T028 | Criar `src/layouts/BaseLayout.astro` como casca HTML5 única (`lang="pt-BR"`, BaseHead, Header, main, Footer, CookieBanner e link "Preferências de cookies") | T023, T025, T026, T027 | - | `src/layouts/BaseLayout.astro` | 🟡 | `[X]` |
| T029 | Criar `src/components/PostCard.astro`: card inteiro como `<a href="/blog/{slug}/">` na mesma aba, capa com `alt` (ou espaço reservado), rótulo de categoria, título e resumo | T002 | `[//]` | `src/components/PostCard.astro` | 🟡 | `[X]` |
| T030 | Criar `src/components/Pagination.astro`: Anterior, números das páginas e Próxima, estados inativos nas pontas, `aria-current="page"` e oculto quando houver até 9 artigos | T002 | `[//]` | `src/components/Pagination.astro` | 🟡 | `[X]` |
| T031 | Criar `src/components/CategoryFilter.astro`: `<select>` com rótulo associado, opção "Todas" e categorias da collection, com atributos para o filtro no cliente | T002 | `[//]` | `src/components/CategoryFilter.astro` | 🟡 | `[X]` |
| T032 | Criar `src/components/NewsletterForm.astro`: e-mail (`type="email"`, `autocomplete="email"`, `inputmode="email"`), checkbox de consentimento obrigatório e desmarcado com link para a Política, texto de finalidade/revogação, botão e área de mensagem `aria-live`; exibido conforme chave de configuração | T002, T008 | `[//]` | `src/components/NewsletterForm.astro` | 🟡 | `[X]` |
| T033 | Criar `src/components/AdSlot.astro`: contêiner com rótulo visível e acessível "Publicidade", altura reservada (250 px desktop/100 px mobile), `<ins class="adsbygoogle">` e colapso quando vazio; não renderizar com config incompleta | T002, T008 | `[//]` | `src/components/AdSlot.astro` | 🟡 | `[X]` |
| T034 | Atualizar `src/styles/global.css` conforme `docs/design-brief.md` (tokens, tipografia, layout, foco visível, responsividade); incluir `@import "tailwindcss"` apenas se o brief adotar Tailwind 4 | T002 | `[//]` | `src/styles/global.css` | 🟡 | `[X]` |
| T035 | Criar `src/scripts/category-filter.ts`: filtra os dados publicados embutidos, pagina 9 por página, atualiza grade/seletor/paginação, reflete `?categoria=`/`&pagina=N` com History API, restaura em `popstate`, ignora categoria inválida, volta à página 1 ao trocar categoria e exibe "Nenhum artigo nesta categoria." | T029, T030, T031 | - | `src/scripts/category-filter.ts` | 🟡 | `[X]` |
| T036 | Atualizar `src/pages/index.astro` como home: artigos publicados ordenados por `pubDate` decrescente, grade de `PostCard` (3×3 no desktop), `CategoryFilter`, `Pagination`, `NewsletterForm` condicional, `AdSlot` abaixo da paginação (fora do estado vazio), metadados da home e estado vazio "Nenhum artigo publicado ainda."; remover boas-vindas do Astro | T008, T009, T028, T029, T030, T031, T032, T033 | - | `src/pages/index.astro` | 🟡 | `[X]` |
| T037 | Criar `src/pages/pagina/[page].astro` com `getStaticPaths` para N ≥ 2 (somente quando houver mais de 9 publicados), listando os 9 artigos da página, com título próprio, paginação, newsletter e anúncio abaixo da paginação | T008, T009, T028, T029, T030, T032, T033 | - | `src/pages/pagina/[page].astro` | 🟡 | `[X]` |
| T038 | Remover `src/pages/blog/index.astro` (listagem `/blog` unificada na home; rota deixa de existir) | T036 | - | `src/pages/blog/index.astro` | 🟡 | `[X]` |
| T039 | Criar `src/scripts/consent.ts`: lê/grava escolha versionada em `localStorage` (`novermelho:cookie-consent`), sem pré-seleção, emite evento de mudança, reabre o banner por "Preferências de cookies" e altera/revoga recarregando a página para neutralizar scripts | T027 | - | `src/scripts/consent.ts` | 🟡 | `[X]` |
| T040 | Criar `src/scripts/newsletter.ts`: valida e-mail e consentimento, aplica `trim`, envia `fetch` ao endpoint, controla botão "Enviando...", mensagens exatas e fallback nativo; não envia requisição em falha local | T032 | - | `src/scripts/newsletter.ts` | 🟡 | `[X]` |
| T041 | Atualizar `src/layouts/BlogPost.astro`: usar BaseLayout, exibir categoria (ou "Sem categoria"), capa com `heroImageAlt`, data em pt-BR/atualização, link de volta para a home, NewsletterForm condicional e AdSlot abaixo do conteúdo | T028, T032, T033 | - | `src/layouts/BlogPost.astro` | 🟡 | `[X]` |
| T042 | Atualizar `src/pages/blog/[...slug].astro`: `getStaticPaths` só para artigos publicados (`draft !== true`), renderizar a entry com `render()` e passar a entry completa e o nome da categoria resolvida ao `BlogPost` | T009, T041 | - | `src/pages/blog/[...slug].astro` | 🟡 | `[X]` |
| T043 | Atualizar `src/pages/rss.xml.js`: listar só artigos publicados com links `/blog/{slug}/` e títulos/descrições em pt-BR | T009, T010 | - | `src/pages/rss.xml.js` | 🟡 | `[X]` |
| T044 | Criar `src/pages/seja-membro.astro`: h1 "Seja membro e me pague um café", texto de apoio voluntário sem benefícios, sem login/cadastro/formulário/anúncios; botão `<a>` para `PUBLIC_SUPPORT_URL` só quando URL HTTPS válida (`target="_blank"` e `rel="noopener noreferrer"`); sem URL exibir "O apoio estará disponível em breve." | T008, T028 | - | `src/pages/seja-membro.astro` | 🟡 | `[X]` |
| T045 | Criar `src/pages/politica-de-privacidade.astro` com a estrutura das seções LGPD e os avisos obrigatórios do AdSense (links oficiais externos com `rel="noopener noreferrer"`), data de atualização e campos jurídicos vindos de configuração, sem inventar dados | T004, T008, T028 | - | `src/pages/politica-de-privacidade.astro` | 🔴 | `[X]` |
| T046 | Criar `src/pages/404.astro` com mensagem de página/artigo não encontrado e link para a home, usando BaseLayout e sem anúncios | T028 | - | `src/pages/404.astro` | 🟡 | `[X]` |
| T047 | Preencher os textos jurídicos finais da Política de Privacidade (controlador, contato, encarregado, retenção, data de atualização e avisos finais) com o conteúdo aprovado por Natan e revisão jurídica | T004, T045 | - | `src/pages/politica-de-privacidade.astro` | 🔴 | `[X]` |

## Fase 4, Integração

<!-- Ligação dos scripts às páginas/componentes, endpoint da newsletter, adaptador de hospedagem e contratos externos (GA4, AdSense, plataforma de newsletter). -->

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T048 | Ligar `src/scripts/newsletter.ts` ao `NewsletterForm.astro` (import no `<script>` do componente), preservando o fallback nativo sem JS | T032, T040 | - | `src/components/NewsletterForm.astro` | 🟡 | `[X]` |
| T049 | Ligar `src/scripts/category-filter.ts` à home e a `/pagina/[page].astro` e embutir os dados publicados (slug, título, resumo, capa, `alt`, categoria e data) para filtro/paginação no cliente | T035, T036, T037 | `[//]` | `src/pages/index.astro` | 🟡 | `[X]` |
| T050 | Ligar `src/scripts/consent.ts` ao `CookieBanner.astro`/`BaseLayout.astro`, incluindo o link "Preferências de cookies" que reabre o banner | T027, T028, T039 | - | `src/layouts/BaseLayout.astro` | 🟡 | `[X]` |
| T051 | Implementar `src/lib/newsletter.ts`: normalização/validação no servidor, chamada à plataforma externa com segredo de ambiente, timeout de 10 s e mapeamento de resposta/erros (duplicado, indisponível, timeout); sem log de e-mail | T004, T007 | - | `src/lib/newsletter.ts` | 🔴 | `[X]` |
| T052 | Criar o endpoint `src/pages/api/newsletter.ts`: `POST` com `prerender = false`, aceita JSON e `application/x-www-form-urlencoded`, valida e-mail e consentimento, chama `src/lib/newsletter.ts`, responde 200/400/409/502/503/504 (405 para outros métodos), com mensagens exatas e sem stack trace/e-mail | T004, T008, T051 | `[//]` | `src/pages/api/newsletter.ts` | 🔴 | `[X]` |
| T053 | Obter aprovação explícita de Natan e instalar o adaptador de hospedagem escolhido para a rota sob demanda (dependência fora da stack; não instalar sem aprovação) | T003, T004 | - | `package.json` | 🔴 | `[X]` |
| T054 | Configurar o adaptador instalado em `astro.config.mjs`, mantendo `mdx`, `sitemap`, `react`, fontes locais e `@tailwindcss/vite` | T053 | - | `astro.config.mjs` | 🔴 | `[X]` |
| T055 | Atualizar `site` em `astro.config.mjs` para o domínio real aprovado por Natan (substituir `https://example.com`) | T004, T054 | - | `astro.config.mjs` | 🟡 | `[X]` |
| T056 | Implementar `src/scripts/analytics.ts`: inserir `gtag` assíncrono só com `PUBLIC_GA_ID` válido e consentimento `accepted`, inicializar `page_view` com URL/título do artigo, expor envio de evento e silenciar falhas; aplicar `ga-disable-<ID>` na revogação | T008, T039 | `[//]` | `src/scripts/analytics.ts` | 🟡 | `[X]` |
| T057 | Implementar `src/scripts/reading-time.ts`: contar apenas tempo com aba visível (`visibilitychange`), enviar `tempo_leitura_artigo` com `url_artigo`, `titulo_artigo` e `tempo_segundos` ao ocultar/sair, sem PII | T056 | - | `src/scripts/reading-time.ts` | 🟡 | `[X]` |
| T058 | Integrar `analytics.ts` no `BaseLayout` (carregamento global pós-consentimento) e `reading-time.ts` na página do artigo, sem inserir script do Google antes do aceite | T028, T041, T042, T056, T057 | - | `src/layouts/BaseLayout.astro` | 🟡 | `[X]` |
| T059 | Implementar `src/scripts/ads.ts`: inserir o script do AdSense só com `PUBLIC_ADSENSE_CLIENT`, slot válido e consentimento aceito, executar `adsbygoogle.push` por bloco, observar `data-ad-status` para recolher blocos vazios e silenciar falhas | T008, T033, T039 | - | `src/scripts/ads.ts` | 🟡 | `[X]` |
| T060 | Integrar `ads.ts` ao `AdSlot.astro` e às páginas com conteúdo (home, `/pagina/N/` e artigo), garantindo ausência de bloco e de script em 404, estados vazios e `/seja-membro/` | T033, T036, T037, T041, T059 | - | `src/components/AdSlot.astro` | 🟡 | `[X]` |

## Fase 5, Polimento

<!-- Revisão PonyTail, suíte Playwright, auditoria Impeccable, segurança e validação final. -->

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T061 | Executar `npm run build` ao final da implementação e corrigir erros de schema, rotas ou importações até o build passar sem erros | T038, T043, T044, T046, T047, T048, T049, T050, T052, T054, T055, T058, T060 | - | — (validação de build) | 🟡 | `[X]` |
| T062 | Rodar a revisão PonyTail sobre o diff implementado e aplicar os cortes que fizerem sentido, sem remover itens exigidos pelo `docs/design-brief.md` | T061 | - | — (diff do MVP) | 🟡 | `[X]` |
| T063 | Executar a suíte Playwright nas larguras 375, 768 e 1280 px e corrigir o código até todos os testes passarem, sem erros de console nem requisições falhando (não alterar teste sem justificar erro do teste) | T014, T015, T016, T017, T018, T019, T020, T021, T062 | - | `tests/` | 🟡 | `[X]` |
| T064 | Executar a auditoria Impeccable (acessibilidade, performance, responsividade e crítica de UX) e gerar `docs/audit-report.md` com os problemas priorizados por gravidade; apresentar a Natan sem corrigir por conta própria | T063 | - | `docs/audit-report.md` | 🟡 | `[X]` |
| T065 | Aplicar as correções escolhidas por Natan a partir de `docs/audit-report.md`, sem ampliar o escopo aprovado | T064 | - | — (conforme relatório) | 🟡 | `[X]` |
| T066 | Rodar `npm run build` e a suíte Playwright após as correções da auditoria e corrigir regressões até tudo passar | T065 | - | `tests/` | 🟡 | `[X]` |
| T067 | Revisar segurança e privacidade final: confirmar `.env` fora do git, `.env.example` sem segredos, nenhum e-mail em logs, nenhum Lorem Ipsum do scaffold em página pública, links externos com `target="_blank"` e `rel="noopener noreferrer"` e data de atualização da Política | T066 | - | — (checklist de segurança) | 🟡 | `[X]` |

## Notas de execução

<!--
Reservado para /reversa-coding registrar avisos ou observações que surgiram durante a execução.
Não use isso para corrigir ações, edits manuais ficam fora desse arquivo, vão direto no código.
-->

- **T004 (decisões de Natan em 2026-12-18):** adaptador `@astrojs/node` (`standalone`); newsletter sem provedor definido (implementação genérica em `src/lib/newsletter.ts` com fallback desligado, responde 503 até configurar `NEWSLETTER_API_*`); URL de apoio vazia (aviso "em breve"); domínio mantido `https://example.com`; IDs de GA4/AdSense desligados por configuração; dados jurídicos da Política parametrizados por variáveis `PUBLIC_*` (textos finais pendentes de revisão jurídica).
- **T006 e T038:** remoção de arquivos pré-existentes do scaffold confirmada por Natan antes de apagar (5 posts de exemplo e `src/pages/blog/index.astro`).
- **T011 (ajuste de implementação):** o Astro 7 só permite um `astro dev` por projeto (lock) e servidores de desenvolvimento compartilham o cache `.astro/`; para testar três cenários isolados (acervo `full`, acervo `empty` e integrações desligadas), o `webServer` do Playwright chama `tests/servers/start.mjs`, que gera três builds de produção em `.test-dist/` (ignorado no git) com `BLOG_CONTENT_DIR` e variáveis de teste, e sobe os servidores em 4321/4322/4323. O fluxo de desenvolvimento continua `npm run dev`.
- **T013:** fixtures em `tests/fixtures/content/{full,empty}` (19 publicados + 1 rascunho no conjunto full) isoladas do acervo real via `BLOG_CONTENT_DIR` em `src/content.config.ts`.
- **T034:** Rethink Sans auto-hospedada em `src/assets/fonts/rethink-sans-latin.woff2` (baixada do Google Fonts; sem requisição a terceiros em runtime), configurada via `fontProviders.local()` em `astro.config.mjs`.
- **T047/T055:** executados conforme decisão de Natan em T004: Política com campos jurídicos lidos de configuração (exibe "A definir" quando vazios) e `site` mantido em `https://example.com`. Recomendações registradas em `docs/audit-report.md` antes de publicar.
- **T062 (PonyTail):** cortes aplicados no diff (alias e branch redundantes em `ads.ts`, `urlFor` e `dataset` sem uso em `category-filter.ts`, seletor CSS `.checkout` inexistente, prop `slug`/classe legada/byline sem uso em `BlogPost.astro`, `optionalText` sem uso em `site.ts`, classe sem uso em `AdSlot.astro`).
- **T064 (Impeccable):** auditoria apenas documentada em `docs/audit-report.md` (nota 16/20; 15 achados: 0 P0, 4 P1, 5 P2, 6 P3). T065–T067 aguardam a escolha de Natan.
- **T065:** Natan escolheu corrigir P1, P2 e P3 e criou o domínio `novermelho.blog.naferreira.com.br` (aplicado em `astro.config.mjs`; P1 3 resolvido). Correções aplicadas: headings dos cards em `<h2>`, remoção de `src/pages/about.astro` e dos 6 placeholders `blog-placeholder-*.jpg`, capa/3 primeiros cards sem lazy loading, alvos de toque de 44 px (marca, rodapé, checkbox dentro do label), fato do herói gerado das categorias, menu mobile com trava de rolagem e contenção de foco, `aria-describedby` no checkbox, rótulo de anúncio sem duplicação acessível, tabelas da Política em `.table-wrap`, fallback HTML da newsletter estilizado e integração `react()` removida do `astro.config.mjs` (sem chunk React no build). Pendências mantidas: dados jurídicos (`PUBLIC_*`), provedor de newsletter com double opt-in e IDs reais de GA4/AdSense — integrações desligadas por configuração.
- **T066:** após as correções, `npm run build` concluiu sem erros e a suíte Playwright passou com **132 testes** (44 cenários × 3 larguras); testes de teclado/canonical atualizados para o menu em folha cheia e o novo domínio; `tests/servers/start.mjs` agora roda os três servidores de teste no mesmo processo Node (sem servidores órfãos).
- **T067:** checklist final confirmado: `.env` ausente e ignorado pelo git; `.env.example` sem segredos; 0 `console.*` em `src/`; 0 Lorem Ipsum/"About Me"/"Astronaut" em `src/` e `dist/client/`; `/about/` fora do build; links externos `https://` com `target="_blank"` e `rel="noopener noreferrer"`; canonical/sitemap em `https://novermelho.blog.naferreira.com.br`; detector Impeccable reexecutado com `[]`; varredura de contraste/alvos/rolagem sem achados. Data da Política depende de `PUBLIC_POLICY_UPDATED_AT` (18 de dezembro de 2026 no ambiente de teste) — preencher junto com os demais dados jurídicos em produção.
- **Incidente operacional:** durante a limpeza de processos do Astro, um `astro dev` do projeto `ramos-country` (outra pasta, em segundo plano) foi encerrado por engano; se necessário, reiniciar com `astro dev --background`.

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-18 | Versão inicial gerada por `/reversa-to-do` | reversa |
