# PRD: novermelho — Blog de finanças

> Selo 🟡 PLANEJADO. Documento gerado a partir de ideation + personas.

**Versão:** 1.0
**Data:** 2026-12-18T13:01:29Z
**Autor:** reversa-drafter
**Status:** rascunho

---

## 1. Problema

🟡 Pessoas comuns têm dúvidas banais sobre finanças e curiosidades sobre o tema. Como a política é volátil, tributos e impostos aparecem todos os dias nas contas e nas notícias, e a maioria das pessoas não sabe interpretar as notícias da grande mídia nem entender, por exemplo, qual é o novo tributo na conta de água ou quem é afetado pela tarifa hora certa.

### Quem sente
🟡 Pessoas comuns e humildes, de diversos níveis profissionais, em grande parte com escolaridade média e sem nível superior, que se preocupam com finanças. O problema aparece no dia a dia — inclusive durante o deslocamento para o trabalho (ônibus, metrô) — quando se deparam com notícias, cobranças ou tarifas que não entendem.

---

## 2. Personas-alvo

🟡 Referência completa em [`personas.md`](./personas.md). Resumo:

- **Trabalhador comum**: 🟡 pessoa de escolaridade média, em grande parte sem nível superior, que trabalha muito e se desloca por ônibus/metrô; dor principal: não entender tributos e tarifas das contas e das notícias nem interpretar a grande mídia sobre o mundo financeiro.

---

## 3. Métricas de sucesso

🟡 Métricas declaradas pelo usuário; os alvos numéricos não foram definidos.

| Métrica | Unidade | Alvo | Prazo |
|---|---|---|---|
| Tempo de leitura (Google Analytics) | 🟡 segundos/minutos por artigo ou sessão | 🟡 [INDEFINIDO, validar com usuário] | 🟡 3 meses |
| Remuneração via Google AdSense | 🟡 R$ por mês | 🟡 [INDEFINIDO, validar com usuário] | 🟡 ao longo dos meses |

---

## 4. Escopo (in)

🟡 Derivado de ideation + personas + jornada + respostas de cobertura:

- 🟡 Artigos em linguagem simples sobre dúvidas banais de finanças do dia a dia (contas, tributação, impostos, tarifas — ex.: novo tributo na conta de água; tarifa hora certa e quem é afetado)
- 🟡 Conteúdo de curiosidades do mundo financeiro (ex.: "Quem é a Faria Lima?" — o que é, como funciona)
- 🟡 Explicação de notícias da grande mídia sobre finanças em linguagem acessível, para leitores iniciantes
- 🟡 Newsletter (solicitada na cobertura; formato e ferramenta [INDEFINIDO, validar com usuário])
- 🟡 Área de membros com propósito de apoio ao site ("Seja membro e me pague um café"), sem benefícios de membro (formato e implementação [INDEFINIDO, validar com usuário])
- 🟡 Medição de tempo de leitura com Google Analytics
- 🟡 Monetização via Google AdSense
- 🟡 Site multi-página (não one-page): a home lista os artigos como thumbs (cards com imagem, título e resumo)
- 🟡 Home paginada com 9 thumbs por página (grade 3x3 no desktop)
- 🟡 Cada artigo abre em página própria, na mesma aba
- 🟡 Categorias para classificar os artigos (ex.: Curiosidades, Impostos, Como funciona; lista completa [INDEFINIDO, validar com usuário])
- 🟡 Seletor de categoria na listagem: ao selecionar uma categoria, são exibidos apenas os thumbs classificados nela (a paginação continua valendo para a lista filtrada)

---

## 5. Não-objetivos (out)

🟡 Explicitados pelo usuário na cobertura:

- 🟡 Benefícios ou vantagens para membros: a área de membros serve apenas como apoio ao site ("Seja membro e me pague um café"), sem recompensas
- 🟡 Demais não-objetivos: [INDEFINIDO, validar com usuário]

---

## 6. Restrições

🟡 O usuário definiu apenas as dependências externas (Google Analytics e AdSense); as demais dimensões ficaram indefinidas.

| Tipo | Descrição |
|---|---|
| 🟡 Técnica | 🟡 [INDEFINIDO, validar com usuário] |
| 🟡 Prazo | 🟡 [INDEFINIDO, validar com usuário] |
| 🟡 Compliance | 🟡 [INDEFINIDO, validar com usuário] (LGPD não foi respondida) |
| 🟡 Orçamento | 🟡 [INDEFINIDO, validar com usuário] |

