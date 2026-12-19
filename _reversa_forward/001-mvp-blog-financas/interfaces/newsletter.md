# Interface: `POST /api/newsletter` + plataforma externa de newsletter

> Feature: `001-mvp-blog-financas` · Data: `2026-12-18` · Idioma: pt-BR
> Origem: `_reversa_sdd/sdd/newsletter.md` (RF-01..RF-10, RNF-01..RNF-05, EC-01..EC-10) e `_reversa_forward/001-mvp-blog-financas/requirements.md` (REQ-04, REQ-15, RNF-04)
> Confidência: 🟢 CONFIRMADO · 🟡 INFERIDO · 🔴 LACUNA

## 1. Visão geral

🟡 O navegador envia apenas `email` e `consent` ao endpoint próprio `POST /api/newsletter`. O endpoint valida e encaminha a inscrição à plataforma externa de newsletter, que conduz o **double opt-in** (envia o e-mail de confirmação; o leitor só entra na lista após clicar no link) e é a única fonte da lista de assinantes. O blog não persiste e-mail.

🔴 **Lacuna (D-11):** o endpoint é uma rota sob demanda (`prerender = false`) e o scaffold estático não tem adaptador. Depende de decisão de Natan sobre hospedagem/adaptador (`@astrojs/node`, Netlify, Vercel, Cloudflare ou função equivalente) antes do coding. Também está pendente a escolha da plataforma externa (OQ-01 de `newsletter.md`).

## 2. Contrato A — navegador → blog (`POST /api/newsletter`)

### Request
- URL: `/api/newsletter` (mesma origem).
- Métodos aceitos: `POST` (outros métodos → ver seção 4).
- Corpo aceito em dois formatos:
  1. `Content-Type: application/json` (usado pelo script do formulário):
     ```json
     { "email": "leitor@exemplo.com", "consent": true }
     ```
  2. `Content-Type: application/x-www-form-urlencoded` (fallback nativo sem JavaScript): campos `email` e `consent` (ex.: `consent=on` ou `true`).
- `email` é texto; o sistema aplica `trim` no cliente e novamente no servidor antes de validar e encaminhar (RF-08, EC-08). Formato válido: e-mail com parte local, `@` e domínio com ponto (validação simples de servidor, sem regex frágil).
- `consent` deve ser explicitamente verdadeiro; ausente/falso → erro de consentimento. O checkbox nunca vem pré-marcado.

### Response (JSON)
🟡 Formato proposto; o código de status e a mensagem exata exibida são os pontos confirmados.

| Status | Corpo (exemplo) | Quando | Mensagem exibida ao leitor |
|--------|-----------------|--------|----------------------------|
| `200 OK` | `{ "ok": true, "code": "RECEIVED", "message": "Inscrição recebida! Verifique seu e-mail para confirmar." }` | Plataforma aceitou a solicitação; double opt-in iniciado | "Inscrição recebida! Verifique seu e-mail para confirmar." e campo de e-mail limpo |
| `400 Bad Request` | `{ "ok": false, "code": "INVALID_EMAIL", "message": "Informe um e-mail válido." }` | E-mail ausente, vazio após `trim` ou formato inválido | "Informe um e-mail válido." (foco no campo) |
| `400 Bad Request` | `{ "ok": false, "code": "CONSENT_REQUIRED", "message": "É necessário aceitar a Política de Privacidade para receber a newsletter." }` | `consent` ausente/falso | "É necessário aceitar a Política de Privacidade para receber a newsletter." (checkbox continua desmarcado) |
| `409 Conflict` | `{ "ok": false, "code": "DUPLICATE", "message": "Este e-mail já está cadastrado na newsletter." }` | Plataforma indica que o e-mail já está inscrito | "Este e-mail já está cadastrado na newsletter." (sem erro técnico) |
| `502 Bad Gateway` | `{ "ok": false, "code": "UPSTREAM_ERROR", "message": "Não foi possível concluir agora. Tente novamente." }` | Plataforma respondeu erro inesperado (4xx/5xx que não seja duplicidade, ou corpo inválido) | "Não foi possível concluir agora. Tente novamente.", e-mail mantido, botão reabilitado |
| `503 Service Unavailable` | `{ "ok": false, "code": "UNAVAILABLE", "message": "Não foi possível concluir agora. Tente novamente." }` | Integração não configurada (credenciais vazias) ou falha de rede ao conectar | Mesma mensagem de indisponibilidade |
| `504 Gateway Timeout` | `{ "ok": false, "code": "TIMEOUT", "message": "Não foi possível concluir agora. Tente novamente." }` | Plataforma excedeu o tempo limite de 10 s | Mesma mensagem de indisponibilidade |

