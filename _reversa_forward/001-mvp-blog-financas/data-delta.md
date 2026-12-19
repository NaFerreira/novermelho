# Data Delta: MVP do Blog de Finanças (novermelho)

> Feature: `001-mvp-blog-financas` · Data: `2026-12-18`
> Requirements: `_reversa_forward/001-mvp-blog-financas/requirements.md` · Roadmap: `_reversa_forward/001-mvp-blog-financas/roadmap.md`
> Confidência: 🟢 CONFIRMADO · 🟡 INFERIDO · 🔴 LACUNA

## 1. Estado atual (scaffold)

🟢 O projeto tem uma única collection de conteúdo em `src/content.config.ts`:

```
Collection blog (loader glob: ./src/content/blog, pattern **/*.{md,mdx})
Frontmatter aceito hoje:
  title: string (obrigatório)
  description: string (obrigatório)
  pubDate: date (coerção, obrigatório)
  updatedDate: date (opcional)
  heroImage: image() (opcional)
id: gerado pelo loader a partir do nome do arquivo (slug), com possível sobrescrita por `slug` no frontmatter
```

🟢 Conteúdo atual: 5 arquivos de exemplo em `src/content/blog/` (`first-post.md`, `second-post.md`, `third-post.md`, `markdown-style-guide.md`, `using-mdx.mdx`), todos com Lorem Ipsum; nenhum artigo real. Não há collection de categorias, nem entidades de newsletter, Analytics, AdSense, apoio ou consentimento persistidas no projeto.

🟡 Superfície de dados existente fora do conteúdo: `src/consts.ts` (`SITE_TITLE`, `SITE_DESCRIPTION`), `astro.config.mjs` (`site: 'https://example.com'`), `.env` ignorado pelo `.gitignore` (não existe `.env.example` no repositório).

## 2. Mapa conceitos → implementação

| Conceito das specs | Onde vive no alvo | Persistido no blog? | Observação |
|--------------------|-------------------|---------------------|------------|
| `Artigo` | Collection `blog` (Markdown/MDX em `src/content/blog/*.md(x)`) | Sim, em arquivos do repositório | Schema Zod ampliado; mapa detalhado na seção 3. |
| `Categoria` | Collection `categories` (loader `file()` em `src/data/categories.json`) | Sim, em JSON do repositório | 3 iniciais; autor adiciona novas entradas sem alterar código (RF-08 de `categorias.md`). |
| `PayloadInscricao` (`email`, `consentimento`) | Corpo de `POST /api/newsletter` e chamada à plataforma externa | Não | O blog não grava lista nem e-mail; a plataforma externa é a única fonte dos assinantes (RF-03/RNF-05 de `newsletter.md`). |
| `EventoTempoLeitura` | Evento gtag `tempo_leitura_artigo` enviado ao GA4 | Não (vive no Google Analytics) | Apenas URL do artigo, título e segundos; sem dados pessoais (RF-06 de `google-analytics.md`). |
| `ConfiguracaoAnuncios`, `ConfiguracaoApoio`, `ConfiguracaoAnalytics`, `ConfiguracaoNewsletter` | Variáveis de ambiente lidas por `src/config/site.ts` (públicas) e pelo endpoint/serviço (segredos) + `.env.example` | Não | Fallback vazio = integração desativada; segredos nunca no cliente (D-09/D-11/D-14). |
| Preferência de consentimento de cookies | `localStorage` do navegador em `src/scripts/consent.ts` | Não (lado cliente) | Escolha versionada; sem opção pré-marcada; revogável pelo link de preferências (D-07). |
| Textos/configuração da Política de Privacidade | `src/pages/politica-de-privacidade.astro` + campos de `src/config/site.ts` | Sim, no repositório | Identificação/contato/datas finais aprovados por Natan (D-13). |
| `RegraDePaginacao` | Cálculo em tempo de build/cliente sobre `blog` publicado | Não | 9 itens por página, ordenação por `pubDate` decrescente (D-04/D-05). |

## 3. Delta campo a campo — collection `blog`

🟡 Proposta de schema alvo (nomes em inglês mantidos do scaffold; confidência 🟡 para os campos novos):

