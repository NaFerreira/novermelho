# Legacy Impact: MVP do Blog de Finanças (novermelho)

> Feature: `001-mvp-blog-financas`
> Data: `2026-12-18`
> Política de edição do legado: **`allowLegacyEdits: true`** — `allowedPaths`: `src/**`, `tests/**`, `docs/**`, `astro.config.mjs`, `playwright.config.ts`, `package.json`, `package-lock.json`, `.env.example`, `.gitignore`, `node_modules/**`.

Feature greenfield, sem legado pré-existente. Âncora: `prd.md` + specs SDD (`_reversa_sdd/sdd/*.md`).

## Tabela de impacto

| Arquivo afetado | Componente | Tipo | Severidade | Justificativa |
|-----------------|------------|------|------------|---------------|
| `src/content.config.ts` | Artigos / Categorias (`artigos.md`, `categorias.md`) | componente-novo | HIGH | Schema de `blog` com `category` (reference), `draft` (padrão true), `heroImageAlt` condicional, `slug` opcional e collection `categories` via `file()`. |
| `src/data/categories.json` | Categorias (`categorias.md`) | componente-novo | HIGH | 3 categorias iniciais; novas categorias entram sem alterar código. |
| `src/lib/posts.ts` | Listagem e artigos (`listagem-e-paginacao.md`, `artigos.md`) | componente-novo | HIGH | Ordenação por `pubDate` desc, published-only, resolução de categoria, JSON seguro para o filtro no cliente. |
| `src/pages/index.astro` | Home/listagem (`listagem-e-paginacao.md`) | componente-novo | HIGH | Home com herói editorial, seletor, grade 3×3 (9 por página), estado vazio, paginação, anúncio e newsletter. |
| `src/pages/pagina/[page].astro` | Paginação (`listagem-e-paginacao.md`) | componente-novo | HIGH | Rotas `/pagina/N/` geradas só com mais de 9 publicados; página inexistente cai no 404. |
| `src/pages/blog/[...slug].astro` | Página do artigo (`artigos.md`) | componente-novo | HIGH | Rotas só para publicados; renderização do conteúdo e categoria resolvida. |
| `src/layouts/BlogPost.astro` | Página do artigo (`artigos.md`, `newsletter.md`, `google-adsense.md`) | componente-novo | HIGH | Cabeçalho do artigo, capa com alt, data pt-BR, categoria, link de volta, newsletter, anúncio e medição de leitura. |
| `src/layouts/BaseLayout.astro` | Layout base (`artigos.md`, `google-analytics.md`, `google-adsense.md`) | componente-novo | HIGH | Casca HTML única com `lang="pt-BR"`, header, footer, banner de cookies e carregamento pós-consentimento. |
| `src/components/PostCard.astro` | Thumbs (`listagem-e-paginacao.md`, `categorias.md`) | componente-novo | MEDIUM | Card inteiro como link na mesma aba, capa/alt ou espaço reservado, categoria, título e resumo. |
| `src/components/Pagination.astro` | Paginação (`listagem-e-paginacao.md`) | componente-novo | MEDIUM | Anterior/números/Próxima, `aria-current`, inativos nas pontas, oculto com ≤ 9 itens. |
| `src/components/CategoryFilter.astro` | Categorias (`categorias.md`) | componente-novo | MEDIUM | `<select>` com label e opção "Todas" + categorias. |
| `src/components/PostListing.astro` | Listagem (`listagem-e-paginacao.md`) | componente-novo | MEDIUM | Composição reutilizada pela home e por `/pagina/N/`, embutindo os dados para o filtro no cliente. |
| `src/components/NewsletterForm.astro` | Newsletter (`newsletter.md`) | componente-novo | HIGH | Formulário com e-mail, consentimento obrigatório desmarcado, link da Política, status `aria-live`; exibido só com `PUBLIC_NEWSLETTER_ENABLED=true`. |
| `src/components/AdSlot.astro` | Google AdSense (`google-adsense.md`) | componente-novo | HIGH | Bloco manual com rótulo "Publicidade", altura reservada, oculto até o consentimento; não renderiza sem config. |
| `src/components/CookieBanner.astro` | Consentimento (`requirements.md` REQ-11) | componente-novo | HIGH | Banner sem pré-seleção, botões "Aceitar"/"Recusar" de igual destaque e link da Política. |
| `src/components/Header.astro`, `HeaderLink.astro` | Navegação (`area-de-membros.md`) | componente-novo | MEDIUM | Marca novermelho, links Home e "Seja membro e me pague um café", menu mobile acessível; remove Astro. |
| `src/components/Footer.astro` | Navegação/consentimento | componente-novo | MEDIUM | Links "Política de Privacidade" e "Preferências de cookies"; remove "Your name here" e redes do Astro. |
| `src/components/BaseHead.astro` | SEO (`artigos.md`, `listagem-e-paginacao.md`) | componente-novo | MEDIUM | Title, description, canonical, OG/Twitter pt-BR; remove fallback de imagem placeholder e usa Rethink Sans. |
| `src/components/FormattedDate.astro` | Datas (`artigos.md`) | componente-novo | LOW | Data em português do Brasil (UTC). |
| `src/styles/global.css` | Sistema visual (`docs/design-brief.md`) | componente-novo | HIGH | Tokens `oxblood-grey`, Rethink Sans, grade responsiva, cards, botões, foco visível, movimento reduzido. |
| `src/config/site.ts`, `.env.example` | Configuração (`requirements.md` REQ-09) | componente-novo | HIGH | Validação e fallback desativado para GA4, AdSense, apoio, newsletter e campos da Política. |
| `src/scripts/consent.ts` | Consentimento (`google-analytics.md`, `google-adsense.md`) | componente-novo | HIGH | `localStorage` versionado `novermelho:cookie-consent`, banner, preferências e recarregamento. |
| `src/scripts/category-filter.ts` | Filtro/paginação (`categorias.md`) | componente-novo | HIGH | Filtro no cliente, paginação de 9, URL `?categoria=`/`&pagina=N`, `popstate`, estado vazio, oculta anúncio em vazio. |
| `src/scripts/newsletter.ts`, `src/lib/messages.ts` | Newsletter (`newsletter.md`) | componente-novo | HIGH | Validação local, `trim`, "Enviando...", mensagens exatas, mapeamento de respostas. |
| `src/scripts/analytics.ts`, `src/scripts/reading-time.ts` | Google Analytics (`google-analytics.md`) | componente-novo | HIGH | gtag pós-consentimento, `page_view` manual com URL/título, tempo visível via `visibilitychange`, sem PII. |
| `src/scripts/ads.ts` | Google AdSense (`google-adsense.md`) | componente-novo | HIGH | Script e `push` por bloco pós-consentimento, observação de `data-ad-status`, colapso em `unfilled`/bloqueio. |
| `src/pages/seja-membro.astro` | Área de membros (`area-de-membros.md`) | componente-novo | HIGH | Página de apoio voluntário sem login/anúncio; botão externo com `noopener noreferrer` ou aviso "em breve". |
| `src/pages/politica-de-privacidade.astro` | LGPD/AdSense (`requirements.md` REQ-12/13) | componente-novo | HIGH | Seções LGPD, avisos obrigatórios do AdSense, links oficiais e campos jurídicos vindos de configuração. |
| `src/pages/404.astro` | Estados de erro (`artigos.md`, `listagem-e-paginacao.md`) | componente-novo | MEDIUM | Página não encontrada com link para a home, sem anúncio. |
| `src/pages/api/newsletter.ts`, `src/lib/newsletter.ts` | Newsletter (`newsletter.md`, interface `newsletter.md`) | componente-novo | HIGH | Endpoint `POST /api/newsletter` (`prerender=false`), JSON/form nativo, 200/400/409/502/503/504/405; provedor genérico com fallback 503 até configurar. |
| `src/pages/rss.xml.js` | RSS (`artigos.md`, `listagem-e-paginacao.md`) | componente-novo | MEDIUM | Apenas artigos publicados, links `/blog/{slug}/`. |
| `src/consts.ts` | Identidade | componente-novo | LOW | Título e descrição do novermelho. |
| `astro.config.mjs` | Infraestrutura | componente-novo | HIGH | Adaptador `@astrojs/node` standalone, `site` mantido em `https://example.com` (decisão de Natan), Rethink Sans via `fontProviders.local()`, `outDir` opcional para builds de teste. |
| `src/assets/fonts/rethink-sans-latin.woff2` | Tipografia (`docs/design-brief.md`) | componente-novo | LOW | Fonte auto-hospedada (subconjunto latino). |
| `package.json`, `package-lock.json` | Dependências/testes | componente-novo | MEDIUM | Script `test`, `@playwright/test`, `playwright`, `@astrojs/node` (instalações aprovadas por Natan). |
| `.gitignore` | Infraestrutura | componente-novo | LOW | Ignora `test-results/`, `playwright-report/`, `blob-report/`, `.test-dist/`. |
| `playwright.config.ts`, `tests/**` | Testes (`requirements.md`, `AGENTS.md`) | componente-novo | MEDIUM | 44 cenários × 3 larguras com fixtures isoladas e mocks de Google/newsletter; nenhum envio real. |
| `docs/design-brief.md`, `docs/audit-report.md` | Design/auditoria (`AGENTS.md`) | componente-novo | LOW | Brief aprovado (Taste) e relatório de auditoria (Impeccable, 16/20, 15 achados). |
| `src/content/blog/first-post.md`, `second-post.md`, `third-post.md`, `markdown-style-guide.md`, `using-mdx.mdx` | Acervo de exemplo (`D-03b`/`D-16`) | componente-novo | LOW | Removidos com confirmação de Natan (T006); acervo real entra no schema novo. |
| `src/pages/blog/index.astro` | Listagem antiga (`D-03`) | componente-novo | MEDIUM | Removido com confirmação de Natan (T038); `/blog` deixa de existir. |

