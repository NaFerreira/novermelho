# Relatório de Auditoria: novermelho (MVP)

> Feature: `001-mvp-blog-financas` · Etapa 3 do fluxo de design (Impeccable — auditoria técnica + crítica de UX)
> Data: `2026-12-18` · Escopo: páginas públicas do MVP (home, paginação, artigo, `/seja-membro/`, `/politica-de-privacidade/`, 404, banner de cookies, newsletter e anúncios)
> Autoridade visual: `docs/design-brief.md` · Método: detector Impeccable (`impeccable detect --json`), suíte Playwright (132 testes em 375/768/1280 px), script de varredura de contraste/alvos/headings e inspeção do build de produção com fixtures. Execução em contexto único (sem subagentes); nenhum item foi corrigido nesta etapa.

## Audit Health Score

| # | Dimensão | Nota | Destaque |
|---|----------|------|----------|
| 1 | Acessibilidade | 3/4 | WCAG AA atendido no essencial (contraste, foco, teclado, labels); home pula de H1 para H3 (achado do detector) e alguns alvos de toque ficam abaixo de 44 px. |
| 2 | Performance | 3/4 | CSS 12,3 KB, JS do site leve, fonte local 35,7 KB com preload, capa em WebP 23 KB; a capa do artigo usa `loading="lazy"` e um chunk React de 214,8 KB (não referenciado em nenhum HTML) é emitido no build. |
| 3 | Theming | 4/4 | Tokens da paleta `oxblood-grey` aplicados de forma consistente (`--p-*`, `--font-sans`, `--r-*`, `--s-*`); sem cores hard-coded fora dos tokens; sem modo escuro (por decisão do brief). |
| 4 | Responsividade | 3/4 | Sem rolagem horizontal em 375/768/1280 px (testado); grade 1/2/3 colunas; menu em folha cheia; alvos de toque pequenos no rodapé/marca e checkbox de 20 px. |
| 5 | Integridade da implementação | 3/4 | Sistema coerente e específico do blog; páginas legadas `/about/` (Lorem Ipsum em inglês) e `site: example.com` ainda no build/sitemap; textos jurídicos parametrizados com "A definir". |
| **Total** | | **16/20** | **Good (bom — endereçar as dimensões fracas)** |

**Veredito de integridade:** aprovado com ressalvas. O conjunto é coerente com o brief (paleta de dois tons, Rethink Sans, cartões 3×3, foco visível, consentimento bloqueando scripts, anúncios só após aceite). Os itens que impedem o "pronto para publicar" são operacionais/legais (domínio real, textos jurídicos, página `/about/` legada), não falhas de arquitetura.

## Resumo executivo

- **Total de achados:** 15 — **P0: 0** · **P1: 4** · **P2: 5** · **P3: 6**
- **Top 5 críticos:**
  1. `[P1]` Home pula a hierarquia de headings (H1 → H3 nos cards) — detector Impeccable.
  2. `[P1]` Página legada `/about/` continua pública e no sitemap com Lorem Ipsum em inglês.
  3. `[P1]` `site` ainda é `https://example.com` (canonical, og:url, RSS e sitemap).
  4. `[P1]` Política de Privacidade fica com "A definir" (controlador, encarregado, data, retenção) enquanto as variáveis não forem preenchidas — bloquear ativação de GA/AdSense/newsletter até revisão jurídica.
  5. `[P2]` Capa do artigo com `loading="lazy"` (candidata a LCP) e alvos de toque abaixo de 44 px.
- **Próximos passos:** escolher quais itens corrigir (T065), aplicar as correções escolhidas, rodar `npm run build` + Playwright (T066) e fechar o checklist de segurança/privacidade (T067).

## O que foi verificado (evidências)

