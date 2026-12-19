# Investigation: MVP do Blog de Finanças (novermelho)

> Feature: `001-mvp-blog-financas` · Data: `2026-12-18` · Idioma: pt-BR
> Confidência: 🟢 CONFIRMADO (verificado no projeto/documentação) · 🟡 INFERIDO (specs/requirements) · 🔴 LACUNA

## 1. Escopo da investigação

🟡 Levantar o estado real do scaffold Astro, as versões instaladas e a documentação aplicável para decidir como o MVP (artigos, listagem paginada, categorias, newsletter, área de apoio, GA4 e AdSense com consentimento LGPD) pode ser construído como delta mínimo sobre o projeto existente, sem instalar dependências sem aprovação.

## 2. Estado atual verificado no projeto

🟢 Verificado em `package.json`, `node_modules`, `astro.config.mjs`, `tsconfig.json`, `src/` e `public/`:

| Item | Estado atual | Implicação para o plano |
|------|--------------|--------------------------|
| Astro | `astro` 7.5.2 (engine Node `>=22.23.4`; ambiente com Node v26.13.0) | API de content collections/loaders do scaffold confirmada; não há aviso de mudança de major. |
| Integrações | `@astrojs/mdx` 8.2.0, `@astrojs/react` 7.1.10, `@astrojs/rss` 4.0.20, `@astrojs/sitemap` 3.7.8 | Reaproveitadas; nenhum adaptador em `node_modules/@astrojs`. |
| React | 19.3.1 (react-dom 19.3.1) | Disponível para ilhas, porém o plano prioriza Astro + scripts pequenos. |
| Tailwind | `tailwindcss` 4.3.5 + `@tailwindcss/vite` no `vite.plugins` de `astro.config.mjs` | Integração v4 pelo plugin; `src/styles/global.css` ainda não tem `@import "tailwindcss"` (só usar se o design brief adotar utilitários). |
| Imagens/fontes | `sharp` 0.35.0; fontes locais Atkinson em `src/assets/fonts/` com `fontProviders.local()` | Otimização de imagem do Astro disponível; tipografia final depende do design brief. |
| Configuração do site | `astro.config.mjs` ainda tem `site: 'https://example.com'` | Placeholder precisa ser trocado pelo domínio real antes do build de produção. |
| Conteúdo | `src/content.config.ts` com collection `blog` (`glob('**/*.{md,mdx}')`), campos `title`, `description`, `pubDate`, `updatedDate?`, `heroImage?` | Schema precisa ganhar categoria, rascunho e `alt` da capa; `draft` não existe hoje. |
| Posts de exemplo | `src/content/blog/` tem **5** arquivos: `first-post.md`, `second-post.md`, `third-post.md`, `markdown-style-guide.md`, `using-mdx.mdx` (todos com Lorem Ipsum) | Requirements/D-03b falam em "4 posts"; discrepância registrada — o plano remove os 5. |
| Páginas | `src/pages/index.astro` (boas-vindas Astro), `blog/index.astro` (lista), `blog/[...slug].astro` (artigo), `about.astro` (Lorem Ipsum), `rss.xml.js`, sem `404.astro` | Home/listagem/artigo serão reescritos; `/blog` deixa de existir; cria-se `404.astro`. |
| Layout/componentes | `BlogPost.astro` e páginas duplicam `<html lang="en">`; `BaseHead`, `Header`, `Footer`, `FormattedDate`, `HeaderLink` | Cabeçalho/rodapé têm links e redes do Astro; falta layout único e componentes de UI do blog. |
| Estilos | `src/styles/global.css` (base Bear Blog, tokens `--accent`, `--gray*`, etc.) | Tokens/estilos serão ajustados pelo design brief. |
| Config Reversa | `.reversa/state.json` (`output_folder: _reversa_sdd`, `forward_folder: _reversa_forward`), `.reversa/config.toml` (`feature-folder`), `.reversa/active-requirements.json`, ausência de `.reversa/principles.md` e de `.reversa/reversa-config.json` | Sem princípios a confrontar; antes do coding Natan precisa criar `reversa-config.json` para liberar edição de arquivos fora das pastas Reversa. |
| Git | Alterações prévias em `astro.config.mjs`, `package.json`, `package-lock.json`, `tsconfig.json`; pastas Reversa não rastreadas | Nada foi alterado nesta sessão de planejamento; não presumir autoria das mudanças. |
| Testes | Não há pasta `tests/`; `playwright`/`@playwright/test` não instalados em `node_modules` | Playwright pedido pelo `AGENTS.md` exigirá aprovação de Natan para instalar. |
| Design | Não existem `docs/design-brief.md`, `docs/audit-report.md` nem pasta `docs/` | Fluxo Taste → PonyTail → Impeccable começa na Etapa 1 antes de codar UI. |

