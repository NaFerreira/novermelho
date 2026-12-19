# Onboarding: testar o MVP do blog de finanças pela primeira vez

> Feature: `001-mvp-blog-financas` · Data: `2026-12-18` · Idioma: pt-BR
> Público: Natan (ou qualquer pessoa que for validar o MVP localmente)

🟡 Este guia assume o MVP já implementado conforme o `roadmap.md`. Hoje os artefatos do plano existem, mas o código ainda não foi escrito — o passo a passo serve para quando o `/reversa-coding` terminar cada bloco.

## 1. Pré-requisitos

- Node.js `>=22.23.4` (o ambiente de desenvolvimento foi conferido com v26.13.0).
- Dependências do scaffold instaladas (`node_modules/` presente). Se faltar, rode `npm install` na raiz do projeto.
- **Nada de chaves reais para o primeiro teste.** Comece com as variáveis de integração vazias: GA4, AdSense, newsletter e apoio ficam desligados por configuração e nenhum dado sai para a internet.
- Antes de qualquer alteração em arquivos pré-existentes do scaffold, confirme que `.reversa/reversa-config.json` existe e libera os caminhos (ato exclusivo seu, Natan).

## 2. Preparar o ambiente local

1. Se ainda não existir, copie `.env.example` para `.env` na raiz (o `.env` já está no `.gitignore`):
   ```powershell
   Copy-Item .env.example .env
   ```
2. Para o primeiro teste, deixe todas as variáveis vazias (ou com os defaults desligados): `PUBLIC_GA_ID=`, `PUBLIC_ADSENSE_CLIENT=`, `PUBLIC_ADSENSE_SLOT_HOME=`, `PUBLIC_ADSENSE_SLOT_ARTICLE=`, `PUBLIC_SUPPORT_URL=`, `PUBLIC_NEWSLETTER_ENABLED=false` e sem credenciais de servidor da newsletter.
3. Confirme que `src/content/blog/` não tem mais os 5 arquivos de exemplo (`first-post.md`, `second-post.md`, `third-post.md`, `markdown-style-guide.md`, `using-mdx.mdx`). Sem artigos publicados (`draft: false`), a home deve abrir no estado vazio.

> ⚠️ Variáveis sem prefixo `PUBLIC_` (segredos da newsletter) nunca aparecem no HTML nem no JavaScript do navegador. Só as leia no servidor.

## 3. Subir o servidor de desenvolvimento

```powershell
npm run dev
```

- Abra `http://localhost:4321`.
- Se a porta estiver ocupada: `npm run dev -- --port 4322` (a URL aparece no terminal).
- O `AGENTS.md` da pasta do projeto pede servidor em segundo plano quando disponível (`astro dev --background`; controle com `astro dev status`, `astro dev logs` e `astro dev stop`). Use o modo que preferir; o resultado é o mesmo.
- Alterou o `.env`? Pare e suba o `npm run dev` de novo — o Vite só relê variáveis ao reiniciar.

## 4. Roteiro de teste manual (sem integrações ativas)

### 4.1 Páginas e navegação
1. **Home `/`**: deve listar os artigos publicados em cards com imagem (ou espaço reservado), categoria, título e resumo; seletor de categoria com "Todas" + as 3 iniciais (Curiosidades, Impostos, Como funciona); paginação só aparece com mais de 9 artigos.
2. **Artigo `/blog/<slug>/`**: abre na mesma aba; título, data em pt-BR, categoria, conteúdo, link de volta para a home, formulário de newsletter (se habilitado) e espaço de anúncio abaixo do conteúdo (sem anúncio de verdade).
3. **Páginas novas**: `/seja-membro/` (título "Seja membro e me pague um café", sem anúncios, aviso "O apoio estará disponível em breve." enquanto a URL estiver vazia), `/politica-de-privacidade/` (com data de atualização e links externos abrindo em nova aba com `rel="noopener noreferrer"`).
4. **Rotas que não existem**:
   - `/blog/artigo-inexistente/` → página 404 com link para a home e **sem anúncio**.
   - `/pagina/999/` → 404.
   - `/pagina/1/` → 404 (a página 1 é a home `/`).
   - `/blog/` → 404 (a antiga listagem `/blog` foi unificada na home).
