# Design Brief: novermelho (MVP)

> Feature: `001-mvp-blog-financas` · Etapa 1 do fluxo de design (Taste Skill 2.5.1)
> Data: `2026-12-18` · Status: **aguardando aprovação de Natan antes de qualquer código de interface**
> Fontes: `_reversa_forward/001-mvp-blog-financas/requirements.md`, `roadmap.md`, specs em `_reversa_sdd/sdd/`
> Registro do sorteio da skill: `docs/.taste-skill/history.json`

## 1. Contexto e tipo de site

- **O que é:** blog editorial de finanças pessoais em português claro para pessoas comuns e humildes — dúvidas do dia a dia, tributos e tarifas, curiosidades.
- **Quem lê:** pessoas sem formação em finanças, muitas vezes no celular e com pouco tempo.
- **Ações do leitor:** ler um artigo (thumb → página própria, na mesma aba), filtrar por categoria, assinar a newsletter e, se quiser, apoiar o projeto.
- **Kind declarado (Taste):** `service` / `site-kind: other` — conteúdo editorial, não software, produto ou loja. Por isso: sem efeitos WebGL/shader, sem dark mode, sem loops chamativos; base de cor plana + tipografia + capas reais dos artigos (quando existirem) + ícones reais apenas quando forem necessários.
- **Adaptação consciente da skill:** a Taste Skill é feita para sites institucionais de uma página; o blog precisa de listagem com thumbs (3×3 no desktop), filtro, paginação e estados vazios (REQ-02 e REQ-03). Onde a receita da skill conflitar com os requisitos, valem os requisitos (hierarquia do `AGENTS.md`: `AGENTS.md` > `design-brief.md` > instruções das skills). Da skill foram mantidos: paleta e tipografia sorteadas, escala de espaçamento, raio, botão, foco visível, movimento contido e regras de cópia.

## 2. Direção visual

**"Caderno de contas, não banco de investimento."** Fundo cinza-pedra (papel), tinta vinho-escura (oxblood) para títulos, links, botões e foco, muito respiro e tipografia neo-grotesca amigável. A personalidade vem da paleta de dois tons e da hierarquia tipográfica — não de gradientes, sombras, glassmorphism, cards flutuantes ou animações de scroll.

O vermelho do nome `novermelho` conversa com o oxblood do sorteio: é a cor de "estar no vermelho" das contas e da tinta dos livros-caixa, sobre um fundo que lembra papel. O restante da tela fica neutro (cinza-pedra e superfícies um tom mais escuras).

### O que a Taste Skill sorteou

| Peça | Resultado | Como se aplica ao blog |
|------|-----------|------------------------|
| Paleta | `oxblood-grey` (stone ground + oxblood) | Tokens da seção 3, aplicados como vieram da skill. |
| Tipografia | `rethink` (Rethink Sans) | Uma família para tudo: display, títulos, texto, labels e controles. |
| Botões | `arrow` (seta desenhada em SVG no botão primário) | Botão primário com seta; secundário com o mesmo formato de pílula. |
| Marca | `wordmark` | Só o nome `novermelho` em Rethink Sans (peso 400, 20 px no cabeçalho); sem ícone ou símbolo desenhado. |
| Ritmo | `space` | Seções separadas por espaço e linhas finas, sem faixas escuras alternadas. |
| Rodapé | `footer-columns` | Colunas simples: marca + links legais. (`footer-visit` foi descartado porque o blog não tem endereço ou porta.) |
| Hero | `split` / `film` foram descartados | A skill sorteou heróis com foto ou filme, mas o blog não tem foto de produto, fachada ou filme. A home usa um **cabeçalho editorial tipográfico** (h1 + linha de apoio + fato curto) e logo abaixo o seletor + a grade. Nenhuma foto de banco de imagens entra no lugar. |

## 3. Paleta e tokens

Valores literais impressos pelo sorteio (`oxblood-grey`), mantidos como estão:

