# Requirements: MVP do Blog de Finanças (novermelho)

> Feature `001-mvp-blog-financas` · Selo por confiança da fonte: 🟢 CONFIRMADO (código/artefato existente) · 🟡 PLANEJADO/INFERIDO · 🔴 LACUNA
> Fontes principais: `_reversa_sdd/prd.md`, `_reversa_sdd/personas.md`, `_reversa_sdd/ideation.md`, `_reversa_sdd/sdd/*.md` e o scaffold atual do projeto.

**Data:** 2026-12-18
**Idioma:** Português
**Feature-dir:** `_reversa_forward/001-mvp-blog-financas`

---

## 1. Contexto e Objetivo

🟡 O blog de finanças **novermelho** existe para ajudar pessoas comuns e humildes — com escolaridade média, em grande parte sem nível superior — a entender dúvidas banais de finanças: contas, tributação, impostos e curiosidades do mundo financeiro, em linguagem simples (`_reversa_sdd/prd.md#1`, `_reversa_sdd/personas.md#Persona 1: Trabalhador comum`).

🟡 A feature é o **MVP do blog**: site multi-página com artigos em página própria, home com thumbs paginados (9 por página), categorias com seletor de filtro, newsletter, área de membros para apoio voluntário ("Seja membro e me pague um café") e as integrações Google Analytics (tempo de leitura) e Google AdSense (anúncios na home e no artigo). É o escopo completo descrito em `_reversa_sdd/prd.md#4. Escopo (in)` e detalhado nas 7 specs em `_reversa_sdd/sdd/`.

🟢 O projeto já contém um scaffold Astro com blog: `astro` 7.5.2, `@astrojs/react` 7.1.10, `tailwindcss` 4.3.5, `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap`, `src/pages/blog/`, `src/content/blog/` (4 posts de exemplo) e `src/layouts/BlogPost.astro` (`package.json`, `src/`). Esse scaffold foi confirmado como base técnica definitiva do blog (decisão D-03, 2026-12-18), aproveitando o layout e a estrutura existentes; os 4 posts de exemplo serão removidos antes de publicar (decisão D-03b).

🟡 A entrega será uma **feature única** (decisão D-01), com as 7 capacidades organizadas em fases internas no plano.

---

## 2. Escopo (in)

🟡 Capacidades incluídas no MVP, cada uma ancorada em sua spec SDD:

| # | Capacidade | Resumo | Spec |
|---|---|---|---|
| 1 | **Artigos** | Página própria por artigo publicado, na mesma aba, com título, data, categoria, conteúdo, imagem de capa opcional, link de volta à home, 404 para inexistente/rascunho e SEO básico (`title`, meta descrição, h1 único). | `_reversa_sdd/sdd/artigos.md` |
| 2 | **Listagem e paginação** | Home com artigos como thumbs (imagem de capa, título, resumo), 9 por página, do mais recente para o mais antigo, controles de paginação somente com mais de 9 artigos, estado vazio e 404 para página inexistente. | `_reversa_sdd/sdd/listagem-e-paginacao.md` |
| 3 | **Categorias** | Categorias iniciais Curiosidades, Impostos e Como funciona; exatamente 1 por artigo; seletor na listagem com a opção "Todas"; filtro aplicado sobre a paginação de 9 por página; estado vazio por categoria; filtro refletido na URL. | `_reversa_sdd/sdd/categorias.md` |
| 4 | **Newsletter** | Formulário com campo de e-mail, checkbox de consentimento obrigatório e link para a Política de Privacidade na home e na página do artigo; validação de formato, envio para plataforma externa configurável com double opt-in, mensagens de sucesso/erro/duplicidade e proteção contra envio duplicado. | `_reversa_sdd/sdd/newsletter.md` |
| 5 | **Área de membros** | Página própria "Seja membro e me pague um café" com explicação de apoio voluntário e sem benefícios; link no cabeçalho; botão para plataforma externa em nova aba com `rel="noopener noreferrer"`; sem login, cadastro ou dados pessoais; aviso quando a URL não estiver configurada. | `_reversa_sdd/sdd/area-de-membros.md` |
| 6 | **Google Analytics** | Google Analytics 4 em todas as páginas públicas; registro de `page_view` do artigo; medição do tempo de leitura em segundos apenas com a aba visível; envio sem dados pessoais; tolerância a bloqueio/falha; ativação por configuração e carregamento somente após o consentimento do leitor (decisão D-02). | `_reversa_sdd/sdd/google-analytics.md` |
| 7 | **Google AdSense** | Script e posições de anúncio na home e na página do artigo; desativado sem identificador configurado; altura reservada e recolhimento de espaços não preenchidos; sem anúncios em 404 ou estados vazios; sem sobreposição de controles em 375px; rótulo "Publicidade"; sem pop-ups ou estímulo a cliques; tolerância a bloqueio/falha; carregamento somente após o consentimento do leitor (decisão D-02). | `_reversa_sdd/sdd/google-adsense.md` |

