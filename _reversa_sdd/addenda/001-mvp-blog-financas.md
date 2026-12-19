# Adendo: MVP do Blog de Finanças (novermelho)

> Feature: `001-mvp-blog-financas`
> Data: `2026-12-18`
> Cenário: `greenfield`

## Vigência

Vigente desde 2026-12-18.

## Resumo da entrega

O MVP entrega o blog de finanças pessoais novermelho para pessoas comuns: home com artigos em thumbs (9 por página, grade 3×3 no desktop) e paginação em `/pagina/N/`, filtro por categoria refletido na URL, páginas próprias de artigo com SEO básico, newsletter com consentimento obrigatório e double opt-in (endpoint `POST /api/newsletter` sob demanda com `@astrojs/node` e adaptador de provedor ainda genérico), página de apoio voluntário `/seja-membro/`, Política de Privacidade alinhada à LGPD e aos avisos obrigatórios do AdSense, banner de consentimento de cookies que bloqueia Google Analytics 4 e Google AdSense até o aceite, e página 404 sem anúncios. Todas as integrações externas ficam desativadas por configuração até contas, credenciais e textos jurídicos finais existirem; o domínio configurado é `https://novermelho.blog.naferreira.com.br`. Foram concluídas **67 de 67 ações** do `actions.md` (T001–T067), com `npm run build` sem erros e 132 testes Playwright passando em 375, 768 e 1280 px.

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|----------|-------|-----------------|-------|
| `_reversa_sdd/prd.md` | `## 4. Escopo (in)` | componente-novo | As 7 capacidades do MVP (artigos, listagem/paginação, categorias, newsletter, área de membros, GA4 e AdSense) foram implementadas no scaffold Astro 7; ler o delta detalhado em `legacy-impact.md` da feature. |
| `_reversa_sdd/prd.md` | `## 7. Dependências externas` | componente-novo | GA4, AdSense, newsletter e apoio ficam desligados por variáveis de ambiente até contas/credenciais existirem; o endpoint da newsletter roda com `@astrojs/node` (`standalone`) e provedor genérico com fallback 503. |
| `_reversa_sdd/sdd/artigos.md` | `## 6. Requisitos Funcionais` | componente-novo | RF-01 a RF-08 implementados: página própria por artigo publicado em `/blog/{slug}/`, título/data pt-BR/categoria/capa com alt, link de volta, metadados, 404 para rascunho ou inexistente, RSS e sitemap só com publicados. |
| `_reversa_sdd/sdd/listagem-e-paginacao.md` | `## 6. Requisitos Funcionais` | componente-novo | RF-01 a RF-08 implementados: home com 9 thumbs ordenados por `pubDate` desc, paginação Anterior/números/Próxima só com mais de 9 publicados, `/pagina/N/` (N ≥ 2), 404 fora do intervalo, estado vazio "Nenhum artigo publicado ainda.". |
| `_reversa_sdd/sdd/categorias.md` | `## 6. Requisitos Funcionais` | componente-novo | RF-01 a RF-09 implementados: Curiosidades, Impostos e Como funciona em `src/data/categories.json`, categoria obrigatória por referência, seletor com "Todas", filtro paginado de 9 em 9, estado vazio por categoria, categoria nova sem alterar código e URL `?categoria=`/`&pagina=N`. |
| `_reversa_sdd/sdd/newsletter.md` | `## 6. Requisitos Funcionais` | componente-novo | RF-01 a RF-10 implementados: formulário na home e no artigo com e-mail, checkbox obrigatório desmarcado e link da Política, validação local/servidor, `trim`, mensagens exatas e `POST /api/newsletter` (200/400/409/502/503/504/405). O contrato com a plataforma externa (double opt-in) é genérico até Natan escolher o provedor; formulário desligado por padrão (`PUBLIC_NEWSLETTER_ENABLED=false`). |
| `_reversa_sdd/sdd/area-de-membros.md` | `## 6. Requisitos Funcionais` | componente-novo | RF-01 a RF-09 implementados: `/seja-membro/` com "Seja membro e me pague um café", apoio voluntário sem benefícios/login/cadastro, botão externo em nova aba com `rel="noopener noreferrer"` só com URL HTTPS válida e aviso "O apoio estará disponível em breve." sem URL; sem anúncio. |
| `_reversa_sdd/sdd/google-analytics.md` | `## 6. Requisitos Funcionais` | componente-novo | RF-01 a RF-09 implementados: `src/config/site.ts` valida `PUBLIC_GA_ID`; `src/scripts/analytics.ts` só carrega gtag após consentimento aceito; `page_view` manual com URL/título; `src/scripts/reading-time.ts` envia `tempo_leitura_artigo` (url, título, segundos visíveis) via `visibilitychange`, sem PII; falhas silenciosas. |
| `_reversa_sdd/sdd/google-adsense.md` | `## 6. Requisitos Funcionais` | componente-novo | RF-01 a RF-14 implementados: blocos manuais na home (abaixo da paginação) e no artigo (abaixo do conteúdo), rótulo "Publicidade", altura reservada de 250 px/100 px, colapso em `unfilled`/bloqueio, sem anúncio em 404/estados vazios/apoio, carregamento só após consentimento e com `PUBLIC_ADSENSE_*` válidos. |

## Regras sob vigilância

Nenhum watch item criado nesta entrega (cenário greenfield, sem regras 🟢 extraídas de código legado). Ver `_reversa_forward/001-mvp-blog-financas/regression-watch.md`, que registra nas Observações os RFs implementados e as pendências de configuração.

## Fontes

- `_reversa_forward/001-mvp-blog-financas/legacy-impact.md`
- `_reversa_forward/001-mvp-blog-financas/regression-watch.md`
- `_reversa_forward/001-mvp-blog-financas/requirements.md`
- `_reversa_forward/001-mvp-blog-financas/progress.jsonl`
- `_reversa_forward/001-mvp-blog-financas/actions.md`
- `_reversa_forward/001-mvp-blog-financas/roadmap.md`
- `_reversa_sdd/prd.md` e `_reversa_sdd/sdd/*.md` (conferência dos nomes das seções)