## Diff conceitual por componente

- **Conteúdo e categorias:** `blog` agora exige `category` válida (reference), usa `draft: true` por padrão e exige `heroImageAlt` quando há capa; `categories` vem de `src/data/categories.json` (3 iniciais). O loader aceita `BLOG_CONTENT_DIR` para os testes; em produção lê `src/content/blog`.
- **Listagem e paginação:** a home concentra seletor de categoria, grade de 9 thumbs e paginação; `/pagina/N/` só existe para N ≥ 2 com mais de 9 publicados. O filtro roda no cliente sobre os dados publicados embutidos, reflete `?categoria=`/`&pagina=N`, restaura no reload/voltar e respeita o estado vazio (sem paginação nem anúncio).
- **Artigos:** cada publicado ganha `/blog/{slug}/` com título, data pt-BR, categoria, capa com alt, conteúdo, link de volta, newsletter e anúncio; rascunho/inexistente cai no 404 sem anúncio. RSS e sitemap só listam publicados.
- **Newsletter:** formulário condicionado a `PUBLIC_NEWSLETTER_ENABLED=true`, validação local e no servidor, mensagens exatas e endpoint sob demanda com `@astrojs/node`. Sem provedor escolhido, `NEWSLETTER_API_*` vazios fazem o endpoint responder 503 (nada é enviado nem logado).
- **Consentimento, Analytics e AdSense:** banner com "Aceitar"/"Recusar" equivalentes, sem pré-seleção; escolha versionada em `localStorage`; GA4 e AdSense só são inseridos com `accepted` e configuração válida; revogar recarrega a página sem scripts; `tempo_leitura_artigo` conta apenas aba visível.
- **Institucionais:** `/seja-membro/` só mostra botão com URL HTTPS válida (hoje aviso "em breve"); `/politica-de-privacidade/` traz as seções LGPD e os avisos obrigatórios do AdSense, com dados do controlador/encarregado lidos de `PUBLIC_*` (pendentes de revisão jurídica).
- **Legado de scaffold fora do escopo:** `src/pages/about.astro` e imagens `blog-placeholder-*` permanecem (apontados no `docs/audit-report.md` para a refatoração final); o `site` segue `https://example.com` por decisão de Natan.