- **Detector Impeccable (`impeccable detect --json`)** nos HTMLs do build de produção com fixtures: 1 achado — `skipped-heading` em `index.html` ("H1 seguido de H3, sem H2").
- **Playwright:** 132 testes passando (44 cenários × 3 larguras: 375×812, 768×1024, 1280×800), cobrindo links internos/externos, menu mobile, teclado, console, consentimento (aceitar/recusar/revogar), newsletter (validação, estados, erros mockados), GA4 (page_view, tempo de leitura, aba oculta, sem PII), AdSense (posições, rótulo, unfilled, páginas vedadas, bloqueio), política LGPD/AdSense e página de apoio.
- **Varredura técnica (375 px):** 0 violações de contraste nos textos visíveis; 0 imagens sem `alt`; 1 H1 por página; 0 rolagem horizontal; alvos de toque abaixo de 44 px listados abaixo.
- **Build de produção (fixtures):** CSS 12,3 KB; JS referenciado pelas páginas: ~1,1 KB (BaseLayout) + scripts inline pequenos; fonte Rethink Sans local 35,7 KB com `<link rel="preload">`; capa otimizada em WebP (23 KB) com `width`/`height`.
- **Não testado:** rede real do Google Analytics/AdSense (blocos e scripts foram mockados, por regra de não enviar dados reais), API real de newsletter (provedor ainda não escolhido), Safari/Firefox, dispositivos físicos, leitores de tela reais e Lighthouse (não instalado).

## Achados detalhados por gravidade

### P1 — Maiores (corrigir antes de publicar)

- **[P1] Hierarquia de headings pula H2 na home**
  - **Local:** `src/components/PostCard.astro` (título do card em `<h3>`), `src/components/PostListing.astro`.
  - **Categoria:** Acessibilidade.
  - **Impacto:** quem navega por headings no leitor de tela ouve H1 e depois uma lista de H3 sem H2; a seção "Artigos" não tem heading próprio. Detectado por `skipped-heading`.
  - **WCAG/Referência:** WCAG 1.3.1 (informação e relações) / boas práticas de outline.
  - **Recomendação:** adicionar um `<h2>` visível ou visualmente oculto ("Artigos") antes da grade ou trocar o título dos cards para `<h2>` nas páginas de listagem (e manter o estilo da classe `.post-card__title`).
  - **Comando sugerido:** `/impeccable adapt`

- **[P1] Página `/about/` legada, com Lorem Ipsum em inglês, segue pública e no sitemap**
  - **Local:** `src/pages/about.astro` (arquivo pré-existente do scaffold; aparece em `sitemap-0.xml` como `https://example.com/about/`).
  - **Categoria:** Integridade da implementação / Conteúdo.
  - **Impacto:** página fora do escopo acessível por URL direta e indexável, com texto placeholder em inglês ("About Me", Lorem Ipsum), o que conflita com idioma pt-BR, confiança do leitor e o checklist de "nenhum Lorem Ipsum do scaffold em página pública".
  - **Recomendação:** remover `src/pages/about.astro` (e o asset placeholder associado) na refatoração final — a política do projeto exige confirmação antes de apagar arquivo pré-existente — ou reescrevê-la como página real. Alternativa mínima: excluir `/about/` do sitemap.
  - **Comando sugerido:** `/impeccable polish`

- **[P1] Domínio de produção ainda é `https://example.com`**
  - **Local:** `astro.config.mjs` (`site: 'https://example.com'`).
  - **Categoria:** Integridade da implementação / SEO.
  - **Impacto:** canonical, `og:url`, sitemap e RSS apontam para `example.com`; ao publicar sem trocar, buscadores recebem URL canônica errada.
  - **Recomendação:** definir o domínio real (decisão de Natan) e substituir a linha antes do deploy. Nenhum código adicional necessário.
  - **Comando sugerido:** `/impeccable harden`

- **[P1] Política de Privacidade com campos "A definir" até configuração/revisão jurídica**
  - **Local:** `src/pages/politica-de-privacidade.astro`, `.env.example` (`PUBLIC_CONTROLLER_*`, `PUBLIC_DPO_*`, `PUBLIC_POLICY_UPDATED_AT`, `PUBLIC_POLICY_RETENTION`).
  - **Categoria:** Integridade da implementação / Conformidade LGPD.
  - **Impacto:** publicar com "A definir" no controlador, encarregado, retenção e data descumpre o dever de informação (art. 9º da LGPD) e o conteúdo obrigatório do AdSense; as integrações devem permanecer desligadas até lá.
  - **Recomendação:** preencher as variáveis com os dados aprovados (controlador, contato, encarregado, retenção, data) e revisão jurídica antes de ativar GA4, AdSense e newsletter. O código já exibe os valores configurados e não inventa dados quando ausentes.
  - **Comando sugerido:** `/impeccable harden`

