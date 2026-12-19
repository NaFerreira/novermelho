# Spec: Listagem e Paginação

**Versão:** 1.0
**Status:** Rascunho
**Autor:** reversa-spec-sdd
**Data:** 2026-12-18
**Reviewers:** N/A

---

## 1. Resumo

🟡 Página inicial do blog que lista os artigos publicados como thumbs (imagem de capa, título e resumo), com paginação de 9 thumbs por página e controles para navegar entre as páginas. Existe para que o leitor descubra artigos sem enfrentar uma página única gigante.

---

## 2. Contexto e Motivação

**Problema:** 🟡 O PRD exige um site multi-página, não one-page. O leitor precisa de uma vitrine inicial com thumbs e navegação paginada para encontrar o que ler.

**Evidências:** 🟡 PRD seção 4 (home lista artigos como thumbs com imagem, título e resumo; paginação com 9 thumbs por página; grade 3x3 no desktop) e seção 9 (critério de aceite da home paginada). Escolha de Natan no PRD: 9 thumbs por página.

**Por que agora:** 🟡 A home é a porta de entrada do blog e o primeiro contato do leitor com o conteúdo.

---

## 3. Goals (Objetivos)

- [ ] 🟡 G-01: A home exibe no máximo 9 thumbs de artigos publicados por página, ordenados do mais recente para o mais antigo.
- [ ] 🟡 G-02: Havendo mais de 9 artigos publicados, a home exibe controles de paginação que alcançam todas as páginas.
- [ ] 🟡 G-03: 100% dos thumbs são links para a página própria do artigo e abrem na mesma aba.

**Métricas de sucesso:**

| Métrica | Baseline atual | Target | Prazo |
|---------|---------------|--------|-------|
| Thumbs exibidos por página | 🟡 0 | 🟡 máximo de 9 | 🟡 3 meses |
| Artigos publicados alcançáveis pela paginação | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Páginas de listagem com mais de 9 thumbs | 🟡 0% | 🟡 0% | 🟡 3 meses |

---

## 4. Non-Goals (Fora do Escopo)

- NG-01: 🟡 Página única (one-page) com todos os artigos: vedada pelo PRD, que exige site multi-página.
- NG-02: 🟡 Filtro por categoria: pertence à spec `categorias`, que aplica o seletor sobre esta listagem e adapta a paginação ao resultado filtrado.
- NG-03: 🟡 Conteúdo completo do artigo na home: a home exibe apenas o thumb; o texto completo fica na página do artigo.
- NG-04: 🟡 Busca textual por palavra-chave.

---

## 5. Usuários e Personas

**Usuário primário:** 🟡 Trabalhador comum (persona de `_reversa_sdd/personas.md`), leitor iniciante em finanças que abre a home para descobrir temas de interesse, com frequência pelo celular.

**Usuário secundário:** 🟡 Nenhum.

**Jornada atual (sem a feature):** 🟡 O leitor não dispõe de uma vitrine organizada de artigos para descobrir o que ler.

**Jornada futura (com a feature):** 🟡 O leitor abre a home, percorre os thumbs, clica em um thumb, lê o artigo na página própria na mesma aba e volta para a listagem.

---

## 6. Requisitos Funcionais

### 6.1 Requisitos Principais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | 🟡 O sistema deve exibir na home os artigos publicados como thumbs, cada um com imagem de capa, título e resumo. | Must | Cada thumb da home exibe imagem (ou alternativa sem quebra — EC-05), título e resumo do artigo. |
| RF-02 | 🟡 O sistema deve exibir no máximo 9 thumbs por página, ordenados do mais recente para o mais antigo pela data de publicação. | Must | A página 1 exibe os 9 artigos publicados mais recentes em ordem decrescente de data de publicação. |
| RF-03 | 🟡 O sistema deve exibir controles de paginação (página anterior, números das páginas e próxima página) quando houver mais de 9 artigos publicados. | Must | Com 10 artigos publicados, a home exibe 2 páginas e controles para navegar entre elas. |
| RF-04 | 🟡 O sistema deve ocultar os controles de paginação quando houver 9 artigos publicados ou menos. | Must | Com exatamente 9 artigos publicados, nenhum controle de paginação é exibido. |
| RF-05 | 🟡 O sistema deve tornar cada thumb um link para a página própria do artigo, aberto na mesma aba. | Must | Clicar no thumb navega para a URL do artigo na aba atual; o thumb é acionável por teclado (Enter). |
| RF-06 | 🟡 O sistema deve indicar visualmente a página atual e tornar inativo o controle de página anterior na primeira página e o de próxima página na última. | Should | Na página 1, o controle de página anterior não é acionável; na última página, o de próxima não é acionável; a página atual recebe `aria-current="page"`. |
| RF-07 | 🟡 O sistema deve retornar HTTP 404 para número de página inexistente. | Must | Acesso a uma URL de página menor que 1 ou maior que o total retorna HTTP 404 com link para a home. |
| RF-08 | 🟡 O sistema deve exibir um estado vazio quando não houver artigos publicados. | Should | Com 0 artigos publicados, a home exibe a mensagem "Nenhum artigo publicado ainda." e nenhuma paginação, com HTTP 200. |