- Fallback sem JavaScript (formulário nativo): o endpoint pode responder HTML simples com a mensagem (ou redirecionar com estado); o texto e as regras de validação são os mesmos. 🟡 Detalhe de renderização a definir no coding.
- Erros nunca retornam stack trace, detalhes da plataforma nem o e-mail.

### Regras do endpoint
- Validação **no cliente** (script) e **no servidor** (endpoint): e-mail não vazio/ formato, consentimento obrigatório, `trim`.
- O cliente não envia requisição quando a validação local falha (EC-01, EC-09).
- Durante o envio: botão desabilitado com "Enviando..." (RF-05). Em falha: e-mail mantido e botão reabilitado (RF-06).
- Em sucesso: mensagem de sucesso e campo limpo (RF-04).
- Acessibilidade: mensagens em área `aria-live`, associadas ao formulário; foco no campo em erro de formato.

## 3. Contrato B — blog → plataforma externa

🟡 O adaptador em `src/lib/newsletter.ts` isola o provedor; o contrato concreto só é fechado quando Natan escolher a plataforma (OQ-01).

Requisitos que a plataforma precisa cumprir:
- Inscrição com **double opt-in** (confirmação por e-mail antes de considerar assinante ativo).
- Registro do consentimento (data/hora e origem) para fins de demonstração LGPD.
- Descadastro disponível em todos os envios.
- API/chamada de servidor autenticável por segredo, com possibilidade de detectar e-mail já inscrito (para o `409`).
- Receber apenas `email` e o fato do consentimento; não receber dados de pagamento nem informações de terceiros.

### Request (proposto, específico do provedor a definir)
- Método/URL: `POST <NEWSLETTER_API_URL>` (ou endpoint da API do provedor).
- Autenticação: chave/segredo em variável de servidor (`NEWSLETTER_API_KEY` ou equivalente), nunca exposta ao cliente.
- Corpo conceitual: `{ "email": "<e-mail normalizado>", "consent": true, "source": "novermelho-home|novermelho-artigo" }` 🟡.
- Timeout: **10 s** (RF-06/EC-04), abortando a chamada ao exceder.

### Response e mapeamento
| Resposta da plataforma | Mapeamento no endpoint |
|------------------------|------------------------|
| Sucesso (2xx) | `200` `RECEIVED` |
| Duplicidade (conforme API, ex.: 409 ou código de membro já existente) | `409` `DUPLICATE` |
| Erro de validação do provedor (ex.: e-mail rejeitado) | `400`/`502` conforme causa; mensagem genérica de indisponibilidade se não for claramente e-mail inválido 🟡 |
| 5xx / falha de rede / resposta inesperada | `502` ou `503` `UNAVAILABLE` |
| Timeout (>10 s) | `504` `TIMEOUT` |

## 4. Erros, idempotência, segurança e observabilidade

- **Método inválido** (GET, PUT etc.): `405 Method Not Allowed` com cabeçalho `Allow: POST`. 🟡
- **Idempotência:** o endpoint não grava estado; uma nova tentativa do leitor gera nova chamada à plataforma. A duplicidade é decidida pela plataforma e traduzida em `409`. Não há retry automático no servidor (evita duplicar envio de e-mail de confirmação em timeout).
- **Timeouts:** cliente pode usar `AbortController` próximo de 10 s para não ficar pendurado; servidor aborta a chamada à plataforma em 10 s.
- **Segredos:** apenas em variáveis de ambiente sem prefixo `PUBLIC_` (`NEWSLETTER_API_*`), lidas exclusivamente no servidor. O `.env` é ignorado pelo git; `.env.example` documenta os nomes sem valores.
- **Privacidade:** nenhum log com o endereço de e-mail (nem em erro); não incluir e-mail em URL/query string; não coletar nome, telefone ou IP adicional além do que a plataforma e a hospedagem já recebem por operação normal.
- **CORS:** mesma origem; não é necessário liberar CORS para o navegador do leitor.
- **Estado desligado:** com `PUBLIC_NEWSLETTER_ENABLED` falso, o formulário não é renderizado; com credenciais de servidor ausentes, o endpoint responde `503` com a mensagem de indisponibilidade (nunca chama a plataforma).
- **Testes:** o Playwright intercepta `/api/newsletter` com respostas mockadas (`200`, `400`, `409`, `502`, `504`, conteúdo inválido) e simula erro de rede/timeout; **nenhum envio real** acontece.