### P2 — Menores (corrigir na próxima passada)

- **[P2] Capa do artigo com `loading="lazy"` (candidata a LCP)**
  - **Local:** `src/layouts/BlogPost.astro` (`<Image ... />` da capa).
  - **Categoria:** Performance.
  - **Impacto:** a imagem de capa acima da dobra atrasa o LCP em artigos com imagem (RNF-02: LCP ≤ 2,5 s em 4G simulado).
  - **Recomendação:** usar `loading="eager"` (e opcionalmente `fetchpriority="high"`) na capa do artigo; os cards da grade podem continuar com `loading="lazy"`.
  - **Comando sugerido:** `/impeccable optimize`

- **[P2] Alvos de toque abaixo de 44 px**
  - **Local:** `src/components/Header.astro` e `Footer.astro` (`.brand` ≈ 32 px de altura), `.footer-links a` ("Política de Privacidade" ≈ 24 px), `src/components/NewsletterForm.astro` (checkbox de 20×20 px; o label amplia a área, mas o campo em si é pequeno).
  - **Categoria:** Responsividade / Acessibilidade.
  - **Impacto:** toque menos confortável no celular; WCAG 2.5.8 AA (mínimo 24 px) é atendido, mas o brief pede 44 px.
  - **Recomendação:** `min-height: 44px` com padding nos links de marca/rodapé e área clicável de 44 px para o checkbox (label com padding ou wrapper).
  - **Comando sugerido:** `/impeccable adapt`

- **[P2] Fato do herói escrito à mão ("3 editorias: Curiosidades, Impostos e Como funciona.")**
  - **Local:** `src/pages/index.astro`.
  - **Categoria:** Integridade da implementação.
  - **Impacto:** o autor pode adicionar uma 4ª categoria em `src/data/categories.json` (RF-08 de `categorias.md`) sem tocar no código, e o texto do herói fica desatualizado.
  - **Recomendação:** gerar a linha a partir da collection `categories` ou usar um fato neutro que não dependa da quantidade.
  - **Comando sugerido:** `/impeccable clarify`

- **[P2] Menu mobile em folha cheia sem travar rolagem do fundo nem conter foco**
  - **Local:** `src/components/Header.astro`, `src/styles/global.css` (`.site-nav` em `max-width: 639px`).
  - **Categoria:** Acessibilidade / Responsividade.
  - **Impacto:** com o menu aberto, o Tab pode sair para controles atrás da folha e o conteúdo de fundo continua rolável.
  - **Recomendação:** adicionar `overflow: hidden` no `body` enquanto o menu estiver aberto e conter o foco (ou usar `<dialog>`/`inert` no conteúdo de fundo).
  - **Comando sugerido:** `/impeccable adapt`

- **[P2] Newsletter sem provedor real: endpoint responde 503 se o formulário for ligado sem credenciais**
  - **Local:** `src/lib/newsletter.ts`, `.env.example`.
  - **Categoria:** Integridade da implementação.
  - **Impacto:** se `PUBLIC_NEWSLETTER_ENABLED=true` sem `NEWSLETTER_API_URL`/`NEWSLETTER_API_KEY`/`NEWSLETTER_LIST_ID`, o leitor preenche tudo e recebe "Não foi possível concluir agora. Tente novamente."; o mapeamento do provedor é genérico até a plataforma ser escolhida (decisão de Natan em T004).
  - **Recomendação:** manter o formulário desligado em produção até escolher/contratar a plataforma, adaptar o payload/mapeamento ao contrato dela e validar o double opt-in real.
  - **Comando sugerido:** `/impeccable harden`

### P3 — Polimento