## 3. Documentação e versões consultadas

🟢 Seguindo a regra de documentação do `AGENTS.md`, a versão instalada foi conferida em `package.json`/`node_modules` (`astro` 7.5.2, `@astrojs/react` 7.1.10, React 19.3.1, Tailwind 4.3.5). A documentação oficial atual do Astro (linha 6/7, compatível com o projeto) foi consultada em 2026-12-18:

| Fonte | O que foi confirmado | Uso no plano |
|-------|----------------------|--------------|
| https://docs.astro.build/en/guides/content-collections/ | `defineCollection`, loaders `glob()`/`file()`, schema Zod via `astro/zod`, `reference()`, `getCollection()`, `render()`, filtro por `draft`, `slug` no frontmatter sobrescreve o `id`, rotas estáticas via `getStaticPaths()`. | Schema da collection `blog`, collection `categories` com `file()`, filtro de publicados, rotas de artigo. |
| https://docs.astro.build/en/guides/on-demand-rendering/ | Por padrão todas as rotas são pré-renderizadas; `export const prerender = false` habilita rota sob demanda somente após adicionar um adaptador; endpoints de servidor ficam em `src/pages/`. | Endpoint `POST /api/newsletter` e necessidade de adaptador. |
| https://docs.astro.build/en/guides/integrations-guide/node/ | Documentação atual `@astrojs/node` v11.2.1: instalação via `npm install @astrojs/node`, `adapter: node({ mode: 'standalone' })`, execução `node ./dist/server/entry.mjs`, variáveis de ambiente não são carregadas automaticamente pelo runtime. | Alternativa recomendada de adaptador Node e cuidado com segredos/variáveis no host; instalação depende de aprovação. |
| https://docs.astro.build/en/guides/endpoints/ | Endpoints retornam `Response`; aceitam `GET`/`POST`; conteúdo JSON/HTML. (Consultado na sessão anterior.) | Contrato `POST /api/newsletter` aceitando JSON e formulário nativo com resposta JSON/HTML mínima. |
| Referências das specs e do `requirements.md` §12 | LGPD (Lei 13.709/2018), Políticas do Programa AdSense, Conteúdo obrigatório do AdSense e orientação LGPD do Google AdSense, já verificadas em 2026-12-18. | Requisitos REQ-11 a REQ-15, banner, política e avisos do AdSense. |

🟡 Observação de versão: não houve troca de major em relação ao scaffold (Astro 7.5.2); o docs atual descreve `@astrojs/node` v11.2.1 e `astro@7`, coerente com o ecossistema instalado. Como o endpoint não pode ser instalado sem aprovação, a escolha final do adaptador (Node, Netlify, Vercel ou Cloudflare) fica pendente.

## 4. Alternativas avaliadas

