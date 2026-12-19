# Spec: Categorias

**Versão:** 1.0
**Status:** Rascunho
**Autor:** reversa-spec-sdd
**Data:** 2026-12-18
**Reviewers:** N/A

---

## 1. Resumo

🟡 Classificação dos artigos em categorias — no lançamento, Curiosidades, Impostos e Como funciona — e seletor na listagem que, ao escolher uma categoria, exibe apenas os thumbs classificados nela. Existe para o leitor filtrar o conteúdo pelo tema que procura.

---

## 2. Contexto e Motivação

**Problema:** 🟡 O leitor quer encontrar artigos por tema (curiosidades do mundo financeiro, impostos, como as coisas funcionam) sem percorrer toda a listagem.

**Evidências:** 🟡 PRD seção 4 (categorias e seletor na listagem). Natan pediu categorias e definiu seletor na listagem, não página própria por categoria. Na entrevista por componente, escolheu começar com as 3 categorias: Curiosidades, Impostos e Como funciona; novas categorias podem ser adicionadas depois pelo autor.

**Por que agora:** 🟡 É a organização inicial do acervo do blog e orienta o leitor desde o primeiro artigo.

---

## 3. Goals (Objetivos)

- [ ] 🟡 G-01: Todo artigo publicado pertence a exatamente 1 categoria entre Curiosidades, Impostos e Como funciona.
- [ ] 🟡 G-02: A listagem exibe um seletor de categoria com a opção "Todas" e as 3 categorias; ao selecionar uma categoria, 100% dos thumbs exibidos são daquela categoria.
- [ ] 🟡 G-03: A paginação da listagem considera apenas os artigos filtrados, mantendo 9 thumbs por página.

**Métricas de sucesso:**

| Métrica | Baseline atual | Target | Prazo |
|---------|---------------|--------|-------|
| Artigos publicados com categoria válida | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Thumbs de categoria diferente da selecionada no seletor | 🟡 não medido | 🟡 0 | 🟡 3 meses |
| Categorias iniciais disponíveis no seletor | 🟡 0 | 🟡 3 | 🟡 3 meses |

---

## 4. Non-Goals (Fora do Escopo)

- NG-01: 🟡 Página própria por categoria: Natan decidiu que a categoria é um seletor na listagem.
- NG-02: 🟡 Múltiplas categorias por artigo: cada artigo pertence a uma única categoria.
- NG-03: 🟡 Criação ou edição de categorias pelo visitante do site: apenas o autor administra as categorias no fluxo de conteúdo do projeto.
- NG-04: 🟡 Tags, subcategorias ou hierarquia entre categorias.

---

## 5. Usuários e Personas

**Usuário primário:** 🟡 Trabalhador comum (persona de `_reversa_sdd/personas.md`), que quer ver apenas os temas do seu interesse, por exemplo Impostos.

**Usuário secundário:** 🟡 Autor do blog, que atribui a categoria ao publicar cada artigo e adiciona novas categorias no fluxo de conteúdo.

**Jornada atual (sem a feature):** 🟡 O leitor percorre a listagem inteira sem conseguir restringir por tema.

**Jornada futura (com a feature):** 🟡 O leitor abre a home, escolhe "Impostos" no seletor, vê apenas os thumbs de Impostos (paginados) e seleciona "Todas" para voltar à lista completa.

---

## 6. Requisitos Funcionais

### 6.1 Requisitos Principais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | 🟡 O sistema deve disponibilizar as categorias Curiosidades, Impostos e Como funciona no lançamento. | Must | O seletor da listagem e o cadastro de artigo oferecem exatamente essas 3 categorias. |
| RF-02 | 🟡 O sistema deve exigir que cada artigo publicado tenha exatamente 1 categoria válida. | Must | Artigo sem categoria ou com categoria fora da lista não é publicado; a validação aponta o campo categoria. |
| RF-03 | 🟡 O sistema deve exibir na listagem um seletor de categoria com a opção "Todas" e as 3 categorias. | Must | O seletor visível na home contém 4 opções: Todas, Curiosidades, Impostos e Como funciona; "Todas" vem selecionada ao abrir a home. |
| RF-04 | 🟡 O sistema deve, ao selecionar uma categoria, exibir apenas os thumbs dos artigos classificados nela, mantendo a paginação de 9 por página sobre a lista filtrada. | Must | Selecionar "Impostos" exibe apenas artigos de Impostos; com 10 artigos de Impostos, a lista filtrada tem 2 páginas. |
| RF-05 | 🟡 O sistema deve exibir o rótulo da categoria em cada thumb da listagem. | Must | Cada thumb exibe o nome da categoria do artigo como rótulo visível. |
| RF-06 | 🟡 O sistema deve voltar à lista completa quando o leitor selecionar a opção "Todas". | Must | Selecionar "Todas" restaura a listagem paginada de todos os artigos publicados. |
| RF-07 | 🟡 O sistema deve exibir um estado vazio específico quando a categoria selecionada não tiver artigos publicados. | Must | Selecionar uma categoria sem artigos publicados exibe "Nenhum artigo nesta categoria." sem paginação; o seletor permanece visível. |
| RF-08 | 🟡 O sistema deve permitir que o autor adicione novas categorias no fluxo de conteúdo sem alterar o seletor. | Should | Uma categoria nova cadastrada aparece no seletor e pode ser atribuída a artigos. |
| RF-09 | 🟡 O sistema deve refletir a categoria selecionada na URL da listagem e restaurá-la ao recarregar a página ou voltar do artigo. | Should | Abrir a URL da listagem com o parâmetro de categoria exibe o filtro selecionado e apenas os thumbs correspondentes. |