---

## 3. Fora do Escopo (out)

🟡 Itens explicitamente fora do MVP (`_reversa_sdd/prd.md#5`, `_reversa_sdd/sdd/*` seções Non-Goals):

- Página única (one-page) com todos os artigos ou abertura de artigos em nova aba.
- Página própria por categoria, tags, subcategorias ou múltiplas categorias por artigo.
- Abertura de artigos em modal ou interação social (comentários, curtidas) na página do artigo.
- Login, cadastro, conta ou benefícios para membros; checkout ou processamento de pagamentos dentro do blog.
- Envio de e-mails, gestão da lista de assinantes ou página de arquivo de edições da newsletter pelo blog.
- Coleta de nome ou telefone na newsletter ou na área de membros.
- Painel próprio de analytics, relatórios personalizados ou medição de cliques em anúncios/compartilhamentos.
- Outras redes de anúncio além do Google AdSense, campanhas próprias ou anúncios em páginas 404, estados vazios, pop-ups ou caixas flutuantes.
- Busca textual, edição/publicação de conteúdo pelo visitante ou CRUD de categorias pela interface pública.
- Emissão de recibo, nota fiscal ou gestão de assinaturas recorrentes.

---

## 4. Requisitos Funcionais

🟡 Consolidados a partir das specs SDD; cada requisito aponta os RFs de origem.