| Tema | Alternativas consideradas | Escolha | Motivo |
|------|---------------------------|---------|--------|
| Arquitetura do site | One-page/SPA; site multi-página estático Astro; SSR para todo o site | Multi-página estático Astro (D-01) | PRD e specs exigem páginas próprias de artigo e URL por artigo; scaffold já é estático e performático; SSR total adiciona servidor e custo sem necessidade. |
| Fonte do conteúdo | Content collection `glob` MD/MDX (já existe); CMS headless; JSON único | Collection `blog` evoluída | Já instalada; validação Zod/typing e imagens otimizadas; CMS seria dependência nova fora do escopo. |
| Categorias | Enum fixo em TS; collection `file()` JSON; página própria por categoria | `src/data/categories.json` via `file()` + seletor na listagem (D-02, D-05) | Autor adiciona categoria sem tocar código (RF-08 de `categorias.md`); página própria é NG-01; enum exigiria deploy para nova categoria. |
| Paginação | `paginate()`/rotas estáticas `/pagina/N/`; query `?pagina=N` só no cliente; renderização sob demanda | Rotas estáticas geradas via `getStaticPaths` + paginação cliente para filtro (D-03/D-04/D-05) | 404 nativo para página inexistente; links `<a href>` rastreáveis; sem servidor. Evita depender de API de paginação incerta na versão 7. |
| Filtro de categoria | Página por categoria; filtro sem URL; filtro com `?categoria=` no cliente | `?categoria=` + `&pagina=N` com History API e aprimoramento progressivo (D-05) | Atende URL/recarregar/voltar (RF-09); mantém HTML estático da lista completa; sem página própria (NG-01). Trade-off: filtro exige JS. |
| Newsletter — envio | POST direto do navegador à plataforma; formulário hospedado com redirect; endpoint Astro sob demanda | Endpoint `POST /api/newsletter` com adaptador (D-11) | Permite validação/trim no servidor, segredo fora do cliente, timeout e mensagens exatas; exige decisão de hospedagem/adaptador (lacuna). |
| Newsletter — consentimento | Inscrição direta; checkbox opcional; checkbox obrigatório + double opt-in | Checkbox obrigatório não marcado + double opt-in da plataforma (D-10/D-11) | Decisão D-02b e LGPD (arts. 7º, 8º e 9º); plataforma registra consentimento e envia confirmação. |
| Consentimento de cookies | Scripts fixos no HTML; Google Consent Mode com negado padrão; banner próprio que bloqueia scripts | Banner próprio + `localStorage` + inserção dinâmica de scripts (D-07) | Requisito "nenhuma requisição ao domínio do Google antes do aceite" e "Aceitar"/"Recusar" de igual destaque; CMP externa seria dependência nova. |
| Google Analytics | gtag fixo; Consent Mode; gtag inserido só após aceite | gtag async após aceite + `page_view` + evento `tempo_leitura_artigo` (D-08) | Atende RF-01 a RF-09 de `google-analytics.md`; tempo só com aba visível; sem dados pessoais. |
| Google AdSense | Auto ads; blocos manuais fixos; blocos manuais condicionados a config/consentimento | Blocos manuais com publisher + slot IDs, rótulo "Publicidade", altura reservada e colapso (D-09) | Controle de posição, sem formatos vedados (pop-up/flutuante) e sem anúncios em 404/estados vazios/apoio; auto ads descartados. |
| Medição de tempo | Tempo total com aba aberta; tempo visível próprio; usar só métrica nativa de engajamento do GA4 | Timer próprio com `visibilitychange` + evento custom (D-08) | Spec pede segundos apenas com aba visível e evento consultável; métrica nativa não garante exclusão do tempo oculto. |
| UI/interatividade | React em todas as ilhas; Astro + scripts TS pequenos | Astro + scripts TS pequenos (D-01/D-06) | Menos código e hidratação; React segue disponível na stack; filtro/consentimento/formulário são pequenos e isolados. |
| Estilos | CSS global do scaffold; Tailwind 4 | A definir no `docs/design-brief.md` (Taste), usando CSS/Tailwind já instalados (D-18) | Hierarquia do `AGENTS.md`: design brief antes da UI; Tailwind 4 exige `@import "tailwindcss"` no CSS global. |
| Testes | Manuais; Playwright com rede real; Playwright com mocks | Playwright em `tests/` com interceptação/mocks (D-17) | `AGENTS.md` exige Playwright e proíbe envios reais; mocks evitam GA/AdSense/newsletter reais. |
| Hospedagem do endpoint | `@astrojs/node` standalone; adaptadores Netlify/Vercel/Cloudflare; função serverless separada | Pendente de Natan (D-11) | Nenhuma dependência pode ser instalada sem aprovação; a escolha depende do provedor onde o blog será publicado. |

## 5. Padrões e normas aplicáveis