### 6.2 Fluxo Principal (Happy Path)

1. O leitor acessa a home do blog.
2. O sistema exibe os 9 artigos publicados mais recentes como thumbs, em grade de 3 colunas por 3 linhas no desktop.
3. O leitor localiza um tema de interesse pelo título e pelo resumo.
4. O leitor clica no thumb e o sistema abre a página do artigo na mesma aba.

### 6.3 Fluxos Alternativos

**Fluxo Alternativo A — Listagem com mais de uma página:**
1. O leitor seleciona o controle de próxima página ou o número da página 2.
2. O sistema exibe os thumbs da página 2 e atualiza a URL para a página correspondente.
3. O leitor retorna à página 1 pelos mesmos controles.

**Fluxo Alternativo B — Última página parcial:**
1. Havendo 10 artigos publicados, o leitor abre a página 2.
2. O sistema exibe 1 thumb e mantém o controle de próxima página inativo.

**Fluxo Alternativo C — Página inexistente:**
1. O leitor acessa uma URL de página acima do total.
2. O sistema responde HTTP 404 com a página de não encontrado e link para a home.

---

## 7. Requisitos Não-Funcionais

| ID | Requisito | Valor alvo | Observação |
|----|-----------|-----------|------------|
| RNF-01 | Acessibilidade | 🟡 WCAG 2.1 AA | 🟡 Controles de paginação com rótulos acessíveis, foco visível e navegação por teclado. |
| RNF-02 | Desempenho | 🟡 LCP ≤ 2,5 s em 4G simulado | 🟡 Bloco de thumbs exibido dentro do alvo. |
| RNF-03 | Responsividade | 🟡 375px, 768px e 1280px | 🟡 Grade adapta de 1 coluna no celular a 3 colunas no desktop, sem rolagem horizontal. |
| RNF-04 | Indexação | 🟡 100% dos thumbs com links `<a href>` rastreáveis | 🟡 Cada página de listagem tem título próprio. |

## 8. Design e Interface

**Componentes afetados:** 🟡 home (listagem de artigos), card de thumb (imagem, título, resumo), barra de paginação.

**Comportamento esperado:** 🟡 Grade de thumbs com 3 colunas no desktop (9 thumbs = 3x3) e 1 coluna no celular. Abaixo da grade, barra de paginação com anterior, números das páginas e próxima, exibida somente quando houver mais de 9 artigos publicados. Cada thumb inteiro é um link acionável.

**Estados da UI:**
- Estado vazio: 🟡 "Nenhum artigo publicado ainda." quando não há artigos publicados; nenhuma paginação.
- Estado de carregamento: 🟡 páginas pré-renderizadas exibem o bloco de thumbs ao carregar, sem indicador adicional.
- Estado de erro: 🟡 página 404 para número de página inexistente, com link para a home.
- Estado de sucesso: 🟡 thumbs exibidos com a página atual indicada.

---

## 9. Modelo de Dados

🟡 Nenhuma entidade nova persistida. A listagem deriva dos campos públicos de `Artigo` (spec `artigos`): `slug`, `titulo`, `resumo`, `imagem_capa`, `data_publicacao`, `rascunho`.

```
RegraDePaginacao {
  itens_por_pagina: inteiro = 9
  total_paginas: inteiro = teto(total_artigos_publicados / 9)
  ordenacao: data_publicacao decrescente
}
```

**Migrações necessárias:** 🟡 Não.

---

## 10. Integrações e Dependências

| Dependência | Tipo | Impacto se indisponível |
|-------------|------|------------------------|
| 🟡 Spec `artigos` (dados e URL do artigo) | Obrigatória | 🟡 A listagem não tem o que exibir; ver EC-01. |
| 🟡 Spec `categorias` (seletor de filtro) | Obrigatória para o estado filtrado | 🟡 Com filtro ativo, a paginação considera apenas os artigos filtrados. |
| 🟡 Google AdSense (spec `google-adsense`) | Opcional | 🟡 A listagem continua funcional; os blocos de anúncio são recolhidos. |
| 🟡 Nenhuma API externa obrigatória para a listagem | — | 🟡 A paginação é resolvida na própria geração do site. |

---

## 11. Edge Cases e Tratamento de Erros