| Token | Hex | Uso |
|-------|-----|-----|
| `--p-bg` | `#e2e2e2` | Fundo padrão das páginas (cinza-pedra). |
| `--p-surface` | `#d6d6d6` | Blocos de apoio: newsletter, estados vazios, capa sem imagem, rodapé. |
| `--p-ink` | `#7d0c14` | Texto principal, títulos, bordas de controle. Contraste 14,1:1 sobre `--p-bg`. |
| `--p-muted` | `#7a4a4e` | Datas, créditos, rótulos e textos de apoio. Contraste 5,6:1 sobre `--p-bg`. |
| `--p-accent` | `#7d0c14` | Links, foco, estado ativo. |
| `--p-accent-ink` | `#e2e2e2` | Texto sobre `--p-accent`. |
| `--p-action` | `#7d0c14` | Botão primário e foco. |
| `--p-action-ink` | `#e2e2e2` | Rótulo do botão primário. |
| `--p-inv-bg` | `#7d0c14` | Fundo inverso (bloco de fechamento/banner, se necessário). |
| `--p-inv-surface` | `#862323` | Superfície sobre fundo inverso. |
| `--p-inv-ink` | `#e2e2e2` | Texto sobre fundo inverso. |
| `--p-inv-muted` | `#d0b3af` | Texto de apoio sobre fundo inverso. |
| `--p-inv-accent` | `#e2e2e2` | Destaque sobre fundo inverso. |
| `--p-inv-accent-ink` | `#7d0c14` | Texto sobre destaque invertido. |
| `--p-inv-action` | `#e2e2e2` | Botão primário sobre fundo inverso. |
| `--p-inv-action-ink` | `#7d0c14` | Rótulo do botão no fundo inverso. |

**Regras de uso**

- 90–95% da tela é neutra (`--p-bg`/`--p-surface`). O oxblood aparece em títulos, links, botão primário, foco e rótulos — nunca em grandes áreas decorativas.
- Linhas divisórias: `rgba(125, 12, 20, 0.15)` (12–15% da tinta). Sem sombras, sem gradientes, sem vidro fosco.
- Nunca `#000` puro; nunca violeta/lavanda.
- Contraste mínimo AA em todo texto: `--p-muted` só para metadados e textos de apoio; texto corrido em `--p-ink`.
- Estado de erro/sucesso: sempre com texto + ícone ou borda, nunca só cor. Erro de formulário usa `--p-ink` com borda de 2 px e `aria-invalid="true"`; foco usa anel de 2 px em `--p-action` (3:1 sobre o fundo).
- O banner de cookies e o bloco de anúncio usam o mesmo sistema: `--p-surface` + linha de 1 px; anúncio com rótulo "Publicidade" em `--p-muted`, 13 px/500.

## 4. Tipografia

- **Família:** Rethink Sans em todo o site (títulos, texto, botões, labels, números). Traço neo-grotesco, aberto e legível para leitura longa; combina com a paleta sóbria de dois tons.
- **Pesos:** títulos em 400 (`--display-weight: 400`), texto 400, labels/botões/títulos de card em 500. Nada de 700/800. O tracking apertado (`-0.025em` em títulos; `-0.035em` no h1 grande) faz o trabalho de destaque.
- **Escala (desktop / celular, em px):**
  - h1 da home: 72 / 40, entrelinha 1,02, no máximo 3 linhas (42 caracteres no herói; título de artigo pode usar clamp equivalente);
  - h2: 48 / 30;
  - h3 e títulos de card: 22–28 / 20–24 (título de card no grid fica em 20/18, peso 500);
  - texto de apoio/lead: 20 / 17;
  - corpo do artigo e dos cards: 16 / 16 (entrelinha 1,5–1,7; coluna do artigo com até ~68 caracteres);
  - pequenos: 14; labels: 13/500 em caixa de frase (nunca caixa-alta com tracking).
- **Carregamento (decisão a aprovar):** auto-hospedar os arquivos `woff2` do Rethink Sans em `src/assets/fonts/` (substituindo o Atkinson do scaffold), em vez de linkar `fonts.googleapis.com`. Motivo: nenhuma requisição a terceiro antes do consentimento (LGPD/REQ-11) e LCP melhor (RNF-02). Não exige dependência npm nova; o fallback é `system-ui, sans-serif`. Se Natan preferir o link do Google Fonts, é só avisar.
- **Nenhum texto em imagem** (títulos, botões, capas com texto, nomes de categoria): tudo em HTML vivo.

## 5. Dials