- 🟢 **LGPD (Lei 13.709/2018):** consentimento livre, informado, específico e revogável (arts. 7º, I, 8º e 9º); finalidade, adequação, necessidade e transparência (art. 6º); direitos do titular (art. 18); transferência internacional (art. 33); registro das operações (art. 37); encarregado (art. 41); segurança e comunicação de incidentes (arts. 46 a 48); crianças/adolescentes (art. 14, TFUA quando aplicável). Fontes oficiais: `https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm`.
- 🟢 **Políticas do Programa AdSense:** `https://support.google.com/adsense/answer/48182` — sem cliques inválidos/auto-clique, sem incentivo a cliques, sem anúncios em páginas sem conteúdo (404/estados vazios), sem pop-ups/caixas flutuantes, sem navegação enganosa ou modificação de código para inflar métricas.
- 🟢 **Conteúdo obrigatório do AdSense:** `https://support.google.com/adsense/answer/1348695` — avisos sobre cookies de terceiros/Google, personalização por visitas anteriores, links `https://www.google.com/settings/ads` e `https://www.aboutads.info`, e link "Como o Google usa informações de sites ou apps que usam nossos serviços".
- 🟢 **Google AdSense e LGPD:** `https://support.google.com/adsense/answer/9928203` — retenção de dados do Analytics (2 ou 14 meses), anúncios não personalizados, tag TFUA para menores, link de informações do Google.
- 🟢 **WCAG 2.1 AA / HTML semântico:** `lang="pt-BR"`, um `h1` por página, `aria-current="page"`, `aria-live` em mensagens de formulário, foco visível, navegação por teclado, contraste e textos alternativos.
- 🟢 **Segurança web:** HTTPS em links externos, `rel="noopener noreferrer"` com `target="_blank"`, validação no cliente e no servidor, nenhum segredo no código do cliente, nenhum dado pessoal em logs.
- 🟢 **Boas práticas Astro 7.5.2:** content collections com schema Zod, rotas estáticas via `getStaticPaths`, scripts de cliente em `<script>` processados pelo Astro, imagens via `astro:assets`, `import.meta.env` para variáveis públicas.

## 6. Open Questions das specs e situação no plano