| ID | Cenário | Trigger | Comportamento esperado |
|----|---------|---------|----------------------|
| EC-01 | 🟡 Zero artigos publicados | Nenhum artigo com `rascunho` falso | 🟡 Home exibe "Nenhum artigo publicado ainda." sem paginação; HTTP 200. |
| EC-02 | 🟡 Exatamente 9 artigos publicados | Total igual a 9 | 🟡 Apenas uma página; controles de paginação ocultos. |
| EC-03 | 🟡 Última página parcial | Total de 10 ou 11 artigos | 🟡 Última página exibe 1 ou 2 thumbs; controle de próxima página inativo. |
| EC-04 | 🟡 Página inexistente | URL de página menor que 1 ou maior que o total | 🟡 HTTP 404 com página de não encontrado e link para a home. |
| EC-05 | 🟡 Artigo sem imagem de capa | `imagem_capa` ausente | 🟡 Thumb exibe espaço reservado (placeholder visual) com texto alternativo do título; o layout não quebra. |
| EC-06 | 🟡 Imagem externa indisponível | Imagem do thumb fora do ar ou timeout | 🟡 O texto alternativo (`alt`) é exibido no lugar; o card permanece clicável. |
| EC-07 | 🟡 Artigos em rascunho no acervo | Existem artigos ainda não publicados | 🟡 Rascunhos não são contados nem exibidos na listagem. |
| EC-08 | 🟡 Filtro de categoria ativo | Seletor de categoria aplicado | 🟡 A paginação e o estado vazio seguem a regra da spec `categorias` sobre a lista filtrada. |

---

## 12. Segurança e Privacidade

- **Autenticação:** 🟡 Leitura pública, sem login.
- **Autorização:** 🟡 Apenas artigos publicados são listados; rascunhos nunca aparecem.
- **Dados sensíveis:** 🟡 A listagem não coleta nem exibe dados pessoais.
- **Auditoria:** 🟡 Não se aplica a esta feature.

---

## 13. Plano de Rollout

- **Estratégia:** 🟡 Publicação junto com o MVP do blog, com a paginação ativa desde o primeiro artigo publicado.
- **Como reverter (rollback):** 🟡 Restaurar a versão anterior da rota da home no repositório; os artigos permanecem publicados em suas páginas próprias.
- **Monitoramento pós-deploy:** 🟡 Conferir páginas de listagem (especialmente última página parcial), links dos thumbs e ausência de erros 404 indevidos nas primeiras 48 h.

---

## 14. Open Questions

| # | Pergunta | Impacto | Dono | Prazo |
|---|---------|---------|------|-------|
| OQ-01 | 🟡 A URL das páginas de listagem deve seguir o formato `/pagina/N` ou `/page/N`? | Baixo | Natan | antes da implementação |
| OQ-02 | 🟡 Devem existir controles de primeira/última página além de anterior, números e próxima? | Baixo | Natan | antes da implementação |
| OQ-03 | 🟡 Qual o formato e a proporção das imagens dos thumbs e qual a stack definitiva? | Médio | Natan | antes do planejamento do forward |

---

## 15. Decisões Tomadas (Decision Log)

| Decisão | Alternativas consideradas | Racional |
|---------|--------------------------|---------|
| 🟡 9 thumbs por página | 6 ou 12 thumbs por página | 🟡 Escolha de Natan no PRD. |
| 🟡 Paginação com controles anterior, números e próxima | Scroll infinito ou botão "carregar mais" | 🟡 O PRD pede paginação explícita. |
| 🟡 Filtro de categoria aplicado sobre esta listagem e sua paginação | Página própria por categoria | 🟡 Natan definiu um seletor que filtra os thumbs. |

---

## Apêndice

### Referências
- `_reversa_sdd/prd.md`
- `_reversa_sdd/personas.md`
- `_reversa_sdd/sdd/artigos.md`

### Histórico de Revisões
| Versão | Data | Autor | Mudanças |
|--------|------|-------|---------|
| 1.0 | 2026-12-18 | reversa-spec-sdd | Criação inicial |

---

## Relatório de Avaliação

**Score:** 100/100 — ⭐ Excelente (pronta para implementação)
**Iterações:** 1 (aprovada na primeira avaliação, sem gaps críticos)
**Avaliador:** spec_scorer.py (Python 3.13)

| Dimensão | Peso | Nota | Contribuição |
|---|---|---|---|
| Completude | 30% | 100/100 | 30,0 |
| Testabilidade | 25% | 100/100 | 25,0 |
| Clareza | 20% | 100/100 | 20,0 |
| Escopo | 15% | 100/100 | 15,0 |
| Edge Cases | 10% | 100/100 | 10,0 |

**Gaps críticos:** nenhum
**Sugestões:** nenhuma
**Pontos fortes:** seções 1 a 6 preenchidas; 8 requisitos RF numerados; 4 non-goals; fluxo principal com passos; métricas numéricas; open questions sinalizadas (OQ-01 a OQ-03); 8 edge cases (EC-01 a EC-08) com comportamento definido e falha externa coberta.


