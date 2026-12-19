# Spec: Artigos

**Versão:** 1.0
**Status:** Rascunho
**Autor:** reversa-spec-sdd
**Data:** 2026-12-18
**Reviewers:** N/A

---

## 1. Resumo

🟡 Página própria de cada artigo publicado no blog, aberta na mesma aba a partir do thumb da listagem. Exibe título, conteúdo completo, data de publicação e categoria, com caminho de volta para a home. Existe para que o leitor consuma o conteúdo completo em uma página dedicada, dentro de um site multi-página.

---

## 2. Contexto e Motivação

**Problema:** 🟡 O PRD define que o blog é multi-página e que os artigos não podem existir apenas como texto dentro da home. O leitor precisa de uma página dedicada para ler o conteúdo completo, com endereço próprio, e de um caminho claro de volta à listagem.

**Evidências:** 🟡 PRD seção 4 (site multi-página; cada artigo abre em página própria na mesma aba) e seção 9 (critério de aceite: clicar em um thumb abre a página do artigo na mesma aba e permite voltar à listagem). Decisão registrada por Natan durante a montagem do PRD.

**Por que agora:** 🟡 Os artigos são o núcleo do blog de finanças e a primeira funcionalidade necessária para o MVP. Sem a página do artigo não há onde ler o conteúdo que a home lista como thumbs.

---

## 3. Goals (Objetivos)

- [ ] 🟡 G-01: Todo artigo publicado fica acessível em URL própria, com status HTTP 200, aberto na mesma aba.
- [ ] 🟡 G-02: A página do artigo exibe título, conteúdo completo, data de publicação e categoria.
- [ ] 🟡 G-03: A página do artigo oferece um link visível de volta para a listagem (home).

**Métricas de sucesso:**

| Métrica | Baseline atual | Target | Prazo |
|---------|---------------|--------|-------|
| Artigos publicados com página própria acessível (HTTP 200) | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Artigos publicados com categoria exibida na página | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Cliques em thumbs que abrem a página do artigo na mesma aba | 🟡 não medido | 🟡 100% | 🟡 3 meses |

---

## 4. Non-Goals (Fora do Escopo)

- NG-01: 🟡 Abrir o artigo em nova aba ou janela (`target="_blank"`): Natan decidiu que o artigo abre na mesma aba.
- NG-02: 🟡 Comentários, curtidas ou qualquer interação social dentro da página do artigo.
- NG-03: 🟡 Edição ou publicação de artigos pelo leitor: a escrita é feita pelo autor no fluxo de conteúdo do projeto.
- NG-04: 🟡 Listagem, paginação e seletor de categoria: pertencem às specs `listagem-e-paginacao` e `categorias`.

---

## 5. Usuários e Personas

**Usuário primário:** 🟡 Trabalhador comum (persona de `_reversa_sdd/personas.md`), leitor iniciante em finanças que busca explicações simples e costuma ler pelo celular em deslocamento.

**Usuário secundário:** 🟡 Autor do blog, que publica e mantém os artigos no fluxo de conteúdo do projeto.

**Jornada atual (sem a feature):** 🟡 O leitor não tem onde ler o artigo completo; o conteúdo não existe em página própria.

**Jornada futura (com a feature):** 🟡 O leitor vê os thumbs na home, clica em um thumb, lê o artigo na página própria na mesma aba e usa o link de volta para retornar à listagem.

---

## 6. Requisitos Funcionais

### 6.1 Requisitos Principais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | 🟡 O sistema deve gerar uma página própria para cada artigo publicado, acessível por URL única. | Must | Requisição à URL do artigo retorna HTTP 200 e exibe o conteúdo completo do artigo. |
| RF-02 | 🟡 O sistema deve abrir a página do artigo na mesma aba quando o leitor seleciona o thumb na listagem. | Must | Clique no thumb navega para a URL do artigo na aba atual, sem `target="_blank"`. |
| RF-03 | 🟡 O sistema deve exibir na página do artigo o título, o conteúdo completo, a data de publicação e a categoria do artigo. | Must | A página renderizada contém um título principal (h1), o corpo completo do artigo, a data de publicação e o nome da categoria visíveis. |
| RF-04 | 🟡 O sistema deve exibir a imagem de capa do artigo quando ela existir. | Should | Com imagem cadastrada, a imagem é exibida com texto alternativo; sem imagem, o bloco não é renderizado e não aparece imagem quebrada. |
| RF-05 | 🟡 O sistema deve exibir na página do artigo um link visível para a home (listagem de artigos). | Must | Link presente no conteúdo da página, acionável por teclado, aponta para a home e leva o leitor à listagem. |
| RF-06 | 🟡 O sistema deve retornar status HTTP 404 com uma página de não encontrado para URL de artigo inexistente. | Must | Acesso a URL de artigo não cadastrada retorna HTTP 404, exibe mensagem de artigo não encontrado e oferece link para a home. |
| RF-07 | 🟡 O sistema deve usar o título do artigo como único título principal da página (h1) e incluí-lo no título da aba do navegador. | Should | O documento tem exatamente um h1 igual ao título do artigo; a tag `title` contém o título do artigo. |
| RF-08 | 🟡 O sistema deve exibir o resumo do artigo como meta descrição da página. | Should | A meta tag `description` contém o resumo cadastrado para o artigo. |