| ID | Requisito | Prioridade | Fonte |
|---|---|---|---|
| REQ-01 | 🟡 O sistema deve gerar uma página própria para cada artigo publicado, acessível por URL única, aberta na mesma aba a partir do thumb, exibindo título (h1), data, categoria, conteúdo completo e imagem de capa quando existir, com link de volta para a home, meta descrição e status 404 para artigo inexistente ou em rascunho. | Must | `_reversa_sdd/sdd/artigos.md` RF-01 a RF-08 |
| REQ-02 | 🟡 A home deve exibir os artigos publicados como thumbs (imagem de capa, título, resumo), no máximo 9 por página, ordenados do mais recente para o mais antigo, com controles de paginação somente quando houver mais de 9 artigos, página atual indicada, links na mesma aba, estado vazio sem artigos e HTTP 404 para página inexistente. | Must | `_reversa_sdd/sdd/listagem-e-paginacao.md` RF-01 a RF-08 |
| REQ-03 | 🟡 O sistema deve disponibilizar as categorias Curiosidades, Impostos e Como funciona, exigir exatamente 1 categoria válida por artigo publicado e exibir na listagem um seletor com "Todas" e as 3 categorias; o filtro deve mostrar apenas os thumbs da categoria selecionada, preservar a paginação de 9 por página sobre a lista filtrada, exibir estado vazio próprio e refletir a categoria na URL. | Must | `_reversa_sdd/sdd/categorias.md` RF-01 a RF-09 |
| REQ-04 | 🟡 A home e a página do artigo devem exibir um formulário de newsletter com campo de e-mail, checkbox de consentimento obrigatório e botão; o sistema deve validar o formato (bloqueando vazio e inválido antes do envio), encaminhar o e-mail válido à plataforma externa configurada para confirmação por e-mail (double opt-in), exibir a mensagem de sucesso "Inscrição recebida! Verifique seu e-mail para confirmar." e limpar o campo, tratar duplicidade, erro e timeout com mensagens claras, desabilitar o botão durante o processamento e aplicar `trim` no e-mail. | Must | `_reversa_sdd/sdd/newsletter.md` RF-01 a RF-08; decisão D-02b |
| REQ-05 | 🟡 O sistema deve oferecer uma página própria com o título "Seja membro e me pague um café", explicando que o apoio é voluntário e sem benefícios, e um botão que abre a plataforma externa de apoio em nova aba com `rel="noopener noreferrer"`; deve exibir o link para essa página no cabeçalho de todas as páginas públicas, não solicitar login nem dados pessoais e exibir aviso sem link quebrado quando a URL não estiver configurada. | Must | `_reversa_sdd/sdd/area-de-membros.md` RF-01 a RF-08 |
| REQ-06 | 🟡 O sistema deve carregar o Google Analytics 4 nas páginas públicas com o identificador configurado, registrar `page_view` do artigo e enviar o tempo de leitura em segundos considerando apenas o tempo com a página visível, sem dados pessoais, tolerando bloqueio/indisponibilidade sem afetar a leitura, com ativação/desativação por configuração e carregamento somente após o consentimento do leitor (REQ-11). | Must | `_reversa_sdd/sdd/google-analytics.md` RF-01 a RF-09 |
| REQ-07 | 🟡 O sistema deve carregar o Google AdSense com o identificador configurado e exibir posições de anúncio na home (abaixo da paginação) e na página do artigo (abaixo do conteúdo), com altura reservada, recolhimento de espaços não preenchidos, nenhum anúncio em páginas 404 ou estados vazios, nenhuma sobreposição de controles em 375px, tolerância a bloqueio/falha, desativação quando não configurado e carregamento somente após o consentimento do leitor (REQ-11). | Must | `_reversa_sdd/sdd/google-adsense.md` RF-01 a RF-14 |
| REQ-08 | 🟡 O sistema deve modelar `Artigo` (slug, título, resumo, conteúdo, categoria, data de publicação, imagem de capa opcional com `alt`, rascunho) e `Categoria` (nome, slug); rascunhos não geram página nem entram na contagem da listagem; artigos sem categoria em dados legados recebem o rótulo "Sem categoria". | Must | `_reversa_sdd/sdd/artigos.md#9`, `_reversa_sdd/sdd/categorias.md#9`, `_reversa_sdd/sdd/listagem-e-paginacao.md#9` |
| REQ-09 | 🟡 O sistema deve expor os identificadores de Analytics e AdSense, a URL da plataforma de apoio e os dados da plataforma de newsletter por configuração, sem chaves secretas no código do cliente. | Must | `_reversa_sdd/sdd/google-analytics.md` RF-07, `_reversa_sdd/sdd/google-adsense.md` RF-04, `_reversa_sdd/sdd/area-de-membros.md` RF-08 |
| REQ-10 | 🟡 O sistema deve manter a leitura e a navegação funcionais quando scripts externos (Analytics, AdSense) ou imagens falharem, estiverem bloqueados ou derem timeout, sem exibir erros visíveis ao leitor. | Must | `_reversa_sdd/sdd/*` seções 11 (EC de falha externa) |
| REQ-11 | 🟡 O sistema deve exibir um aviso de consentimento de cookies com opções "Aceitar" e "Recusar" de igual destaque, sem opção pré-marcada, e uma página de Política de Privacidade acessível de todas as páginas; o Google Analytics e o Google AdSense só devem carregar após o consentimento do leitor, permanecem desativados por configuração até o texto da política e o banner existirem, e a escolha pode ser alterada ou revogada a qualquer momento pelo link "Preferências de cookies". | Must | decisão D-02; Lei 13.709/2018, art. 8º, §§ 4º e 5º; `_reversa_sdd/sdd/google-analytics.md` RF-08, `_reversa_sdd/sdd/google-adsense.md` RF-09, `_reversa_sdd/sdd/newsletter.md` OQ-02 |
| REQ-12 | 🟡 O sistema deve publicar uma Política de Privacidade em português com identificação e contato do controlador (e do encarregado, quando aplicável), finalidades e bases legais (consentimento, art. 7º, I), dados coletados (e-mail, cookies e dados de navegação), compartilhamento com Google e plataforma de newsletter, transferência internacional, prazo de retenção, direitos do titular (art. 18), canal para exercê-los, revogação do consentimento e data da última atualização. | Must | Lei 13.709/2018, arts. 6º, 7º, 8º, 9º, 18, 33, 37 e 41; decisão D-02 |
| REQ-13 | 🟡 O sistema deve incluir na Política de Privacidade os avisos exigidos pelo Google AdSense: terceiros, incluindo o Google, usam cookies para veicular anúncios com base em visitas anteriores do usuário ao site ou a outros sites; o Google e parceiros podem veicular anúncios com base nessas visitas; o usuário pode desativar a publicidade personalizada em google.com/settings/ads e aboutads.info; e link para a página "Como o Google usa informações de sites ou apps que usam nossos serviços". | Must | Política do AdSense — Conteúdo obrigatório; Google AdSense — LGPD |
| REQ-14 | 🟡 O sistema não deve exibir anúncios em páginas 404, em estados vazios sem conteúdo (nenhum artigo publicado ou filtro de categoria sem artigos) nem em páginas sem conteúdo editorial; todo bloco de anúncio deve exibir o rótulo visível "Publicidade" e separação visual do conteúdo e da navegação; o autor não deve clicar nos próprios anúncios nem pedir cliques em anúncios. | Must | Políticas do Programa AdSense (cliques inválidos, incentivo a cliques, posicionamento e comportamento do site) |
| REQ-15 | 🟡 O sistema deve observar as medidas de segurança da LGPD: HTTPS em todas as páginas, segredos apenas em variáveis de ambiente, nenhum dado pessoal em logs, acesso às contas do Google e da newsletter restrito ao autor; incidentes de segurança com risco ou dano relevante aos titulares devem ser comunicados à ANPD e aos titulares. | Must | Lei 13.709/2018, arts. 46 a 48 |