---

## 7. Dependências externas

🟡 Serviços e dados externos:

- 🟡 Google Analytics — medição de tempo de leitura
- 🟡 Google AdSense — exibição de anúncios e remuneração
- 🟡 Plataforma de newsletter — [INDEFINIDO, validar com usuário]
- 🟡 Meio de pagamento/apoio para "Seja membro e me pague um café" — [INDEFINIDO, validar com usuário]

---

## 8. Riscos

🟡 Derivados das premissas a validar (não levantadas pelo usuário), de lacunas das personas e das restrições.

| Risco | Impacto | Probabilidade | Mitigação proposta |
|---|---|---|---|
| 🟡 Falta de constância na produção de conteúdo | 🟡 alto | 🟡 média | 🟡 Definir calendário editorial e fluxo de pauta |
| 🟡 Não aprovação (ou suspensão) no Google AdSense | 🟡 médio | 🟡 média | 🟡 Publicar conteúdo original e páginas obrigatórias antes de reaplicar; prever alternativa de monetização |
| 🟡 Linguagem simples não alcançar o público (descoberta pelos leitores) | 🟡 alto | 🟡 média | 🟡 Trabalhar SEO acessível e divulgação; validar textos com leitores reais |
| 🟡 Conteúdo sobre tributos e tarifas ficar desatualizado pela volatilidade das regras | 🟡 médio | 🟡 alta | 🟡 Datar publicações e revisar artigos periodicamente |
| 🟡 Newsletter e área de membros sem definição de formato/ferramenta | 🟡 médio | 🟡 média | 🟡 Validar formato e ferramentas com o usuário antes do spec |

---

## 9. Critérios de aceite (alto nível)

🟡 Baseados na persona Trabalhador comum e no escopo:

- 🟡 **Dado** que o leitor não entende um tributo ou tarifa que aparece na conta ou na notícia, **Quando** lê um artigo do blog, **Então** entende o que é, quem é afetado e se ele próprio é afetado.
- 🟡 **Dado** que o leitor tem curiosidade sobre o mundo financeiro (ex.: "Quem é a Faria Lima?"), **Quando** lê um artigo, **Então** entende o que é e como funciona, em linguagem simples.
- 🟡 **Dado** que o leitor quer apoiar o site, **Quando** acessa a área de membros, **Então** consegue apoiar ("Seja membro e me pague um café") sem esperar benefícios de membro.
- 🟡 **Dado** que o leitor quer acompanhar o blog, **Quando** assina a newsletter, **Então** passa a receber os conteúdos (formato [INDEFINIDO, validar com usuário]).
- 🟡 **Dado** que o blog está publicado com Google Analytics ativo, **Quando** alguém lê um artigo, **Então** o tempo de leitura é medido.
- 🟡 **Dado** que o blog está publicado com Google AdSense aprovado e ativo, **Quando** alguém acessa o blog, **Então** os anúncios são exibidos e geram remuneração.
- 🟡 **Dado** que o leitor está na home, **Quando** a página carrega, **Então** vê até 9 artigos como thumbs e, havendo mais de 9, os controles de paginação para navegar entre as páginas.
- 🟡 **Dado** que o leitor clica em um thumb, **Quando** a página do artigo abre na mesma aba, **Então** ele lê o artigo completo em página própria e consegue voltar para a listagem.
- 🟡 **Dado** que o leitor está na listagem de artigos, **Quando** seleciona uma categoria no seletor (ex.: Curiosidades, Impostos, Como funciona), **Então** vê apenas os thumbs classificados naquela categoria, mantendo a paginação.

---

## Pendências de cobertura

🟡 Itens marcados `[INDEFINIDO]` que precisam de validação humana antes do próximo passo:

- Restrições técnicas (stack), prazo, orçamento e compliance (LGPD)
- Alvos numéricos das métricas (tempo de leitura e receita AdSense)
- Formato e ferramenta da newsletter
- Implementação da área de membros e do fluxo de apoio ("Seja membro e me pague um café")
- Não-objetivos complementares
- Lista completa de categorias (exemplos já citados: Curiosidades, Impostos, Como funciona)

---

Gerado por reversa-drafter em 2026-12-18T13:01:29Z
Fontes: ideation.md, personas.md