A Taste Skill 2.5.1 não expõe mais os dials numéricos; a direção é fixada pelo sorteio acima. Para registro e alinhamento com o `AGENTS.md`, os dials equivalentes deste projeto são:

| Dial | Valor | Leitura prática |
|------|-------|-----------------|
| **VARIANCE** | 3/10 | Layout disciplinado e editorial. A variação aparece na paleta de dois tons, na tipografia e nos estados (vazio, filtro ativo), não em seções experimentais. |
| **MOTION** | 2/10 | Micro-interações discretas: card sobe 2 px e a capa dá zoom de 1.03 no hover; botão avança 1 px no hover e recua no clique; sublinhado de link desenha. Entrada do herói uma única vez ao carregar. Nada de parallax, scroll-jacking ou fade de seção. `prefers-reduced-motion` desliga tudo. |
| **DENSITY** | 4/10 | Respiro de revista: grade de 3×3 com 24 px de intervalo no desktop (12 px no celular), seções com 64–96 px de folga, coluna de artigo confortável. Nada de página esparsa nem amontoada. |

## 6. Sistema de layout e componentes

- **Espaçamento:** escala 4, 8, 12, 16, 24, 32, 48, 64, 96 px. Largura de conteúdo: 1280 px com margem lateral de 80 px no desktop (24 px no celular).
- **Raio:** `soft` — 8 px controles, 12 px painéis, 20 px cards e capas.
- **Botões:** um único par de estilos. Primário preenchido em `--p-action` com rótulo `--p-action-ink` e seta SVG no final; secundário contornado em `--p-ink` sobre o fundo. Altura mínima 44 px (48 px no celular, largura total quando empilhados), rótulo 16/500, padding lateral 24 px. Nada de botão fantasma, com gradiente ou com sombra.
- **Links:** em `--p-ink` com sublinhado desenhado no hover e foco visível; nunca só cor.
- **Header (fixed, opaco):** 72 px no desktop / 56 px no celular, fundo `--p-bg`, linha de 1 px embaixo, z-index 10. Marca `novermelho` à esquerda; links e o botão de menu à direita. `nav-split` adaptado: como o blog tem poucos destinos, ficam apenas **Home** e **Seja membro e me pague um café** (link pedido por REQ-05) com `aria-current="page"` no ativo; no celular, botão de menu 44×44 com `aria-expanded` abre uma folha em tela cheia, 56 px de altura por linha, fecha ao tocar em um link ou no botão.
- **Skip link:** primeiro elemento focável do cabeçalho, âncora `#top` no `<main>`; visível ao primeiro Tab.
- **Cards de thumb (`.card`):** o card inteiro é um `<a href="/blog/{slug}/">` (mesma aba). Estrutura: capa (proporção 3:2, cantos 12 px; `alt` vindo de `heroImageAlt`), rótulo de categoria (13/500 em `--p-muted`), título (20/500, 2 linhas no máximo) e resumo (16 px, até 3 linhas). Sem capa: bloco `--p-surface` com o rótulo da categoria, sem imagem falsa. Hover: card sobe 2 px e a capa amplia 1.03. Foco: anel de 2 px no card.
- **Seletor de categoria:** label visível "Categoria" acima de um `<select>` nativo de 44 px, com "Todas" e as categorias da collection (Curiosidades, Impostos, Como funciona). Mesmo raio e borda de 1 px dos campos da newsletter.
- **Paginação:** botões "Anterior" e "Próxima" (44 px) e números das páginas em linha; página atual com `aria-current="page"` e preenchimento em `--p-action`; extremos desabilitados (`aria-disabled`/`disabled`). Ocultada com até 9 artigos.
- **Formulário de newsletter:** bloco em `--p-surface` (raio 20 px), uma coluna: título curto (h2/h3), linha de finalidade com link para a Política de Privacidade, campo de e-mail de 48 px com label visível "E-mail", checkbox de consentimento obrigatório (marcado só pelo leitor) com label associado e link para a Política, botão primário e linha de status `role="status"` / `aria-live="polite"`. Erro abaixo do campo, preservando o que foi digitado.
- **Bloco de anúncio:** contêiner com rótulo visível "Publicidade", altura mínima reservada (250 px no desktop, 100 px no celular), `<ins class="adsbygoogle">` e recolhimento para 0 quando não preenchido ou quando não houver consentimento/configuração. Abaixo da paginação na home (fora do estado vazio) e abaixo do conteúdo do artigo.
- **Rodapé:** `footer-columns` em `--p-surface`, com a marca, links "Política de Privacidade" e "Preferências de cookies" (reabre o banner) e copyright "© 2026 novermelho". Sem redes sociais, sem "Your name here".
- **Banner de cookies:** barra fixa inferior em `--p-surface` com linha de 1 px, texto curto, link para a Política de Privacidade e botões **"Aceitar"** e **"Recusar"** com o mesmo peso visual (mesmo tamanho, mesma altura; um preenchido e o outro contornado não conta como igual destaque — usar dois botões do mesmo estilo, ex.: contornados, com o mesmo tratamento de foco). Sem pré-seleção, sem fechar pelo fundo.