---

## 5. Requisitos Não-Funcionais

| ID | Requisito | Valor alvo | Fonte |
|---|---|---|---|
| RNF-01 | 🟡 Acessibilidade | 🟡 WCAG 2.1 AA: HTML semântico, h1 único, foco visível, navegação por teclado, `aria-current` na paginação, mensagens de formulário com `aria-live`. | `_reversa_sdd/sdd/*` seção 7 |
| RNF-02 | 🟡 Desempenho | 🟡 LCP ≤ 2,5 s em 4G simulado; scripts de terceiros carregados de forma assíncrona. | `_reversa_sdd/sdd/*` seção 7 |
| RNF-03 | 🟡 Responsividade | 🟡 Layout funcional em 375px, 768px e 1280px, sem rolagem horizontal. | `_reversa_sdd/sdd/*` seção 7 |
| RNF-04 | 🟡 Segurança | 🟡 0 chaves secretas no código do cliente; credenciais apenas em variáveis de ambiente do servidor; links externos com HTTPS e `rel="noopener noreferrer"`; validação de formulário no cliente e no servidor. | `_reversa_sdd/sdd/*` seções 7 e 12 |
| RNF-05 | 🟡 Privacidade e LGPD | 🟡 0 dados pessoais identificáveis em eventos de Analytics; somente e-mail e consentimento coletados na newsletter, armazenados apenas na plataforma externa; nenhum dado de pagamento no blog; Analytics e AdSense bloqueados até o consentimento de cookies; finalidade específica, minimização e consentimento revogável (arts. 6º e 8º); Política de Privacidade publicada e datada. | Lei 13.709/2018, arts. 6º, 8º e 9º; `_reversa_sdd/sdd/*` seções 7 e 12 |
| RNF-06 | 🟡 SEO básico | 🟡 100% dos artigos com `title`, meta descrição e h1 único; links de thumbs como `<a href>` rastreáveis. | `_reversa_sdd/sdd/artigos.md` RF-07 e RF-08, `_reversa_sdd/sdd/listagem-e-paginacao.md` RNF-04 |
| RNF-07 | 🟡 Confiabilidade | 🟡 Falhas de dependências externas não exibem erros ao leitor e não bloqueiam o conteúdo. | `_reversa_sdd/sdd/*` seção 11 |
| RNF-08 | 🟡 Idioma | 🟡 Interface e conteúdo em português do Brasil. | `_reversa_sdd/prd.md#1` |
| RNF-09 | 🟡 Conformidade com o AdSense | 🟡 0 páginas sem conteúdo editorial (404 ou estados vazios) com anúncio; 100% dos blocos de anúncio rotulados "Publicidade"; 0 pedidos de clique em anúncios. | Políticas do Programa AdSense; REQ-13 e REQ-14 |