### 6.2 Fluxo Principal (Happy Path)

1. O leitor acessa a home e o seletor exibe "Todas" selecionado, com todos os thumbs paginados.
2. O leitor seleciona a categoria "Impostos" no seletor.
3. O sistema exibe apenas os thumbs de artigos classificados em "Impostos", com paginação de 9 por página sobre esse subconjunto.
4. O leitor seleciona "Todas" e o sistema volta a exibir todos os artigos publicados.

### 6.3 Fluxos Alternativos

**Fluxo Alternativo A — Categoria sem artigos:**
1. O leitor seleciona "Como funciona" quando não há artigos publicados nessa categoria.
2. O sistema exibe "Nenhum artigo nesta categoria." e oculta a paginação, mantendo o seletor visível.

**Fluxo Alternativo B — Mudança de categoria estando em página posterior:**
1. O leitor está na página 2 da lista filtrada.
2. O leitor seleciona outra categoria e o sistema exibe a página 1 do novo filtro.

**Fluxo Alternativo C — Retorno ao artigo com filtro:**
1. O leitor abre um artigo a partir da lista filtrada em "Impostos".
2. O leitor volta para a listagem e o sistema restaura "Impostos" como categoria selecionada.

---

## 7. Requisitos Não-Funcionais

| ID | Requisito | Valor alvo | Observação |
|----|-----------|-----------|------------|
| RNF-01 | Acessibilidade | 🟡 WCAG 2.1 AA | 🟡 Seletor com rótulo associado, acionável por teclado e com foco visível. |
| RNF-02 | Responsividade | 🟡 375px, 768px e 1280px | 🟡 Seletor e grade de thumbs utilizáveis nas três larguras, sem rolagem horizontal. |
| RNF-03 | Desempenho | 🟡 Lista atualizada em ≤ 1 s após a seleção | 🟡 Em 4G simulado e sobre páginas pré-renderizadas. |
| RNF-04 | Consistência | 🟡 100% das telas com o mesmo nome de categoria | 🟡 Seletor, rótulo do thumb e página do artigo usam o mesmo nome. |

## 8. Design e Interface

**Componentes afetados:** 🟡 seletor de categoria na listagem, card de thumb (rótulo de categoria), página do artigo (exibição da categoria).

**Comportamento esperado:** 🟡 O seletor fica acima da grade de thumbs, com as opções "Todas", "Curiosidades", "Impostos" e "Como funciona". Ao escolher uma opção, a grade e a paginação são atualizadas para refletir o filtro. O rótulo da categoria aparece em cada thumb.

**Estados da UI:**
- Estado vazio: 🟡 "Nenhum artigo nesta categoria." com filtro ativo; "Nenhum artigo publicado ainda." sem filtro e sem artigos publicados.
- Estado de carregamento: 🟡 a lista já é renderizada no documento; a troca de filtro atualiza a listagem sem indicador persistente.
- Estado de erro: 🟡 categoria inválida na URL é ignorada e o sistema exibe "Todas" sem mensagem de erro.
- Estado de sucesso: 🟡 apenas os thumbs da categoria selecionada, com paginação correspondente.

---

## 9. Modelo de Dados

```
Categoria {
  nome: texto (obrigatório, único) — Curiosidades | Impostos | Como funciona (lista inicial)
  slug: texto (obrigatório, único, kebab-case)
}

Artigo {
  categoria: referência obrigatória a Categoria (exatamente 1)
}
```

**Migrações necessárias:** 🟡 Não. Produto novo; artigos de exemplo do scaffold atual não fazem parte do acervo do blog.

---

## 10. Integrações e Dependências

| Dependência | Tipo | Impacto se indisponível |
|-------------|------|------------------------|
| 🟡 Spec `artigos` (campo categoria e página do artigo) | Obrigatória | 🟡 Sem o campo não há classificação para filtrar. |
| 🟡 Spec `listagem-e-paginacao` (grade e paginação) | Obrigatória | 🟡 O seletor filtra a grade e ajusta a paginação da listagem. |
| 🟡 Nenhuma API externa | — | 🟡 Filtro e categorias são resolvidos na própria geração do site. |