- **[P3] Chunk React/Astro de 214,8 KB emitido no build sem ser referenciado em nenhum HTML**
  - **Local:** `astro.config.mjs` (`react()`), saída `_astro/client.*.js`.
  - **Categoria:** Performance / Integridade da implementação.
  - **Impacto:** nenhum custo de rede hoje (nenhuma página o requisita), mas incha o artefato de deploy e confunde medições de tamanho.
  - **Recomendação:** remover a integração `react()` e as dependências React se nenhum componente React for usado no MVP (a stack permite, mas o blog não hidrata React); ou documentar a decisão de manter.
  - **Comando sugerido:** `/impeccable optimize`

- **[P3] Mensagem de erro do checkbox de consentimento sem `aria-describedby` próprio**
  - **Local:** `src/components/NewsletterForm.astro`, `src/scripts/newsletter.ts`.
  - **Categoria:** Acessibilidade.
  - **Impacto:** a linha `role="status"` anuncia o erro, mas o checkbox não referencia a mensagem como descrição do campo.
  - **Recomendação:** apontar `aria-describedby` do checkbox para o id da área de status (ou id dedicado de erro).
  - **Comando sugerido:** `/impeccable clarify`

- **[P3] Região de anúncio anuncia "Publicidade" duas vezes**
  - **Local:** `src/components/AdSlot.astro` (`aria-label="Publicidade"` no `<aside>` + `<span class="ad-label">Publicidade</span>`).
  - **Categoria:** Acessibilidade.
  - **Impacto:** leitor de tela pode ler o rótulo duas vezes.
  - **Recomendação:** remover o `aria-label` do `<aside>` (o texto visível já nomeia) ou marcar o span como decorativo.
  - **Comando sugerido:** `/impeccable polish`

- **[P3] Sem JavaScript, o filtro de categoria não filtra e o fallback da newsletter é uma página HTML sem estilo**
  - **Local:** `src/scripts/category-filter.ts`, `src/pages/api/newsletter.ts`.
  - **Categoria:** Aprimoramento progressivo.
  - **Impacto:** pequeno grupo de leitores; o HTML inicial continua navegável e indexável (D-05). O formulário nativo ainda envia e recebe a mensagem, mas em página crua.
  - **Recomendação:** aceitar como trade-off documentado do MVP; opcionalmente estilizar a resposta de fallback ou redirecionar de volta com mensagem.
  - **Comando sugerido:** `/impeccable harden`

- **[P3] Tabelas da Política com `display: block` para rolar dentro de si**
  - **Local:** `src/styles/global.css` (`.policy-table`).
  - **Categoria:** Responsividade.
  - **Impacto:** sem rolagem horizontal na página (testado), mas a tabela perde parte do comportamento nativo de tabela em alguns navegadores.
  - **Recomendação:** envolver cada tabela em um contêiner com `overflow-x: auto` e manter `display: table` no elemento.
  - **Comando sugerido:** `/impeccable adapt`

- **[P3] Sem `PRODUCT.md`/`DESIGN.md` do Impeccable; autoridade visual está em `docs/design-brief.md`**
  - **Local:** raiz do projeto.
  - **Categoria:** Integridade da implementação.
  - **Impacto:** comandos futuros do Impeccable pedem `init`/`context`; o `impeccable context` reportou `NO_PRODUCT_MD`.
  - **Recomendação:** opcionalmente rodar `/impeccable init` e `/impeccable document` para registrar o produto e o sistema visual atual; não bloqueia o MVP.
  - **Comando sugerido:** `/impeccable document`

## Padrões e questões sistêmicas

- Não há cores hard-coded fora dos tokens CSS; o sistema de dois tons do brief é seguido em todas as páginas e estados.
- A causa raiz do achado de heading é o componente `PostCard` ter sido pensado para caber em qualquer contexto (grade ou artigo) com `<h3>` fixo; corrigir no componente resolve todas as listagens (home e `/pagina/N/`).
- Dois itens de "pronto para publicar" são configuração/limpeza, não código: domínio real e remoção do `/about/` legado.
- O fallback de integrações desligadas está consistente (GA, AdSense, newsletter, apoio): tudo depende de variável de ambiente válida e nada quebra a leitura quando ausente.