5. **Cabeçalho e rodapé em todas as páginas públicas**: link "Seja membro e me pague um café" no cabeçalho; "Política de Privacidade" e "Preferências de cookies" no rodapé; `lang="pt-BR"` na aba (Inspecionar elemento → `<html lang="pt-BR">`).
6. **Teclado**: pressione Tab desde o topo — foco visível em todos os links/botões; Enter abre; o menu mobile abre/fecha com teclado (Enter/Espaço/Esc).

### 4.2 Filtro e paginação (com pelo menos 10 artigos publicados)
- Crie artigos de teste em `src/content/blog/` com `draft: false`, `category` válida e datas diferentes (não use dados reais de terceiros; pode usar títulos fictícios seus, não Lorem Ipsum de exemplo).
- Escolha uma categoria no seletor: a URL deve mudar para `/?categoria=<slug>` (e `&pagina=N` ao avançar), os cards são filtrados e repaginados de 9 em 9.
- Recarregue a página e use Voltar/Avançar do navegador: o filtro deve ser restaurado.
- Categoria sem artigos: aparece "Nenhum artigo nesta categoria." e nenhum controle de paginação.
- Trocar de categoria volta para a página 1.
- Sem JavaScript (desative no DevTools): a home continua mostrando "Todas" e a página 1 com links reais; o filtro não funciona (é aprimoramento progressivo).

### 4.3 Banner de cookies (LGPD)
1. Abra a home em uma janela anônima. O banner aparece com "Aceitar" e "Recusar" de **igual destaque**, sem opção pré-marcada, e link para a Política de Privacidade.
2. Abra o DevTools → aba **Network** e filtre por `google`. **Antes de clicar em "Aceitar", nenhuma requisição a domínios do Google pode aparecer** (com IDs vazios, continue sem requisições mesmo após aceitar).
3. Clique em "Recusar": o banner some, a escolha fica salva em `localStorage` (chave `novermelho:cookie-consent`) e nenhum script do Google é inserido.
4. No rodapé, clique em "Preferências de cookies": o banner reabre mostrando a escolha atual; altere para "Aceitar" e confirme que a página recarrega mantendo a nova escolha.
5. Para simular um visitante novo, remova a chave `novermelho:cookie-consent` em DevTools → Application → Local Storage e recarregue.

### 4.4 Newsletter (modo desligado e modo indisponível)
- Com `PUBLIC_NEWSLETTER_ENABLED=false`: o formulário **não aparece** na home nem no artigo.
- Para ver o formulário sem chamar plataforma real, mude para `PUBLIC_NEWSLETTER_ENABLED=true` e reinicie o dev server, mantendo as credenciais de servidor vazias:
  - Enviar com e-mail vazio ou inválido → "Informe um e-mail válido." (nenhuma requisição).
  - Enviar e-mail válido com o checkbox desmarcado → "É necessário aceitar a Política de Privacidade para receber a newsletter." e o checkbox continua desmarcado.
  - Marcar o checkbox e enviar com as credenciais vazias → "Não foi possível concluir agora. Tente novamente." (o endpoint não tem plataforma configurada; o e-mail digitado permanece).
- Os estados de sucesso ("Inscrição recebida! Verifique seu e-mail para confirmar."), duplicado ("Este e-mail já está cadastrado na newsletter.") e e-mail com espaços nas pontas só devem ser testados com **mocks** (veja a seção 5), nunca contra uma plataforma real.
- A inscrição só é concluída depois do double opt-in: a plataforma envia o e-mail de confirmação e o leitor clica no link. Isso precisa ser validado na conta de teste do provedor escolhido (fora dos testes automatizados).