## Atualização pós-auditoria (T065–T067, 2026-12-18)

- **Removidos com autorização de Natan:** `src/pages/about.astro` e os 6 placeholders `src/assets/blog-placeholder-*.jpg` (página legada com Lorem Ipsum apontada no `docs/audit-report.md`).
- **Domínio:** `site` em `astro.config.mjs` atualizado para `https://novermelho.blog.naferreira.com.br` (decisão de Natan; canonical, og:url, RSS e sitemap).
- **Correções aplicadas:** hierarquia de headings (cards em `<h2>`), capa/primeiros cards sem lazy loading, alvos de toque de 44 px (marca, rodapé, checkbox dentro do label), fato do herói gerado das categorias, menu mobile com trava de rolagem e contenção de foco, `aria-describedby` no checkbox, rótulo de anúncio sem duplicação acessível, tabelas da Política em contêiner com rolagem, fallback HTML da newsletter estilizado, integração `react()` removida do `astro.config.mjs` (sem chunk React no build).
- **Pendências mantidas:** dados jurídicos da Política (`PUBLIC_CONTROLLER_*`, `PUBLIC_DPO_*`, `PUBLIC_POLICY_UPDATED_AT`, `PUBLIC_POLICY_RETENTION`), provedor real de newsletter com double opt-in, IDs reais de GA4/AdSense e URL de apoio — integrações seguem desligadas por configuração.
- **Validação final:** `npm run build` sem erros; **132 testes Playwright passando**; detector Impeccable reexecutado com `[]`; checklist de segurança/privacidade concluído.

## Preservadas

Vazia — feature greenfield, sem legado pré-existente.

## Modificadas

Vazia — feature greenfield, sem legado pré-existente.