## Achados positivos

- 132 testes Playwright passando em 375/768/1280 px, sem erros de console nas páginas principais e sem requisições ao Google antes do aceite (GA4 e AdSense só carregam após consentimento; revogação recarrega sem scripts).
- Contraste: 0 violações na varredura dos textos visíveis (tinta `#7d0c14` sobre `#e2e2e2` ≈ 14:1; `--p-muted` sobre fundo/superfície acima de 4,5:1).
- Acessibilidade: skip link primeiro no Tab, foco visível em todos os controles percorridos, um H1 por página, `aria-current` na paginação, `aria-expanded` no menu, labels associados e mensagens de status com `aria-live`.
- Performance: CSS de 12,3 KB, fonte Rethink Sans auto-hospedada (35,7 KB) com preload, capa otimizada em WebP, altura reservada dos anúncios (250 px desktop / 100 px mobile) e colapso em `unfilled`/bloqueio sem deslocar o layout.
- Microcopy fiel às specs (mensagens exatas da newsletter, estados vazios, 404, avisos de apoio) e página de Política com todos os avisos obrigatórios do AdSense e links oficiais com `rel="noopener noreferrer"`.

## Correções aplicadas após a auditoria (T065–T067, em 2026-12-18)

Natan escolheu corrigir todos os itens P1, P2 e P3. Status após as correções (`npm run build` passando, **132 testes Playwright passando** nas 3 larguras, detector Impeccable reexecutado sem achados `[]`, 0 violações de contraste, 0 alvos fora do mínimo nas páginas auditadas, 0 rolagem horizontal):

| Achado | Status | O que foi feito |
|--------|--------|-----------------|
| P1 1 — headings H1 → H3 na home | **Corrigido** | Títulos dos cards passaram a ser `<h2>` (servidor em `PostCard.astro` e cliente em `category-filter.ts`); detector retorna `[]`. |
| P1 2 — `/about/` legado com Lorem Ipsum | **Corrigido** | `src/pages/about.astro` e os 6 `src/assets/blog-placeholder-*.jpg` removidos com autorização de Natan; `/about/` saiu do build e do sitemap. |
| P1 3 — domínio `example.com` | **Corrigido** | Natan criou o domínio; `site` agora é `https://novermelho.blog.naferreira.com.br` (canonical, og:url, RSS e sitemap atualizados; teste de canonical ajustado). |
| P1 4 — dados jurídicos "A definir" | **Resolvido na configuração de deploy** | Dados informados por Natan em 2026-12-18 e aplicados no build do GitHub Pages: controlador e encarregado Natan Borges Ferreira, contato `naferreira.dev@gmail.com`, atualização 18/12/2026 e texto de retenção (GA4 2 meses, cookies AdSense, newsletter enquanto ativa). Recomenda-se revisão jurídica antes de ativar GA4/AdSense/newsletter. |
| P2 5 — capa do artigo com `loading="lazy"` | **Corrigido** | Capa do artigo com `loading="eager"` e `fetchpriority="high"`; 3 primeiros cards da listagem também priorizados. |
| P2 6 — alvos de toque < 44 px | **Corrigido** | `.brand` e links do rodapé com `min-height: 44px`; checkbox virou input dentro do `<label>` com área clicável de 44 px e caixa de 24 px. Varredura sem alvos pequenos. |
| P2 7 — "3 editorias" fixo no herói | **Corrigido** | Texto gerado a partir da collection `categories` com `Intl.ListFormat('pt-BR')` (singular/plural tratados). |
| P2 8 — menu mobile sem travar rolagem/conter foco | **Corrigido** | `body.menu-open { overflow: hidden }`, contenção de foco por Tab/Shift+Tab no cabeçalho enquanto aberto e `aria-label` dinâmico no botão; teste de teclado atualizado para o comportamento de folha cheia. |
| P2 9 — newsletter genérica sem provedor | **Pendente de plataforma** | Mantida desligada por configuração (`PUBLIC_NEWSLETTER_ENABLED` padrão `false`) e resposta 503 sem `NEWSLETTER_API_*`; adaptar o contrato ao provedor escolhido e validar o double opt-in antes de ligar. |
| P3 10 — chunk React de 214,8 KB | **Corrigido** | Integração `react()` removida do `astro.config.mjs`; build de teste ficou com 4,5 KB de JS e sem o chunk `client.*.js` (as dependências seguem no `package.json` da stack). |
| P3 11 — `aria-describedby` do checkbox | **Corrigido** | Checkbox de consentimento agora referencia a área de status do formulário via `aria-describedby`. |
| P3 12 — "Publicidade" anunciada duas vezes | **Corrigido** | Rótulo visual ficou `aria-hidden="true"`; o `<aside>` mantém `aria-label="Publicidade"` como nome acessível único. |
| P3 13 — fallback sem JS / filtro sem JS | **Parcial / limitação documentada** | O fallback HTML do endpoint da newsletter ganhou estilo mínimo da paleta e link de volta; o filtro de categoria sem JavaScript continua a limitação progressiva registrada em D-05 (HTML inicial "Todas" continua navegável e indexável). |
| P3 14 — tabelas da Política com `display:block` | **Corrigido** | Tabelas voltaram a `display: table` dentro de `.table-wrap { overflow-x: auto }`; sem rolagem horizontal da página em 375 px. |
| P3 15 — sem `PRODUCT.md`/`DESIGN.md` | **Aceito (opcional)** | Não bloqueia o MVP; `docs/design-brief.md` segue como autoridade visual. Pode ser gerado depois com `/impeccable init` ou `/impeccable document`. |

