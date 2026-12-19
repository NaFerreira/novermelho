# Interface: Google AdSense (script + blocos manuais)

> Feature: `001-mvp-blog-financas` · Data: `2026-12-18` · Idioma: pt-BR
> Origem: `_reversa_sdd/sdd/google-adsense.md` (RF-01..RF-14, RNF-01..RNF-04, EC-01..EC-08) e `_reversa_forward/001-mvp-blog-financas/requirements.md` (REQ-07, REQ-11, REQ-12, REQ-13, REQ-14)
> Confidência: 🟢 CONFIRMADO · 🟡 INFERIDO · 🔴 LACUNA

## 1. Visão geral

🟡 O blog exibe anúncios do Google AdSense em **blocos manuais** (sem Auto ads, pop-ups, caixas flutuantes ou formatos que cubram conteúdo/controles). Os anúncios só aparecem após consentimento aceito, com `PUBLIC_ADSENSE_CLIENT` (`ca-pub-...`) e o slot da posição (`PUBLIC_ADSENSE_SLOT_HOME`, `PUBLIC_ADSENSE_SLOT_ARTICLE`) válidos, e somente onde há conteúdo editorial:

| Posição | Onde | Slot |
|---------|------|------|
| Home | Abaixo da paginação (quando não estiver no estado vazio de categoria) | `PUBLIC_ADSENSE_SLOT_HOME` |
| Artigo | Abaixo do conteúdo do artigo | `PUBLIC_ADSENSE_SLOT_ARTICLE` |

🔴 **Lacuna:** a conta do AdSense precisa ser aprovada e os IDs reais definidos por Natan (OQ-02); sem eles o AdSense fica desligado por configuração. Enquanto a Política de Privacidade e os textos legais não estiverem publicados, a integração também não deve ser ativada (D-02/D-13).

## 2. Onde NÃO há anúncio

- Página 404 (`src/pages/404.astro`) e estados vazios (home sem artigos, categoria sem artigos).
- Página de apoio `/seja-membro/`.
- Página de artigos inexistentes/rascunhos (caem no 404).
- Cabeçalho, menu, rodapé, dentro do formulário de newsletter ou entre elementos de navegação.
- Sem consentimento aceito ou com escolha `rejected`: nenhum `<ins>` ativo e nenhum script do AdSense.

## 3. Carregamento do script

🟡 `src/scripts/ads.ts` executa apenas quando todas as condições são verdadeiras: consentimento `accepted`, `PUBLIC_ADSENSE_CLIENT` válido (`ca-pub-` seguido de dígitos) e pelo menos um slot válido na página. Sequência:

1. Inserir `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=<PUBLIC_ADSENSE_CLIENT>" crossorigin="anonymous">`.
2. Após o carregamento do script, para cada bloco visível da página: `(adsbygoogle = window.adsbygoogle || []).push({})`.
3. Observar o atributo `data-ad-status` de cada `<ins>`: quando `unfilled`/`unfilled` ou altura zero, recolher o bloco e o rótulo (sem espaço em branco residual).
4. Se o script falhar ao carregar (bloqueador, rede, CSP): não chamar `push`, não exibir erro visível; os blocos permanecem recolhidos.

## 4. Estrutura do bloco `<ins>` (contrato com o AdSense)

🟡 Gerada por `src/components/AdSlot.astro`:

```html
<aside class="ad-slot" aria-label="Publicidade">
  <span class="ad-label">Publicidade</span>
  <ins class="adsbygoogle"
       style="display:block"
       data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
       data-ad-slot="0000000000"
       data-ad-format="auto"
       data-full-width-responsive="false"></ins>
</aside>
```

- O rótulo visível e acessível **"Publicidade"** fica associado ao bloco (texto visível; `aria-label` no contêiner). 🟡
- Dimensões/estilo: contêiner com largura limitada à coluna de conteúdo (nunca gera rolagem horizontal em 375 px); altura reservada de **250 px no desktop** e **100 px no mobile** enquanto o anúncio carrega/preenche, para evitar deslocamento de layout; `data-ad-format="auto"` com `data-full-width-responsive="false"` ou formato fixo compatível com essas alturas (ajuste fino no coding/design brief). Colapso quando vazio (`unfilled`).
- Sem posições fixas/flutuantes, sem sobreposição a controles, sem `position: fixed/sticky`.
- Os blocos só são renderizados/ativados quando a configuração está completa; caso contrário o HTML não contém `<ins>` nem contêiner vazio. 🟡

## 5. Erros, timeouts e revogação

- **Script indisponível/bloqueado:** erros silenciosos; leitura não é afetada; nenhum espaço reservado vazio (recolher).
- **Anúncio não preenchido (`unfilled`):** recolher bloco e rótulo via `data-ad-status` (sem buraco no layout).
- **Timeout:** não há espera bloqueante; se o script não carregar, os blocos permanecem recolhidos.
- **Consentimento revogado:** em "Preferências de cookies" a escolha vira `rejected`, a página recarrega sem o script do AdSense e sem `<ins>` ativo; nenhuma requisição posterior ao Google.
- **Política de conteúdo:** nenhum estímulo a cliques ("clique no anúncio"), nenhum posicionamento que induza clique acidental, nenhum anúncio em página sem conteúdo relevante (404/estados vazios) — Políticas do Programa AdSense (`https://support.google.com/adsense/answer/48182`) e Conteúdo obrigatório (`https://support.google.com/adsense/answer/1348695`).
- **Privacidade:** a Política de Privacidade traz os avisos obrigatórios do AdSense (cookies de terceiros/Google, personalização por visitas anteriores, links `google.com/settings/ads`, `aboutads.info` e "Como o Google usa informações de sites ou apps que usam nossos serviços").

## 6. Testes previstos (Playwright, com interceptação)

- Sem consentimento ou com IDs vazios: nenhuma requisição ao Google e nenhum `<ins>` ativo.
- Com IDs fictícios + "Aceitar": script interceptado; conferir posicionamento (home abaixo da paginação; artigo abaixo do conteúdo), rótulo "Publicidade", ausência de `<ins>` em 404, estado vazio de categoria e `/seja-membro/`.
- `data-ad-status="unfilled"` simulado: bloco e rótulo recolhidos.
- Larguras 375/768/1280 px: sem rolagem horizontal, sem sobreposição, altura reservada coerente.
- Revogar consentimento: recarregamento sem AdSense.
