# Interface: Google Analytics 4 (gtag)

> Feature: `001-mvp-blog-financas` · Data: `2026-12-18` · Idioma: pt-BR
> Origem: `_reversa_sdd/sdd/google-analytics.md` (RF-01..RF-09, RNF-01..RNF-04, EC-01..EC-08) e `_reversa_forward/001-mvp-blog-financas/requirements.md` (REQ-06, REQ-11, RNF-02)
> Confidência: 🟢 CONFIRMADO · 🟡 INFERIDO · 🔴 LACUNA

## 1. Visão geral

🟡 O blog mede audiência com Google Analytics 4 via `gtag.js`. O script **não** fica fixo no HTML: só é inserido no navegador depois que o leitor clica em "Aceitar" no banner de cookies e quando `PUBLIC_GA_ID` tem formato válido (`G-XXXXXXX`). Sem aceite (ou após recusar/revogar) **nenhuma requisição a domínios do Google** é feita. A propriedade GA4, o identificador real (OQ-02) e a retenção (2 ou 14 meses — support.google.com/adsense/answer/9928203) ficam pendentes de Natan.

## 2. Pré-condições de carregamento

| Condição | Efeito |
|----------|--------|
| `PUBLIC_GA_ID` vazio ou fora do padrão `G-` (formato validado em `src/config/site.ts`) | Nada é inserido; nenhum erro visível (degradação silenciosa) |
| Sem escolha de consentimento ou escolha `rejected` | Nada é inserido; nenhuma requisição |
| Escolha `accepted` | `src/scripts/analytics.ts` insere o script assíncrono e inicializa o `gtag` |
| Consentimento revogado em "Preferências de cookies" | `window['ga-disable-<ID>'] = true`, remove/neutraliza o script e a página é recarregada sem GA (D-07) |

🟡 A escolha do leitor é lida do `localStorage` (chave `novermelho:cookie-consent`, versionada) pelo `src/scripts/consent.ts`; o carregador só age quando o estado é `accepted`.

## 3. Carregamento do script

🟡 Sequência no cliente:

1. Inserir `<script async src="https://www.googletagmanager.com/gtag/js?id=<PUBLIC_GA_ID>">`.
2. Definir `window.dataLayer = window.dataLayer || []` e `function gtag(){ dataLayer.push(arguments); }`; `gtag('js', new Date())`.
3. `gtag('config', PUBLIC_GA_ID, { send_page_view: false })` e enviar o `page_view` manualmente (ou aceitar o automático com `page_title` e `page_location` corretos) — a spec exige que cada visualização de página registre URL e título com o título do artigo (RF-03 de `google-analytics.md`).
4. Se a página for de artigo (`/blog/{slug}/`), iniciar `src/scripts/reading-time.ts`.

## 4. Eventos enviados ao GA4

### 4.1 `page_view` (automático)
| Parâmetro | Valor | Observação |
|-----------|-------|------------|
| `page_location` | URL completa da página | Ex.: `https://<domínio>/blog/<slug>/` |
| `page_title` | Título da aba (contém o título do artigo) | RF-03/08 de `artigos.md` |
| `page_referrer` | Documento anterior (gerenciado pelo gtag) | — |

### 4.2 `tempo_leitura_artigo` (evento personalizado)
Mede o tempo em que o artigo ficou visível para o leitor, em segundos (RF-07 de `artigos.md`; RF-04/05 de `google-analytics.md`).

| Parâmetro | Tipo | Regras |
|-----------|------|--------|
| `url_artigo` | string | Caminho do artigo, ex.: `/blog/quem-e-a-faria-lima/`. Sem query string, sem dados pessoais. 🟡 |
| `titulo_artigo` | string | Título editorial do artigo. |
| `tempo_segundos` | inteiro ≥ 0 | Soma apenas dos períodos com a aba **visível** (`document.visibilityState === 'visible'`). Arredondado para inteiro. |

Comportamento:
- O contador inicia quando a página do artigo carrega e o consentimento está aceito (se o aceite ocorrer na mesma página, inicia a partir do aceite? 🟡 — o plano assume iniciar no carregamento do script após o recarregamento pós-consentimento).
- `visibilitychange`: pausa a contagem ao ficar `hidden`; retoma ao voltar a `visible`.
- Envio do evento ao ocultar a aba (`visibilitychange` para `hidden`) e ao sair da página (`pagehide`/`beforeunload`), garantindo uma única medição final por carregamento; o evento é enviado mesmo com tempo 0 se a aba foi ocultada imediatamente? 🟡 — enviar apenas se `tempo_segundos > 0` ou sempre? A spec pede segundos como inteiro ≥ 0; adotar envio sempre que houver consentimento e a página de artigo tiver sido exibida.
- Sem consentimento aceito, nenhum evento é enviado e nenhum script da Google é baixado.
- O contador é zerado a cada nova página de artigo (cada artigo é uma navegação completa).

🟡 Nenhum dado pessoal (e-mail, nome, ID de usuário, dados da newsletter) é incluído nos eventos (RF-06 de `google-analytics.md`).

## 5. Erros, timeouts e idempotência

- **Script bloqueado por bloqueador de anúncios/extensão ou falha de rede:** erro silencioso; a leitura do artigo não é afetada; nenhum erro no console que quebre a página (EC de bloqueio).
- **Envio de evento:** o `gtag` usa `sendBeacon`/requisição assíncrona; o blog não aguarda resposta nem bloqueia a navegação. Não há retry próprio nem fila persistente.
- **Timeout:** não aplicável ao blog (o script é assíncrono e não bloqueia a renderização).
- **Idempotência:** `page_view` um por carregamento de página; `tempo_leitura_artigo` no máximo um evento final por carregamento (mais o envio ao ocultar, se houver retorno e nova saída — 🟡 usar flag para não duplicar a cada transição e enviar o acumulado atualizado).
- **Revogação:** ao alterar a escolha para `rejected` em "Preferências de cookies", `ga-disable` é acionado e a página recarrega; nenhum evento posterior é enviado.
- **Privacidade/consentimento:** nada é carregado antes do aceite; a Política de Privacidade informa finalidade, base legal, compartilhamento com Google, transferência internacional e retenção.

## 6. Testes previstos (Playwright, com interceptação)

- Sem consentimento: nenhuma requisição a `googletagmanager.com`/`google-analytics.com`; nenhum script de GA no DOM.
- Com `PUBLIC_GA_ID` vazio: mesmo com "Aceitar", nada é carregado.
- Com ID fictício e "Aceitar": requisições para os domínios do Google são interceptadas/mockadas; verificar `page_view` com URL/título do artigo e o envio de `tempo_leitura_artigo` ao ocultar/sair, sem PII.
- Tempo com aba oculta: simular `visibilitychange` e conferir que os segundos só contam com `visible`.
- Revogar: alterar preferência e confirmar recarregamento sem GA.