**Checklist final de segurança e privacidade (T067):** `.env` inexistente e ignorado pelo git; `.env.example` sem segredos (único valor preenchido é `PUBLIC_NEWSLETTER_ENABLED=false`); nenhum `console.*` em `src/`; nenhum e-mail em logs do endpoint; nenhum Lorem Ipsum/Astronaut em `src/` ou `dist/client/`; `/about/` ausente do build; links externos com `https://`, `target="_blank"` e `rel="noopener noreferrer"` (cobertos por teste); canonical/sitemap no domínio `novermelho.blog.naferreira.com.br`; data da Política exibida a partir de `PUBLIC_POLICY_UPDATED_AT` (18 de dezembro de 2026 no ambiente de teste) — pendente preencher em produção junto com os demais dados jurídicos.

## Ações recomendadas (em ordem de prioridade)

1. **[P1] `/impeccable adapt`**: corrigir a hierarquia de headings da listagem (H2 para os cards ou H2 oculto "Artigos").
2. **[P1] `/impeccable polish`**: remover a página legada `/about/` (com sua confirmação, pois é arquivo pré-existente) ou reescrevê-la.
3. **[P1] `/impeccable harden`**: trocar `site` pelo domínio real e preencher os dados jurídicos da Política antes de ativar as integrações.
4. **[P2] `/impeccable optimize`**: `loading="eager"` na capa do artigo e avaliar a remoção de `react()` se não houver componente React.
5. **[P2] `/impeccable adapt`**: alvos de toque de 44 px (marca, links do rodapé, checkbox) e contenção de foco/rolagem do menu mobile.
6. **[P2] `/impeccable clarify`**: gerar a linha "3 editorias" a partir das categorias e associar o erro do checkbox com `aria-describedby`.
7. **[P2] `/impeccable harden`**: manter a newsletter desligada até configurar a plataforma real e validar o double opt-in.
8. **[P3] `/impeccable polish`**: ajustes finos (rótulo de anúncio sem duplicação, tabelas da Política com contêiner de rolagem, `PRODUCT.md`/`DESIGN.md` opcionais).
9. **`/impeccable polish`**: revisão final depois das correções escolhidas.

> Você pode me pedir para executar estas ações uma a uma, todas de uma vez ou na ordem que preferir.
>
> Rode `/impeccable audit` novamente depois das correções para acompanhar a nota.

## Auditoria incremental — 2026-12-19 (Google AdSense, Caminho B)