---

## 6. Regras de Negócio

- 🟡 **Publicação:** artigo em rascunho não gera página pública e não entra na contagem nem na paginação (`_reversa_sdd/sdd/artigos.md` EC-02 e EC-07).
- 🟡 **Paginação:** 9 itens por página sobre o conjunto de artigos publicados; com filtro ativo, 9 itens por página sobre o subconjunto filtrado; página inexistente retorna 404 (`_reversa_sdd/sdd/listagem-e-paginacao.md` RF-02, RF-03, RF-07; `_reversa_sdd/sdd/categorias.md` RF-04).
- 🟡 **Categorização:** cada artigo publicado tem exatamente 1 categoria válida entre Curiosidades, Impostos e Como funciona; novas categorias são adicionadas pelo autor no fluxo de conteúdo; dado legado sem categoria exibe "Sem categoria" (`_reversa_sdd/sdd/categorias.md` RF-01, RF-02, RF-08, EC-05).
- 🟡 **Abertura de artigo:** sempre em página própria, na mesma aba (`_reversa_sdd/prd.md#4`, `_reversa_sdd/sdd/artigos.md` RF-02).
- 🟡 **Newsletter:** apenas o e-mail e o consentimento (checkbox) são coletados; a plataforma externa é a única fonte dos dados da lista; a inscrição só é válida após a confirmação por e-mail (double opt-in) e o sucesso só é exibido após a resposta da plataforma (`_reversa_sdd/sdd/newsletter.md` RF-03, RF-04; decisão D-02b).
- 🟡 **Consentimento (LGPD, art. 8º):** livre, informado, específico e revogável; botões "Aceitar" e "Recusar" com o mesmo destaque, sem caixa pré-marcada; a escolha pode ser alterada em "Preferências de cookies" (`_reversa_sdd/sdd/google-analytics.md` RF-08, `_reversa_sdd/sdd/google-adsense.md` RF-09; decisão D-02).
- 🟡 **Bases legais e finalidade:** consentimento (art. 7º, I) para newsletter, Google Analytics e Google AdSense; coleta limitada ao mínimo necessário (art. 6º, III); sem dados sensíveis (art. 5º, II) e sem uso para finalidade diferente da informada (art. 6º, I).
- 🟡 **Direitos do titular:** a Política de Privacidade informa como exercer os direitos do art. 18 (confirmação, acesso, correção, anonimização, portabilidade, eliminação, informação de compartilhamento e revogação).
- 🟡 **Publicidade (AdSense):** sem auto-clique, sem pedir cliques em anúncios, sem anúncios em páginas 404, estados vazios ou páginas sem conteúdo editorial; blocos com rótulo "Publicidade" e separação visual do conteúdo e da navegação (Políticas do Programa AdSense).
- 🟡 **Apoio ao site:** voluntário, sem benefícios de membro, sem login e sem cadastro; o pagamento ocorre integralmente na plataforma externa (`_reversa_sdd/sdd/area-de-membros.md` RF-02, RF-03, RF-05).
- 🟡 **Medição:** o tempo de leitura considera apenas o intervalo com a página do artigo visível, em segundos, vinculado ao título e à URL do artigo (`_reversa_sdd/sdd/google-analytics.md` RF-03, RF-04).

---

## 7. Critérios de Aceite (alto nível)