---

## 11. Edge Cases e Tratamento de Erros

| ID | Cenário | Trigger | Comportamento esperado |
|----|---------|---------|----------------------|
| EC-01 | 🟡 Categoria sem artigos publicados | Categoria selecionada com 0 artigos publicados | 🟡 Exibe "Nenhum artigo nesta categoria."; seletor permanece visível; paginação oculta. |
| EC-02 | 🟡 Filtro com mais de 9 artigos | 12 artigos publicados em "Impostos" | 🟡 Paginação sobre a lista filtrada: 9 thumbs na página 1 e 3 na página 2. |
| EC-03 | 🟡 Mudança de filtro em página posterior | Leitor na página 2 seleciona outra categoria | 🟡 Sistema exibe a página 1 do novo filtro. |
| EC-04 | 🟡 Categoria inválida na URL | Parâmetro de categoria desconhecido ou malformado | 🟡 Sistema ignora o parâmetro e exibe "Todas" (lista completa), sem erro visível. |
| EC-05 | 🟡 Artigo sem categoria | Dado legado com categoria ausente ou indisponível | 🟡 Artigo recebe o rótulo "Sem categoria", aparece em "Todas" e não aparece em filtros específicos; novos casos são bloqueados por RF-02. |
| EC-06 | 🟡 Categoria nova sem artigos | Autor adiciona categoria e ela ainda não tem artigos | 🟡 Categoria aparece no seletor; ao ser selecionada, cai no estado vazio de EC-01. |
| EC-07 | 🟡 Retorno do artigo com filtro na URL | Leitor volta à listagem com parâmetro de categoria válido | 🟡 A categoria aparece selecionada e a lista filtrada é exibida. |
| EC-08 | 🟡 Falha ao ler a categoria de um artigo | Referência de categoria indisponível na renderização | 🟡 Sistema trata o artigo como "Sem categoria" na exibição e mantém a página acessível. |

---

## 12. Segurança e Privacidade

- **Autenticação:** 🟡 Consulta pública, sem login.
- **Autorização:** 🟡 Somente o autor cria ou edita categorias e atribui categoria a artigos no fluxo de conteúdo do projeto.
- **Dados sensíveis:** 🟡 Categorias e filtro não coletam nem exibem dados pessoais.
- **Auditoria:** 🟡 Não se aplica a esta feature.

---

## 13. Plano de Rollout

- **Estratégia:** 🟡 Publicação junto com o MVP, com as 3 categorias iniciais e o seletor ativo na listagem.
- **Como reverter (rollback):** 🟡 Ocultar o seletor e exibir a lista completa ("Todas"); as categorias permanecem atribuídas aos artigos.
- **Monitoramento pós-deploy:** 🟡 Conferir os filtros das 3 categorias, o estado vazio e a paginação filtrada nas primeiras 48 h.

---

## 14. Open Questions

| # | Pergunta | Impacto | Dono | Prazo |
|---|---------|---------|------|-------|
| OQ-01 | 🟡 Quais categorias poderão ser adicionadas depois das 3 iniciais e quem aprova? | Baixo | Natan | depois do MVP |
| OQ-02 | 🟡 Categoria deve ter cor ou ícone próprio no seletor e nos thumbs? | Baixo | Natan | antes da implementação |
| OQ-03 | 🟡 O comportamento de filtro deve considerar o histórico do navegador (voltar/avançar entre filtros)? | Baixo | Natan | antes da implementação |

---

## 15. Decisões Tomadas (Decision Log)

| Decisão | Alternativas consideradas | Racional |
|---------|--------------------------|---------|
| 🟡 Categorias iniciais: Curiosidades, Impostos e Como funciona | Lista maior já no lançamento | 🟡 Resposta de Natan na entrevista por componente. |
| 🟡 Seletor na listagem filtrando thumbs | Página própria por categoria | 🟡 Decisão de Natan no PRD. |
| 🟡 Cada artigo pertence a exatamente 1 categoria | Múltiplas categorias ou tags | 🟡 Mantém o seletor e a classificação sem ambiguidade. |
| 🟡 Novas categorias adicionadas pelo autor no fluxo de conteúdo | Categorias criadas pelo visitante | 🟡 O visitante apenas consulta; o autor administra o conteúdo. |

---

## Apêndice

### Referências
- `_reversa_sdd/prd.md`
- `_reversa_sdd/personas.md`
- `_reversa_sdd/sdd/artigos.md`
- `_reversa_sdd/sdd/listagem-e-paginacao.md`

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
**Pontos fortes:** seções 1 a 6 preenchidas; 9 requisitos RF numerados; 4 non-goals; fluxo principal com passos; métricas numéricas; open questions sinalizadas; 8 edge cases (EC-01 a EC-08) com comportamento definido e falha externa coberta.


