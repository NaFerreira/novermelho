# Regression Watch: MVP do Blog de Finanças (novermelho)

> Feature: `001-mvp-blog-financas`
> Data: `2026-12-18`
> Estado: T001–T067 concluídos (implementação, build, revisão PonyTail, suíte Playwright, auditoria Impeccable e correções P1/P2/P3 escolhidas por Natan). 132 testes Playwright passando; detector Impeccable sem achados; `npm run build` sem erros.

## Watch principal

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|----|-------------------------|-----------------------------|---------------------|-------------------|
| — | — | — | — | — |

Nenhum watch item criado (feature greenfield, sem regras 🟢 extraídas de código legado).

## Observações

RFs das specs SDD implementados nesta entrega (sem peso de regressão até uma futura extração `/reversa` confirmar o código novo como 🟢):

- `artigos.md` RF-01 a RF-08: página própria do artigo publicada, dados e metadados, rascunho sem rota, RSS só com publicados, 404 para inexistente — `src/pages/blog/[...slug].astro`, `src/layouts/BlogPost.astro`, `src/pages/rss.xml.js`; testes em `tests/artigos.spec.ts`.
- `listagem-e-paginacao.md` RF-01 a RF-08: home com 9 thumbs ordenados por `pubDate` desc, paginação condicional, `/pagina/N/`, 404 fora do intervalo, estado vazio — `src/pages/index.astro`, `src/pages/pagina/[page].astro`, `src/components/PostCard.astro`, `src/components/Pagination.astro`, `src/lib/posts.ts`; testes em `tests/listagem-categorias.spec.ts`.
- `categorias.md` RF-01 a RF-09: 3 categorias iniciais via JSON, categoria obrigatória, seletor "Todas", filtro paginado de 9 em 9, rótulo no thumb, estado vazio por categoria, categoria nova sem código, URL `?categoria=`/`&pagina=N` — `src/data/categories.json`, `src/components/CategoryFilter.astro`, `src/components/PostListing.astro`, `src/scripts/category-filter.ts`; testes em `tests/listagem-categorias.spec.ts`.
- `newsletter.md` RF-01 a RF-10: formulário na home e no artigo, consentimento obrigatório desmarcado, validação local/servidor, `trim`, double opt-in na plataforma externa (adaptador genérico), mensagens exatas, 200/400/409/502/503/504/405 — `src/components/NewsletterForm.astro`, `src/scripts/newsletter.ts`, `src/lib/newsletter.ts`, `src/lib/messages.ts`, `src/pages/api/newsletter.ts`; testes em `tests/newsletter.spec.ts`.
- `area-de-membros.md` RF-01 a RF-09: página "Seja membro e me pague um café", apoio voluntário sem benefícios/login, botão externo com `target="_blank"` e `rel="noopener noreferrer"`, aviso sem URL, sem anúncio — `src/pages/seja-membro.astro`; testes em `tests/paginas-institucionais.spec.ts`.
- `google-analytics.md` RF-01 a RF-09: GA4 apenas com `PUBLIC_GA_ID` válido e consentimento, `page_view` manual com URL/título, `tempo_leitura_artigo` só com aba visível, sem PII, falhas silenciosas — `src/scripts/analytics.ts`, `src/scripts/reading-time.ts`, `src/config/site.ts`; testes em `tests/google-analytics.spec.ts`.
- `google-adsense.md` RF-01 a RF-14: blocos manuais na home (abaixo da paginação) e no artigo (abaixo do conteúdo), rótulo "Publicidade", altura reservada, colapso `unfilled`/bloqueio, sem anúncio em 404/estados vazios/apoio, carregamento pós-consentimento — `src/components/AdSlot.astro`, `src/scripts/ads.ts`; testes em `tests/google-adsense.spec.ts`.
- `requirements.md` REQ-11 a REQ-15: banner sem pré-seleção com botões equivalentes, escolha versionada em `localStorage`, revogação via "Preferências de cookies", Política de Privacidade com seções LGPD e avisos obrigatórios do AdSense — `src/components/CookieBanner.astro`, `src/scripts/consent.ts`, `src/pages/politica-de-privacidade.astro`; testes em `tests/consentimento.spec.ts` e `tests/paginas-institucionais.spec.ts`.

## Pendências registradas (não são regras 🟢)

- Dados do controlador/encarregado/retenção/data da Política (`PUBLIC_POLICY_*`, `PUBLIC_CONTROLLER_*`, `PUBLIC_DPO_*`), IDs reais de GA4/AdSense, URL de apoio e provedor de newsletter com double opt-in — decisões de Natan registradas em T004 e no `docs/audit-report.md`; integrações seguem desligadas por configuração.
- Domínio resolvido: `https://novermelho.blog.naferreira.com.br`; página legada `/about/` e placeholders removidos em T065.
- Correções P1/P2/P3 aplicadas e documentadas no `docs/audit-report.md` (itens remanescentes: dados jurídicos, provedor de newsletter, limitação sem JS do filtro em D-05 e `PRODUCT.md`/`DESIGN.md` opcionais).

## Histórico de re-extrações

## Arquivadas