### 4.5 Área de apoio
- Com `PUBLIC_SUPPORT_URL` vazia: `/seja-membro/` mostra o aviso e **nenhum botão/link** de pagamento.
- Em ambiente de teste, definindo uma URL HTTPS fictícia (ex.: `https://exemplo.invalid/apoio`), o botão vira `<a href="..." target="_blank" rel="noopener noreferrer">`. Não use URL de pagamento real nos testes.

### 4.6 Estados com conteúdo de teste (se quiser ver anúncios/GA localmente)
- Use identificadores fictícios (ex.: `PUBLIC_GA_ID=G-TESTE000`, `PUBLIC_ADSENSE_CLIENT=ca-pub-0000000000000000`, slots `0000000001`/`0000000002`) **apenas com o DevTools aberto e ciente de que o navegador tentará baixar os scripts do Google**; com IDs inválidos, os anúncios ficam vazios e devem recolher.
- Não clique em anúncios nem compartilhe esses valores. A validação fina de carregamento/recolhimento usa interceptação de rede nos testes Playwright (seção 5).

## 5. Testes automatizados (Playwright)

- O Playwright **ainda não está instalado**; a instalação depende da sua aprovação (é gratuito). Depois de aprovado e com o script configurado no `package.json`:
  ```powershell
  npm run test:e2e
  ```
  (ou `npx playwright test`, conforme o script criado no coding).
- Os testes ficam em `tests/` e usam mocks/interceptação de rede — **não enviam** e-mails para plataformas reais nem carregam GA/AdSense de verdade. Cobrem larguras 375, 768 e 1280 px, console sem erros, links internos/externos, teclado, paginação, filtro, consentimento e o formulário.
- Uma falha de teste é bug de código: corrija o código; só mude o teste se ele estiver errado, explicando o motivo.

## 6. Build de produção local

```powershell
npm run build
npm run preview
```

- `npm run build` precisa terminar sem erros — é a validação mínima de cada bloco.
- `npm run preview` serve o `dist/` em `http://localhost:4321`.
- **Atenção (D-11):** `POST /api/newsletter` é uma rota sob demanda (`prerender = false`) e o projeto ainda não tem adaptador. Sem adaptador aprovado, o build/preview de produção não atende esse endpoint; no ambiente de desenvolvimento o Astro pode executá-lo localmente. Se o endpoint existir, use apenas com credenciais de teste/mocks. O adaptador e a hospedagem serão decididos antes do coding dessa parte.

## 7. Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---------|----------------|-------------|
| Banner não aparece | Consentimento já salvo no navegador | Remova `novermelho:cookie-consent` no Local Storage ou use janela anônima. |
| Formulário de newsletter não aparece | `PUBLIC_NEWSLETTER_ENABLED` vazio/`false`, ou faltou reiniciar o dev server | Ajuste no `.env` e reinicie `npm run dev`. |
| Sempre retorna "Não foi possível concluir agora." | Sem credenciais de servidor ou plataforma fora do ar | Normal sem credenciais; use mocks nos testes. |
| Anúncio não aparece | IDs vazios, sem consentimento, sem slot ou bloqueador de anúncios | Esperado sem configuração; verifique os IDs e o aceite. |
| Filtro de categoria não filtra | JavaScript desativado ou categoria inválida na URL | Ative JS; categoria desconhecida cai em "Todas". |
| `/pagina/1/` ou `/blog/` mostra 404 | Comportamento esperado | Use `/` para a página 1 e `/blog/<slug>/` para artigos. |
| `npm run build` falha por causa de artigo | Schema Zod: falta `category`, `heroImageAlt`, `draft` ou categoria não existe em `src/data/categories.json` | Leia a mensagem do build (aponta o arquivo/campo) e corrija o frontmatter; rascunhos usam `draft: true`. |
| Erro de porta em uso | Outra instância do dev server | Pare a anterior (`astro dev stop` se estiver em background) ou use `--port 4322`. |