- 🟡 **Dado** que o leitor está na home, **Quando** clica em um thumb, **Então** a página do artigo abre na mesma aba com título, data, categoria, conteúdo e link de volta, sem nova aba.
- 🟡 **Dado** que existem 10 artigos publicados, **Quando** a home carrega, **Então** a página 1 mostra os 9 mais recentes e os controles permitem abrir a página 2 com o artigo restante.
- 🟡 **Dado** que o leitor está na home, **Quando** seleciona "Impostos" no seletor, **Então** vê apenas os thumbs de Impostos, paginados de 9 em 9, e "Todas" restaura a lista completa.
- 🟡 **Dado** que o leitor lê um artigo por 30 s com a aba visível, **Quando** consulta o Google Analytics, **Então** o tempo de leitura registrado fica entre 28 s e 32 s e o tempo com a aba oculta não é somado.
- 🟡 **Dado** que o leitor digita um e-mail válido e marca o checkbox de consentimento na newsletter na home ou no artigo, **Quando** envia, **Então** o e-mail é encaminhado à plataforma externa, a mensagem "Inscrição recebida! Verifique seu e-mail para confirmar." é exibida com o campo limpo e a inscrição só é validada após a confirmação por e-mail (double opt-in).
- 🟡 **Dado** que o leitor digita um e-mail inválido na newsletter, **Quando** envia, **Então** vê "Informe um e-mail válido." e nenhuma requisição é enviada.
- 🟡 **Dado** que o leitor abre a área de membros com a URL configurada, **Quando** clica no botão de apoio, **Então** a plataforma externa abre em nova aba com `rel="noopener noreferrer"` e o blog permanece aberto.
- 🟡 **Dado** que o blog está publicado com AdSense configurado, **Quando** o leitor abre a home e um artigo, **Então** os espaços de anúncio aparecem nas posições definidas sem sobrepor controles em 375px, e nenhum anúncio aparece em uma página 404.
- 🟡 **Dado** que o leitor ainda não aceitou o aviso de cookies, **Quando** abre a home ou um artigo, **Então** nenhum script do Google Analytics nem do AdSense é carregado e a Política de Privacidade fica acessível; os botões "Aceitar" e "Recusar" têm igual destaque; após o aceite, os scripts configurados são carregados, e após "Recusar" nada é carregado e a escolha pode ser alterada em "Preferências de cookies".
- 🟡 **Dado** que a Política de Privacidade está publicada, **Quando** o leitor a consulta, **Então** encontra identificação e contato do controlador, finalidades, bases legais, dados coletados, compartilhamento com Google e newsletter, transferência internacional, direitos do titular, revogação do consentimento, data de atualização e os avisos de cookies exigidos pelo AdSense.
- 🟡 **Dado** que a home está no estado vazio (nenhum artigo publicado ou categoria sem artigos) ou que a página é 404, **Quando** o leitor acessa, **Então** nenhum bloco de anúncio nem script do AdSense é exibido; nas páginas com conteúdo, todo bloco de anúncio tem o rótulo "Publicidade" e separação visual.
- 🟡 **Dado** que o Google Analytics ou o AdSense está bloqueado no navegador, **Quando** o leitor abre um artigo, **Então** o conteúdo carrega completo e nenhum erro visível é exibido.

---

## 8. Premissas

- 🟢 O scaffold Astro já presente no repositório é a base técnica definitiva do MVP (decisão D-03): `astro` 7.5.2, React 19, Tailwind 4, `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap` e sharp, aproveitando o layout e a estrutura de blog existentes.
- 🟢 Os 4 posts de exemplo de `src/content/blog/` serão removidos antes de publicar; o acervo conterá somente artigos reais do autor (decisão D-03b).
- 🟢 A entrega do MVP é uma feature única, com as 7 capacidades organizadas em fases internas no plano (decisão D-01).
- 🟡 Sem backend próprio no MVP: o site é estático e as integrações externas (newsletter, apoio, Analytics, AdSense) operam por configuração e serviços de terceiros.
- 🟡 As integrações cujos identificadores/contas ainda não existem (Analytics, AdSense, plataforma de newsletter, plataforma de apoio) entram desativadas por configuração e degradam sem erro, conforme RFs das specs; a ativação ocorre quando as contas existirem.
- 🟡 O conteúdo editorial (artigos reais) é de responsabilidade do autor; os posts de exemplo do scaffold não fazem parte do acervo do blog.
- 🟢 O blog adotará aviso de consentimento de cookies e Política de Privacidade; Analytics e AdSense só carregam após o aceite do leitor e ficam desativados por configuração até o banner e o texto existirem (decisão D-02).
- 🟢 A newsletter terá checkbox de consentimento obrigatório e confirmação por e-mail (double opt-in) conduzida pela plataforma externa (decisão D-02b).
- 🟡 O blog não é direcionado a crianças e adolescentes; se houver acesso relevante de menores, avaliar a tag de tratamento para usuários abaixo da idade de consentimento (TFUA) nas solicitações de anúncios, conforme orientação LGPD do Google (art. 14 da Lei 13.709/2018).
- 🟡 A redação final da Política de Privacidade, a indicação do encarregado (art. 41) e o enquadramento como agente de pequeno porte serão validados pelo autor com apoio jurídico antes de ativar Analytics, AdSense e newsletter; o plano não deve inventar dados de contato ou razão social.