## 7. Estrutura de páginas e seções

### 7.1 Home (`/` e `/pagina/N/`)

1. **Header** (fixo).
2. **Cabeçalho editorial:** h1 "Finanças pessoais em português claro", linha de apoio curta ("Impostos, tarifas e curiosidades do seu dinheiro explicados sem economês, para quem vive de salário.") e um fato curto em label ("3 editorias: Curiosidades, Impostos e Como funciona."). Sem imagem, sem botão no herói: a ação principal é começar a ler.
3. **Seletor de categoria** acima da grade.
4. **Grade de thumbs:** 3 colunas no desktop (9 = 3×3), 2 no tablet, 1 no celular; 9 por página, do mais recente para o mais antigo.
   - Estado vazio (sem artigos): bloco em `--p-surface` com "Nenhum artigo publicado ainda."; sem paginação e sem anúncio.
   - Estado vazio de categoria: "Nenhum artigo nesta categoria."; seletor permanece visível; sem paginação e sem anúncio.
5. **Paginação** (somente com mais de 9 artigos publicados; com filtro, sobre a lista filtrada).
6. **Anúncio** abaixo da paginação (somente com conteúdo, consentimento e configuração válida).
7. **Newsletter** (bloco de fechamento, quando configurada).
8. **Rodapé** + banner de cookies quando ainda não houver escolha.

### 7.2 Página do artigo (`/blog/{slug}/`)

1. **Header**.
2. **Cabeçalho do artigo:** rótulo de categoria (ou "Sem categoria"), h1 com o título, data de publicação em pt-BR (e de atualização, se houver), link "Voltar para a home".
3. **Capa** (quando existir), com `alt` vindo de `heroImageAlt`, largura da coluna e raio 20 px.
4. **Conteúdo** em coluna única (até ~68 caracteres por linha), com h2/h3, listas, citações e links em `--p-ink`; tabelas com rolagem horizontal contida.
5. **Newsletter** (quando configurada).
6. **Anúncio** abaixo do conteúdo.
7. **Rodapé**.

Rascunho ou slug inexistente cai no 404, sem anúncio.

### 7.3 Seja membro (`/seja-membro/`)

- h1 "Seja membro e me pague um café"; texto curto explicando que o apoio é voluntário, que não há benefícios de membro e que o valor apoia o site; aviso de que o pagamento é processado pela plataforma externa, fora do blog.
- Botão primário (`<a>` com `target="_blank"` e `rel="noopener noreferrer"`) quando `PUBLIC_SUPPORT_URL` for uma URL HTTPS válida; sem URL, aviso "O apoio estará disponível em breve." e nenhum botão.
- Sem formulário, login, cadastro, anúncio e sem pedido de clique em anúncio.

### 7.4 Política de Privacidade (`/politica-de-privacidade/`)

- Coluna de leitura com seções numeradas (LGPD: controlador e contato, dados coletados, finalidades e bases legais, compartilhamento, transferência internacional, retenção, direitos do titular, revogação e "Preferências de cookies", data de atualização; avisos obrigatórios do AdSense com links externos em nova aba).
- Campos jurídicos (controlador, contato, encarregado, retenção, data) vêm de configuração — nenhum dado inventado.

### 7.5 404 (`404.astro`)

- Mensagem "Página não encontrada" (ou "Artigo não encontrado" quando vier de um slug) + link "Ir para a home". Sem anúncio, com header e rodapé.

### 7.6 Estados e microcopy fixos