### 6.2 Fluxo Principal (Happy Path)

1. O leitor está na home e vê o thumb de um artigo.
2. O leitor clica no thumb e o sistema navega para a URL do artigo na mesma aba.
3. O sistema renderiza a página do artigo com título, data, categoria, imagem de capa e conteúdo completo.
4. O leitor lê o artigo até o fim.
5. O leitor seleciona o link de volta para a home e o sistema exibe a listagem novamente.

### 6.3 Fluxos Alternativos

**Fluxo Alternativo A — Artigo inexistente:**
1. O leitor acessa uma URL de artigo que não existe.
2. O sistema responde HTTP 404 e exibe a página de não encontrado com link para a home.

**Fluxo Alternativo B — Artigo sem imagem de capa:**
1. O autor publica um artigo sem imagem de capa.
2. O sistema renderiza a página do artigo sem bloco de imagem e sem ícone de imagem quebrada.

**Fluxo Alternativo C — Artigo sem categoria:**
1. Um artigo legado é publicado sem categoria.
2. O sistema exibe o rótulo "Sem categoria" e mantém a página acessível.

---

## 7. Requisitos Não-Funcionais

| ID | Requisito | Valor alvo | Observação |
|----|-----------|-----------|------------|
| RNF-01 | Acessibilidade | 🟡 WCAG 2.1 AA | 🟡 Estrutura semântica com `article`, `h1` único, navegação por teclado e foco visível. |
| RNF-02 | Desempenho | 🟡 LCP ≤ 2,5 s em 4G simulado | 🟡 Conteúdo principal do artigo exibido dentro do alvo. |
| RNF-03 | Responsividade | 🟡 375px, 768px e 1280px | 🟡 Leitura em coluna única, sem rolagem horizontal. |
| RNF-04 | SEO básico | 🟡 100% dos artigos com `title` e meta descrição | 🟡 Ver RF-07 e RF-08. |

## 8. Design e Interface

**Componentes afetados:** 🟡 página do artigo, thumb da listagem (link), cabeçalho e rodapé já existentes.

**Comportamento esperado:** 🟡 Conteúdo em coluna única: título no topo, seguido de data de publicação e categoria, imagem de capa quando existir, corpo do artigo e link de volta para a home. Elementos são acionáveis por teclado.

**Estados da UI:**
- Estado vazio: 🟡 não se aplica; artigo publicado sempre tem título, resumo, categoria e conteúdo.
- Estado de carregamento: 🟡 páginas pré-renderizadas exibem o documento completo ao carregar, sem indicador adicional.
- Estado de erro: 🟡 página 404 com mensagem "Artigo não encontrado" e link para a home.
- Estado de sucesso: 🟡 artigo exibido com título, conteúdo, data, categoria e link de volta.

---

## 9. Modelo de Dados

🟡 Entidade de conteúdo `Artigo`, usada por esta spec e pela listagem:

```
Artigo {
  slug: texto (obrigatório, único, gerado a partir do título)
  titulo: texto (obrigatório)
  resumo: texto (obrigatório, usado no thumb e na meta descrição)
  conteudo: markdown ou MDX (obrigatório)
  categoria: referência a Categoria (obrigatória — ver spec categorias)
  data_publicacao: data (obrigatória)
  imagem_capa: imagem (opcional)
  imagem_capa_alt: texto (obrigatório quando imagem_capa existir)
  rascunho: booleano (padrão verdadeiro; rascunho não gera página pública)
}
```

**Migrações necessárias:** 🟡 Não. Produto novo; os artigos de exemplo do scaffold atual não fazem parte do conteúdo do blog.

---

## 10. Integrações e Dependências