---

## 9. Riscos

| Risco | Impacto | Probabilidade | Mitigação |
|---|---|---|---|
| 🟡 Falta de constância na produção de conteúdo | 🟡 alto | 🟡 média | 🟡 Calendário editorial e fluxo de pauta definidos pelo autor. |
| 🟡 Não aprovação ou suspensão no Google AdSense | 🟡 médio | 🟡 média | 🟡 Publicar conteúdo original e páginas obrigatórias antes de reaplicar; anúncios desativados por configuração até a aprovação. |
| 🟡 Conteúdo sobre tributos e tarifas ficar desatualizado | 🟡 médio | 🟡 alta | 🟡 Datar publicações e revisar artigos periodicamente. |
| 🟡 Bloqueadores de anúncios/scripts afetarem a experiência | 🟡 baixo | 🟡 alta | 🟡 Degradação graciosa exigida em REQ-10 e nas specs. |
| 🟡 Exigência de liberação da política de edição para alterar arquivos pré-existentes do scaffold | 🟡 médio | 🟡 média | 🟡 A base Astro está confirmada (decisão D-03); solicitar a liberação de edição dos arquivos do scaffold em `.reversa/reversa-config.json` antes do coding. |
| 🟡 Não conformidade com a LGPD (política ausente, consentimento inválido, vazamento de dados) | 🟡 alto | 🟡 média | 🟡 Cumprir REQ-11 a REQ-15, revisar textos com apoio jurídico, guardar segredos em variáveis de ambiente e limitar dados ao mínimo. |
| 🟡 Violação das políticas do AdSense (clique próprio ou incentivado, anúncio em página sem conteúdo, rótulo enganoso) | 🟡 alto | 🟡 média | 🟡 Cumprir REQ-13 e REQ-14; não pedir cliques em anúncios; revisar posições antes de ativar o identificador. |

---

## 10. Esclarecimentos

### Sessão 2026-12-18

- **Q:** D-01 — O MVP deve ser entregue em uma única feature ou fatiado em etapas?
  **R:** Uma feature única, com as 7 capacidades organizadas em fases internas no plano.
- **Q:** D-02 — O blog deve ter aviso de consentimento de cookies e Política de Privacidade antes de carregar Analytics e AdSense?
  **R:** Sim. Banner de consentimento que bloqueia Analytics e AdSense até o leitor aceitar, mais página de Política de Privacidade; as integrações ficam desativadas por configuração até o banner e o texto existirem.
- **Q:** D-02b — Como deve funcionar a confirmação da inscrição na newsletter?
  **R:** Double opt-in com checkbox de consentimento obrigatório; a plataforma externa envia e-mail de confirmação antes de validar a inscrição.
- **Q:** D-03 — Confirma o scaffold Astro já instalado como base definitiva do blog?
  **R:** Sim. Astro 7.5.2 + React 19 + Tailwind 4 + `@astrojs/mdx/rss/sitemap` + sharp, aproveitando o layout e a estrutura de blog existentes.
- **Q:** D-03b — O que fazer com os 4 posts de exemplo de `src/content/blog/`?
  **R:** Remover antes de publicar; o acervo conterá somente artigos reais.

---

## 11. Lacunas

- Nenhuma lacuna em aberto ao final da sessão de esclarecimento de 2026-12-18 (3 dúvidas resolvidas: D-01, D-02 e D-03).

---

## 12. Conformidade Legal e Políticas de Terceiros (verificado em 2026-12-18)