| Situação | Texto exato |
|----------|-------------|
| Home vazia | "Nenhum artigo publicado ainda." |
| Categoria vazia | "Nenhum artigo nesta categoria." |
| Newsletter: sucesso | "Inscrição recebida! Verifique seu e-mail para confirmar." |
| Newsletter: e-mail inválido | "Informe um e-mail válido." |
| Newsletter: sem consentimento | "É necessário aceitar a Política de Privacidade para receber a newsletter." |
| Newsletter: duplicado | "Este e-mail já está cadastrado na newsletter." |
| Newsletter: indisponível | "Não foi possível concluir agora. Tente novamente." |
| Newsletter: enviando | "Enviando..." |
| Apoio sem URL | "O apoio estará disponível em breve." |
| Rótulo de anúncio | "Publicidade" |
| Link do rodapé | "Preferências de cookies" |
| Link do cabeçalho | "Seja membro e me pague um café" |

## 8. Voz e cópia

- **Voz:** direta e respeitosa, como quem explica uma conta para um amigo. Pessoa: "você"; o blog fala de si como "o novermelho". Frases curtas (8–16 palavras), sem jargão sem explicação, sem exclamações em excesso.
- **Títulos com substantivo:** cada heading nomeia uma coisa (Categoria, Artigos, Política de Privacidade); nada de perguntas em heading de seção.
- **Botões:** verbo + objeto ("Assinar a newsletter", "Seja membro e me pague um café", "Apoiar o site"); nunca "Saiba mais", "Leia mais", "Clique aqui".
- **Sem invenção:** nenhum depoimento, número, estatística, review ou promessa que não venha do brief/requisitos. O único número do herói é o fato real das 3 editorias.
- **Sem caixa-alta decorativa**, sem emoji em título, sem lorem ipsum em página pública.

## 9. Responsividade e acessibilidade

- Testar em **375 px, 768 px e 1280 px**, sem rolagem horizontal.
- Alvos de toque de 44×44 px no mínimo; formulário em uma coluna; menu mobile em folha de tela cheia.
- Foco visível em todos os controles (anel 2 px em `--p-action`), ordem de tabulação igual à ordem de leitura, nenhum `tabindex` positivo.
- Um único h1 por página; hierarquia h1 → h2 → h3; `aria-current="page"` na paginação e no link ativo do menu; `aria-expanded` no botão do menu; mensagens de status com `aria-live`.
- Imagens com `alt` significativo (capa) ou decorativa (`alt=""`), nunca ausente por engano.
- Contraste AA em todo texto; estados de erro/sucesso nunca dependem só da cor.
- `prefers-reduced-motion` desliga hover/zoom/entrada do texto.

## 10. O que evitar

- Paleta fora do sistema (violeta, azul genérico, gradientes, glassmorphism), mais de um acento, sombras pesadas.
- Estética "template de IA": herói com gradiente, três cards de features, números inventados, depoimentos falsos, ícones genéricos.
- Fotos de banco de imagens fingindo ser conteúdo do blog, capas com texto embutido, legendas embaixo de imagens, "placeholder" visível.
- Animações chamativas, parallax, scroll-jacking, fade de seção, carrossel, modal ou pop-up de newsletter; banner de cookies que cobre controle ou tem opção pré-marcada.
- Anúncio em 404, estado vazio ou página de apoio; anúncio acima da dobra; anúncio flutuante; pedido de clique em anúncio.
- Copiar conteúdo, código ou identidade visual de terceiros.
- Dependências fora da stack sem aprovação (a única adição prevista é o Playwright, gratuito, e o adaptador de hospedagem, ambos dependentes de aprovação de Natan).

## 11. Pendências de aprovação

1. **Aprovar este brief** (paleta `oxblood-grey`, Rethink Sans auto-hospedada, direção editorial, estrutura de páginas e microcopy).
2. Depois do aceite, a próxima etapa é a **implementação com PonyTail** seguindo este brief, e depois a **auditoria com Impeccable** em `docs/audit-report.md`.
3. Pendências 🔴 que continuam fora do design e dependem de Natan (T004): adaptador/hospedagem do endpoint da newsletter, provedor da newsletter com double opt-in, URL de apoio, domínio real, IDs de GA4/AdSense e textos jurídicos/controlador/encarregado.