> Escopo: apenas o bloco de ativação do Google AdSense (script/meta no `<head>`, `public/ads.txt`, cliente padrão, banner de cookies, Política de Privacidade e testes). Método: revisão PonyTail do diff, `npm run build`, suíte Playwright nas 3 larguras e inspeção do HTML de produção (home, artigo e 404).

**Resultado técnico:**
- `npm run build` concluiu sem erros.
- **165 testes Playwright passando** (55 cenários × 375/768/1280 px), sem erros de console ou requisições falhas.
- HTML gerado: home e artigo contêm o script `adsbygoogle.js?client=ca-pub-7389204852523305` com `async` e `crossorigin="anonymous"`, a meta `google-adsense-account` e o `ads.txt` com a linha exata `google.com, pub-7389204852523305, DIRECT, f08c47fec0942fa0`; 404 `noindex` mantém a meta e não carrega o script.
- Banner e Política foram atualizados para refletir que o AdSense carrega ao visitar o site e que somente o Google Analytics depende do aceite.

**Achados priorizados (não corrigidos nesta etapa):**
- **[P1 — operacional/legal]** O script do AdSense é requisitado antes do consentimento (decisão explícita de Natan pelo Caminho B). A Política passou a declarar legítimo interesse (art. 7º, IX, da LGPD) para anúncios; recomenda-se revisão jurídica antes do deploy e, se desejado, configuração de consentimento para publicidade personalizada no painel do Google. Correção depende de decisão de produto/legal.
- **[P3 — configuração]** Sem `PUBLIC_ADSENSE_SLOT_HOME` e `PUBLIC_ADSENSE_SLOT_ARTICLE` no deploy, apenas o script global/Auto ads atua; os blocos manuais de anúncio na home e no artigo continuam desativados por configuração. Informar os IDs de slot no painel do AdSense se quiser ativá-los.

## Auditoria incremental — 2026-12-20 (SEO técnico, breadcrumb, "Leia também" e categorias)

> Escopo: apenas as mudanças do bloco de SEO (title/description/`seoTitle`/`keywords`, meta do Search Console, `lastmod` no sitemap, breadcrumb visível, artigos relacionados, páginas `/categoria/<id>/` e testes). Método: revisão PonyTail, `npm run build`, suíte Playwright nas 3 larguras, inspeção do HTML final e do sitemap.

**Resultado técnico:**
- `npm run build` concluiu sem erros; **174 testes Playwright passando** (58 cenários × 375/768/1280 px).
- Títulos finais medidos no HTML de produção: Lei Rouanet **52**, Combustíveis **51**, Tarifa Hora Certa **50** caracteres (≤ 60). O H1 e o `headline` do `BlogPosting` mantêm o título completo.
- `BlogPosting` com `keywords`; breadcrumb visível + `BreadcrumbList` com Home > categoria > artigo; "Leia também" com até 3 artigos (mesma categoria primeiro, depois recentes), fora do elemento do artigo para não poluir o conteúdo nem o tempo de leitura.
- Páginas `/categoria/impostos/` e `/categoria/como-funciona/` geradas em produção com `CollectionPage`, `BreadcrumbList`, H1, descrição e links para outras editorias; categorias sem artigos publicados não geram rota nem entram no sitemap (evita página vazia indexável).
- Sitemap com `<lastmod>` nos artigos; meta `google-site-verification` presente em todas as páginas.
- Breadcrumb e links de categoria com alvo de toque mínimo de 44 px; foco visível herdado dos links do sistema; cards relacionados usam o mesmo `PostCard` (imagens lazy, `alt` e proporção preservados).

**Achados priorizados (não corrigidos nesta etapa):**
- **[P3 — editorial]** O artigo da Lei Rouanet mantém legendas em itálico abaixo das duas imagens do corpo, conforme as instruções do pacote recebido; o design brief orienta evitar legendas abaixo de imagens. Decisão editorial de Natan (manter ou remover as legendas).
- **[Informativo — externo]** A verificação no Google Search Console depende de Natan concluir a propriedade e enviar `https://novermelho.blog.naferreira.com.br/sitemap-index.xml`; o código de verificação já está no HTML. Nenhuma consulta real ao Search Console foi testada.