| Dependência | Tipo | Impacto se indisponível |
|-------------|------|------------------------|
| 🟡 Spec `categorias` (campo categoria) | Obrigatória | 🟡 Sem categoria o artigo não atende RF-03; ver EC-04. |
| 🟡 Google Analytics (spec `google-analytics`) | Opcional | 🟡 A página continua legível; a medição de tempo de leitura não ocorre. |
| 🟡 Google AdSense (spec `google-adsense`) | Opcional | 🟡 A página continua legível; anúncios não aparecem. |
| 🟡 Scripts e imagens externas | Opcional | 🟡 Ver EC-05 e EC-06: conteúdo permanece legível e o layout não quebra. |

---

## 11. Edge Cases e Tratamento de Erros

| ID | Cenário | Trigger | Comportamento esperado |
|----|---------|---------|----------------------|
| EC-01 | 🟡 Artigo inexistente | URL de artigo não cadastrada | 🟡 HTTP 404 com página de não encontrado e link para a home. |
| EC-02 | 🟡 Artigo em rascunho | Acesso à URL de artigo marcado como rascunho | 🟡 HTTP 404; o conteúdo não é exposto. |
| EC-03 | 🟡 Artigo sem imagem de capa | `imagem_capa` ausente | 🟡 Página renderiza sem bloco de imagem e sem imagem quebrada. |
| EC-04 | 🟡 Artigo sem categoria | Categoria não informada em dado legado | 🟡 Exibe o rótulo "Sem categoria"; artigo continua acessível. |
| EC-05 | 🟡 Falha de script externo | Script do Analytics/AdSense bloqueado, indisponível ou timeout | 🟡 Conteúdo do artigo permanece legível e interativo; nenhum erro visível ao leitor. |
| EC-06 | 🟡 Imagem indisponível | Imagem do artigo fora do ar | 🟡 Texto alternativo (`alt`) é exibido; o layout não quebra. |
| EC-07 | 🟡 Título com caracteres especiais | Título contém acentos, aspas ou barras | 🟡 O slug é normalizado e a URL é válida; o título é exibido sem alteração. |

---

## 12. Segurança e Privacidade

- **Autenticação:** 🟡 Leitura pública, sem login.
- **Autorização:** 🟡 Escrita e publicação restritas ao autor no fluxo de conteúdo do projeto; não há edição pelo site público.
- **Dados sensíveis:** 🟡 A página do artigo não coleta nem exibe dados pessoais.
- **Auditoria:** 🟡 Não se aplica a esta feature.

---

## 13. Plano de Rollout

- **Estratégia:** 🟡 Publicação junto com o MVP: os primeiros artigos vão ao ar com suas páginas próprias e o link de volta ativo.
- **Como reverter (rollback):** 🟡 Marcar o artigo como rascunho para retirá-lo do ar; em caso de problema na rota, restaurar a versão anterior da página no repositório.
- **Monitoramento pós-deploy:** 🟡 Conferir status 200/404 das URLs, ausência de erros no console e funcionamento do link de volta nas primeiras 48 h.

---

## 14. Open Questions

| # | Pergunta | Impacto | Dono | Prazo |
|---|---------|---------|------|-------|
| OQ-01 | 🟡 Qual stack/gerador será usado? O PRD deixou a stack técnica indefinida; o projeto contém scaffold Astro a confirmar no ciclo forward. | Alto | Natan | antes do planejamento do forward |
| OQ-02 | 🟡 Quais metadados editoriais são obrigatórios além de título, resumo, conteúdo, categoria e data (ex.: autor, tempo estimado de leitura)? | Médio | Natan | antes da implementação |
| OQ-03 | 🟡 Quais posições de anúncio e de formulário de newsletter a página do artigo deve reservar? | Médio | Natan | antes da implementação |

---

## 15. Decisões Tomadas (Decision Log)

| Decisão | Alternativas consideradas | Racional |
|---------|--------------------------|---------|
| 🟡 Artigo abre em página própria na mesma aba | Nova aba (`target="_blank"`) ou modal em one-page | 🟡 Decisão de Natan no PRD: site multi-página, sem nova janela. |
| 🟡 Categoria exibida como rótulo na página do artigo | Filtro por categoria dentro da página do artigo | 🟡 O filtro fica na listagem (spec `categorias`). |
| 🟡 Link visível de volta para a home | Depender apenas do botão Voltar do navegador | 🟡 Orienta o leitor e melhora a navegação por teclado. |

---

## Apêndice

### Referências
- `_reversa_sdd/prd.md`
- `_reversa_sdd/personas.md`
- `_reversa_sdd/ideation.md`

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
**Pontos fortes:** seções 1 a 6 preenchidas; 8 requisitos RF numerados; 4 non-goals; fluxo principal com passos; métricas numéricas; open questions sinalizadas (OQ-01 a OQ-03); 7 edge cases (EC-01 a EC-07) com comportamento definido e falha externa coberta.