| Campo conceitual (specs) | Campo no frontmatter | Tipo Zod / formato | Obrigatório? | Default | Mudança | Observação |
|--------------------------|----------------------|--------------------|--------------|---------|---------|------------|
| `titulo` | `title` | `z.string().min(1)` | Sim | — | mantido | Título exibido no thumb, no `h1` do artigo e no `<title>` da aba. |
| `resumo` | `description` | `z.string().min(1)` | Sim | — | mantido | Usado no thumb e na meta descrição (`RF-08` de `artigos.md`). |
| `data_publicacao` | `pubDate` | `z.coerce.date()` | Sim | — | mantido | Base da ordenação (mais recente primeiro). |
| `data_atualizacao` | `updatedDate` | `z.coerce.date().optional()` | Não | — | mantido | Opcional; exibido no artigo se existir. |
| `imagem_capa` | `heroImage` | `image().optional()` | Não | — | mantido | Capa do artigo e do thumb; ausência não quebra layout. |
| `imagem_capa_alt` | `heroImageAlt` | `z.string().min(1).optional()` com regra: obrigatório se `heroImage` existir | Condicional | — | **novo** | Validar com `superRefine`/`refine` no schema; exigido por WCAG e RF-04 de `artigos.md`. |
| `categoria` | `category` | `reference('categories')` (id da categoria) | Sim para publicados | — | **novo** | Exatamente 1 categoria; referência validada contra `categories`; fallback de exibição "Sem categoria" para dados legados/irresolvidos (`categorias.md` EC-05/EC-08). |
| `rascunho` | `draft` | `z.boolean().default(true)` | Não | `true` | **novo** | Só `draft: false` gera página/listagem/RSS (RF-02/EC-02 de `artigos.md`; EC-07 de `listagem-e-paginacao.md`). |
| `slug` | `slug` (opcional) ou `id` do arquivo | `z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional()` | Não | `id` gerado pelo `glob()` | **novo (opcional)** | O loader `glob` gera `id` amigável pelo nome do arquivo; `slug` no frontmatter sobrescreve o `id` (documentação Astro). URL final `/blog/{id}/`. Título com caracteres especiais não afeta a URL (EC-07). |

🟡 Regras de validação no build:
- `draft === true` → não gera rota, não entra na contagem, na paginação, no RSS nem no sitemap.
- `category` precisa existir em `src/data/categories.json`; artigo novo sem categoria ou com id fora da lista falha na validação do schema apontando o campo `category` (RF-02 de `categorias.md`).
- `heroImage` presente sem `heroImageAlt` falha na validação.
- `id`/`slug` duplicado ou fora do padrão kebab-case falha na geração das rotas.
- Fallback de leitura: se um artigo legado chegar sem categoria resolvível, ele exibe "Sem categoria" e só aparece em "Todas" (não quebra a página).

🟡 Exemplo mínimo de frontmatter de um artigo publicado (conteúdo real a cargo de Natan):

```yaml
---
title: "Título do artigo"
description: "Resumo curto usado no thumb e na meta descrição."
pubDate: 2026-12-18
heroImage: ../../assets/capa-exemplo.jpg   # opcional
heroImageAlt: "Descrição visual da capa"   # obrigatório se heroImage existir
category: impostos                          # id de src/data/categories.json
draft: false                                # padrão é true
---
```

## 4. Nova collection `categories`

🟡 Arquivo `src/data/categories.json` (loader `file()` de `astro/loaders`), com `id` obrigatório e único em cada entrada:

```json
[
  { "id": "curiosidades", "nome": "Curiosidades" },
  { "id": "impostos", "nome": "Impostos" },
  { "id": "como-funciona", "nome": "Como funciona" }
]
```

| Campo | Tipo Zod | Obrigatório | Observação |
|-------|----------|-------------|------------|
| `id` | `z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)` | Sim | Slug usado em `?categoria=<id>`, no frontmatter `category` e na referência. |
| `nome` | `z.string().min(1)` | Sim | Rótulo exibido no seletor, no thumb e no artigo; mesmo texto em todas as telas (RNF-04 de `categorias.md`). |

🟡 Adicionar categoria = acrescentar objeto no JSON; o seletor e a validação passam a aceitá-la automaticamente na próxima build. Categoria nova sem artigos aparece no seletor e cai no estado vazio ao ser escolhida (EC-06).

## 5. Configuração (variáveis de ambiente)

🟡 Todas as integrações ficam desativadas quando o valor correspondente estiver vazio/ausente/inválido. `.env` está no `.gitignore`; criar `.env.example` sem valores reais. Segredos sem prefixo `PUBLIC_` só são lidos no servidor.