| Origem | Pergunta em aberto | Situação | Decisão / pendência |
|--------|--------------------|----------|---------------------|
| `artigos.md` OQ-01 | Qual stack/gerador será usado? | Resolvida | D-03 do requirements (scaffold Astro 7.5.2) e D-01 do roadmap. |
| `artigos.md` OQ-02 | Metadados editoriais além de título, resumo, conteúdo, categoria e data? | Resolvida no MVP | Sem autor/tempo estimado neste ciclo; apenas capa opcional com `alt` (D-02). |
| `artigos.md` OQ-03 | Posições de anúncio e newsletter no artigo? | Resolvida | Newsletter no corpo/fluxo do artigo; anúncio abaixo do conteúdo (D-09/D-10; `google-adsense.md` RF-02). |
| `listagem-e-paginacao.md` OQ-01 | URL da paginação: `/pagina/N` ou `/page/N`? | Resolvida | `/pagina/N/` (D-03). |
| `listagem-e-paginacao.md` OQ-02 | Incluir primeira/última página além de anterior/números/próxima? | Resolvida | Apenas Anterior, números e Próxima (D-04). |
| `listagem-e-paginacao.md` OQ-03 | Proporção das imagens dos thumbs? | Pendente de design | Será definida em `docs/design-brief.md` (Etapa 1 do fluxo de design); sugestão de card uniforme com `aspect-ratio` no CSS. |
| `categorias.md` OQ-01 | Quais categorias novas e quem aprova? | Fora do MVP | Autor adiciona entradas em `src/data/categories.json` (D-02); sem fluxo de aprovação no site. |
| `categorias.md` OQ-02 | Categoria com cor ou ícone? | Resolvida no MVP | Apenas nome como rótulo textual; cores/ícones podem entrar no design brief se não criarem ambiguidade. |
| `categorias.md` OQ-03 | Considerar histórico do navegador entre filtros? | Resolvida | Sim, via `history.pushState`/`popstate` (D-05). |
| `newsletter.md` OQ-01 | Qual plataforma externa (Mailchimp, Buttondown, Beehiiv, Brevo etc.)? | Pendente 🔴 | Natan define antes do coding; precisa oferecer double opt-in, registro de consentimento, descadastro e endpoint com credencial de servidor. |
| `newsletter.md` OQ-02 | Controlador, encarregado, contato e texto final da Política? | Pendente 🔴 | Natan com apoio jurídico (D-13); integrações ficam desligadas até preencher. |
| `newsletter.md` OQ-03 | Meta numérica de assinantes? | Pendente | Fora da implementação; requisito de negócio a definir por Natan. |
| `area-de-membros.md` OQ-01 | Qual plataforma de apoio/pagamento e URL? | Pendente 🔴 | Natan define `PUBLIC_SUPPORT_URL`; sem URL a página exibe aviso (D-12). |
| `area-de-membros.md` OQ-02 | Link de apoio só no cabeçalho ou também rodapé/artigos? | Resolvida | Apenas no cabeçalho de todas as páginas públicas (RF-04 da spec; D-12). |
| `area-de-membros.md` OQ-03 | Meta de receita de apoio? | Pendente | Fora da implementação. |
| `area-de-membros.md` OQ-04 | Revisão jurídica do texto de apoio/LGPD? | Pendente 🔴 | Incluída na revisão jurídica de Natan antes da ativação (D-13). |
| `google-analytics.md` OQ-01 | Controlador, encarregado, contato, texto da Política? | Pendente 🔴 | Mesma pendência jurídica de D-13. |
| `google-analytics.md` OQ-02 | Identificador GA4 (`G-XXXXXXX`) e conta Google? | Pendente 🔴 | Natan fornece `PUBLIC_GA_ID`; sem ele GA fica desligado (D-08/D-14). |
| `google-analytics.md` OQ-03 | Como registrar o tempo de leitura no GA4? | Resolvida | Evento personalizado `tempo_leitura_artigo` + `page_view` automático (D-08). |
| `google-analytics.md` OQ-04 | Alvo numérico de tempo de leitura? | Pendente | Fora da implementação. |
| `google-adsense.md` OQ-01 | Controlador/encarregado/contato/texto da Política? | Pendente 🔴 | D-13. |
| `google-adsense.md` OQ-02 | Conta aprovada e identificador `ca-pub-...`? | Pendente 🔴 | Natan fornece `PUBLIC_ADSENSE_CLIENT` e IDs de slot; sem eles AdSense fica desligado (D-09/D-14). |
| `google-adsense.md` OQ-03 | Quantas posições e onde? | Resolvida na spec/plano | Uma na home (abaixo da paginação) e uma no artigo (abaixo do conteúdo) (D-09); slots configuráveis. |
| `google-adsense.md` OQ-04 | Meta de receita mensal? | Pendente | Fora da implementação. |

🟡 Decisões adicionais de planejamento: retenção GA4 (2 ou 14 meses), anúncios personalizados/não personalizados e TFUA ficam para configuração da conta por Natan (D-08/D-13); o requisito de "conformidade" do `AGENTS.md` elevou o consentimento e a Política a requisitos Must.

## 7. Referências consultadas

- Astro Docs — Content collections: https://docs.astro.build/en/guides/content-collections/
- Astro Docs — On-demand rendering: https://docs.astro.build/en/guides/on-demand-rendering/
- Astro Docs — Endpoints: https://docs.astro.build/en/guides/endpoints/
- Astro Docs — Node adapter: https://docs.astro.build/en/guides/integrations-guide/node/
- LGPD — Lei 13.709/2018: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- Políticas do Programa AdSense: https://support.google.com/adsense/answer/48182
- Conteúdo obrigatório do AdSense: https://support.google.com/adsense/answer/1348695
- Google AdSense e LGPD: https://support.google.com/adsense/answer/9928203
- Especificações SDD do projeto: `_reversa_sdd/sdd/*.md`; PRD: `_reversa_sdd/prd.md`; requisitos da feature: `_reversa_forward/001-mvp-blog-financas/requirements.md`.