| Fonte | Pontos verificados | Onde entra |
|---|---|---|
| Lei 13.709/2018 — LGPD (`https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm`) | Art. 5º (definições), art. 6º (finalidade, adequação, necessidade, transparência, segurança), art. 7º (bases legais), art. 8º (consentimento específico e revogável), art. 9º (informações ao titular), art. 14 (crianças e adolescentes), art. 18 (direitos do titular), art. 33 (transferência internacional), art. 37 (registro das operações), art. 41 (encarregado), arts. 46 a 48 (segurança e comunicação de incidentes). | REQ-11 a REQ-15, RNF-05, RNF-09, seção 6 e premissas. |
| Políticas do Programa AdSense (`https://support.google.com/adsense/answer/48182`, atualizada em 4 de agosto de 2026) | Cliques e impressões inválidos; proibição de auto-clique; incentivo a cliques e rótulos enganosos; posicionamento de anúncios (sem pop-ups, e-mails ou páginas sem conteúdo); comportamento do site (navegação não enganosa); modificações no código sem inflar desempenho. | REQ-13, REQ-14, RNF-09. |
| AdSense — Conteúdo obrigatório (`https://support.google.com/adsense/answer/1348695`) | A Política de Privacidade deve informar o uso de cookies pelo Google e parceiros, a personalização por visitas anteriores e como desativar anúncios personalizados (google.com/settings/ads e aboutads.info). | REQ-12, REQ-13. |
| Google AdSense — LGPD (`https://support.google.com/adsense/answer/9928203`) | Link recomendado para "Como o Google usa informações de sites ou apps que usam nossos serviços"; anúncios não personalizados; tag TFUA para menores; controles de retenção de dados do Analytics. | REQ-13 e pendências do plano (retenção GA4: 2 ou 14 meses; TFUA; anúncios não personalizados). |

**Pendências jurídicas e operacionais (não bloqueiam o código, exigem decisão do autor antes de ativar as integrações):**
- Definir identidade e contato do controlador e do encarregado (art. 41) ou formalizar o enquadramento como agente de pequeno porte nas regras da ANPD, e manter o registro das operações de tratamento (art. 37).
- Redigir o texto final da Política de Privacidade e da página "Preferências de cookies" com apoio jurídico; este documento registra os requisitos, não substitui parecer jurídico.
- Verificar contratos ou termos de tratamento de dados com a plataforma de newsletter e com o Google, incluindo transferência internacional (art. 33).
- Definir o período de retenção de dados no GA4 (2 ou 14 meses) e se os anúncios serão personalizados ou não personalizados para leitores no Brasil.
- Confirmar que o blog não é direcionado a menores e avaliar a tag TFUA; confirmar que o conteúdo financeiro educativo não é enquadrado como aconselhamento de investimento restrito pelas políticas do Google.
- Confirmar a aprovação do site no AdSense e a inexistência de cliques próprios ou incentivados antes de ativar o identificador.

---

## 13. Rastreabilidade

| Origem | Conteúdo usado |
|---|---|
| `_reversa_sdd/ideation.md` | Problema, valor entregue, público-alvo, métricas e premissas. |
| `_reversa_sdd/personas.md` | Persona Trabalhador comum, contexto, dor, objetivo e jornada. |
| `_reversa_sdd/prd.md` | Escopo (in/out), métricas, restrições, dependências, riscos, critérios de aceite e pendências. |
| `_reversa_sdd/sdd/artigos.md` | RF-01 a RF-08, RNF, edge cases EC-01 a EC-07. |
| `_reversa_sdd/sdd/listagem-e-paginacao.md` | RF-01 a RF-08, edge cases EC-01 a EC-08. |
| `_reversa_sdd/sdd/categorias.md` | RF-01 a RF-09, edge cases EC-01 a EC-08. |
| `_reversa_sdd/sdd/newsletter.md` | RF-01 a RF-10, edge cases EC-01 a EC-10. |
| `_reversa_sdd/sdd/area-de-membros.md` | RF-01 a RF-09, edge cases EC-01 a EC-07. |
| `_reversa_sdd/sdd/google-analytics.md` | RF-01 a RF-09, edge cases EC-01 a EC-08. |
| `_reversa_sdd/sdd/google-adsense.md` | RF-01 a RF-14, edge cases EC-01 a EC-08. |
| Esclarecimentos (sessão 2026-12-18) | Decisões D-01, D-02, D-02b, D-03 e D-03b. |
| Conformidade LGPD e AdSense (verificação 2026-12-18) | REQ-11 a REQ-15, RNF-05 e RNF-09 derivados das fontes oficiais listadas na seção 12. |
| `package.json`, `src/` | 🟢 Stack instalada e scaffold Astro com posts de exemplo. |

---

Gerado por reversa-requirements em 2026-12-18T14:09:13Z
Esclarecido por reversa-clarify em 2026-12-18T17:13:38Z
Conformidade LGPD e políticas do AdSense verificadas em 2026-12-18