| Variável | Lado | Formato / default | Efeito | Confidência |
|----------|------|-------------------|--------|-------------|
| `SITE_URL` (ou literal em `astro.config.mjs`) | Build | URL https; hoje `https://example.com` | Origem do canonical, sitemap e RSS; pendente domínio real. | 🟡 |
| `PUBLIC_GA_ID` | Cliente (público) | `G-XXXXXXX`; vazio desativa | Carrega GA4 somente após consentimento se formato válido. | 🟡 |
| `PUBLIC_ADSENSE_CLIENT` | Cliente (público) | `ca-pub-...`; vazio desativa | Habilita script/blocos manuais do AdSense (junto com slots e consentimento). | 🟡 |
| `PUBLIC_ADSENSE_SLOT_HOME` | Cliente (público) | ID numérico do bloco; vazio desativa home | Slot do anúncio abaixo da paginação na home. | 🟡 |
| `PUBLIC_ADSENSE_SLOT_ARTICLE` | Cliente (público) | ID numérico do bloco; vazio desativa artigo | Slot do anúncio abaixo do conteúdo do artigo. | 🟡 |
| `PUBLIC_SUPPORT_URL` | Cliente (público) | URL `https://...`; vazio desativa botão | Destino do botão de apoio em nova aba; ausente/inválida exibe aviso. | 🟡 |
| `PUBLIC_NEWSLETTER_ENABLED` | Cliente (público) | `true`/`false`; default `false` | Exibe o formulário de newsletter somente quando a plataforma está pronta. | 🟡 |
| `PUBLIC_CONTROLLER_NAME`, `PUBLIC_CONTROLLER_CONTACT`, `PUBLIC_DPO_NAME`, `PUBLIC_DPO_CONTACT`, `PUBLIC_POLICY_UPDATED_AT` (nomes a validar com Natan) | Cliente (público) | texto; pendentes de definição jurídica | Preenchem identificação/contato/data da Política de Privacidade; nunca inventar valores. | 🔴 |
| `NEWSLETTER_API_KEY`, `NEWSLETTER_LIST_ID`, `NEWSLETTER_API_URL` (e eventuais específicos do provedor) | Servidor (secreto) | texto; vazios desativam endpoint | Credenciais do adaptador da plataforma externa; nunca expor no cliente nem em logs. | 🔴 |

🟢 Nenhum dado sensível de pagamento ou de assinante fica no blog; a única credencial é a da plataforma de newsletter no servidor.

## 6. Consentimento no cliente (`localStorage`)

🟡 Chave `novermelho:cookie-consent`, versão 1, formato conceitual:

```json
{ "choice": "accepted", "version": 1, "decidedAt": "2026-12-18T12:00:00.000Z" }
```

- Valores válidos de `choice`: `"accepted"` ou `"rejected"`. Ausência, JSON inválido ou versão diferente = sem escolha (banner exibido de novo, scripts não carregam).
- Sem escolha pré-marcada; "Aceitar" e "Recusar" têm o mesmo destaque.
- Alterar/revogar por "Preferências de cookies" atualiza o registro e recarrega a página para garantir que nenhum script de GA/AdSense permaneça ativo (D-07).
- Não há envio da escolha ao servidor nem cookie de consentimento no backend.

## 7. Evento de Analytics

🟡 Contrato de dados enviado ao GA4 apenas com consentimento aceito e `PUBLIC_GA_ID` válido (detalhe em `interfaces/google-analytics.md`):

| Item | Valor / tipo | Observação |
|------|--------------|------------|
| `page_view` | evento automático do gtag | `page_location` = URL do artigo; `page_title` = título da aba (contém o título do artigo). |
| `nome_evento` | `"tempo_leitura_artigo"` | Evento personalizado. |
| `url_artigo` | string (path do artigo ex. `/blog/quem-e-a-faria-lima/`) | Sem query string sensível. |
| `titulo_artigo` | string | Título editorial do artigo. |
| `tempo_segundos` | inteiro ≥ 0 | Soma apenas do tempo com a aba visível; exclui tempo oculto. |

🟡 Sem PII: nunca enviar e-mail, nome, identificador de usuário ou dados da newsletter.

## 8. Migrações e índices

- 🟡 **Migrações de banco:** não se aplicam (não há banco de dados).
- 🟢 **Migração de conteúdo:** remover os 5 arquivos de exemplo de `src/content/blog/` antes de publicar; artigos reais são criados já no schema novo (não há conteúdo real legado para converter). A validação Zod no build substitui script de migração.
- 🟡 **URLs:** `/blog/{slug}/` permanece para artigos; `/blog` como listagem deixa de existir (sem redirecionamento necessário, pois não há conteúdo real indexado). `/pagina/N/` é rota nova. `rss.xml` e `sitemap-index.xml` são regenerados no build.
- 🟡 **Consultas/índices:** não há índices de banco. Em build, as consultas são: `getCollection('blog', ({ data }) => data.draft !== true)` ordenada por `pubDate` desc; fatiamento de 9 itens por página; `getCollection('categories')` na ordem do JSON; `getEntry('blog', slug)` para a página do artigo. No cliente, o filtro usa o mesmo conjunto publicado embutido no HTML.
- 🟡 **Imagens:** capas continuam em `src/assets/` e são otimizadas por `astro:assets` (`sharp`); imagens placeholder do scaffold não são referenciadas pelo novo conteúdo e ficam para a refatoração final.

## 9. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-18 | Versão inicial gerada por `/reversa-plan` | reversa |
