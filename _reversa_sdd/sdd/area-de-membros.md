# Spec: Área de Membros (Apoio ao Site)

**Versão:** 1.0
**Status:** Rascunho
**Autor:** reversa-spec-sdd
**Data:** 2026-12-18
**Reviewers:** N/A

---

## 1. Resumo

🟡 Página própria do blog para o leitor apoiar o projeto com a chamada "Seja membro e me pague um café", com um botão que leva a uma plataforma externa de pagamento ou doação. Sem login, sem cadastro e sem benefícios de membro. Existe para permitir apoio voluntário ao site.

---

## 2. Contexto e Motivação

**Problema:** 🟡 O blog precisa de um caminho para o leitor apoiar o site; o PRD inclui a área de membros sem benefícios, apenas como apoio ("Seja membro e me pague um café").

**Evidências:** 🟡 PRD seção 4 (área de membros com propósito de apoio ao site, sem benefícios) e seção 5 (não-objetivo: sem benefícios para membros). Respostas de Natan na entrevista por componente: página própria com link de apoio, sem cadastro ou login.

**Por que agora:** 🟡 Faz parte do MVP junto com o AdSense como forma de sustentar o blog.

---

## 3. Goals (Objetivos)

- [ ] 🟡 G-01: Página de apoio acessível pela navegação do site, explicando que o apoio é voluntário e sem benefícios de membro.
- [ ] 🟡 G-02: 100% dos cliques no botão de apoio levam à plataforma externa configurada, em nova aba e com `rel="noopener noreferrer"`.
- [ ] 🟡 G-03: Nenhum cadastro, login ou dado pessoal é solicitado no blog para apoiar (0 campos de dados pessoais na página).

**Métricas de sucesso:**

| Métrica | Baseline atual | Target | Prazo |
|---------|---------------|--------|-------|
| Páginas públicas com link para a página de apoio | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Cliques no botão de apoio que alcançam a plataforma externa | 🟡 não medido | 🟡 ≥ 99% | 🟡 3 meses |
| Campos de dados pessoais na página de apoio | 🟡 0 | 🟡 0 | 🟡 3 meses |
| Receita de apoio recebida | 🟡 R$ 0 | 🟡 INDEFINIDO (meta não definida no PRD) | 🟡 ao longo dos meses |

---

## 4. Non-Goals (Fora do Escopo)

- NG-01: 🟡 Login, cadastro ou conta de membro no blog.
- NG-02: 🟡 Benefícios, conteúdo exclusivo ou recompensas para quem apoia.
- NG-03: 🟡 Processar pagamentos dentro do blog: o pagamento ocorre na plataforma externa.
- NG-04: 🟡 Emitir recibo, nota fiscal ou gerenciar assinaturas recorrentes pelo blog.

---

## 5. Usuários e Personas

**Usuário primário:** 🟡 Trabalhador comum (persona de `_reversa_sdd/personas.md`), que deseja apoiar o site depois de ler conteúdos úteis.

**Usuário secundário:** 🟡 Autor do blog, que configura a URL da plataforma de apoio.

**Jornada atual (sem a feature):** 🟡 O leitor não tem canal para apoiar financeiramente o projeto.

**Jornada futura (com a feature):** 🟡 O leitor clica em "Seja membro e me pague um café" no cabeçalho, abre a página de apoio, lê que o apoio é voluntário e sem benefícios e clica no botão que abre a plataforma externa.

---

## 6. Requisitos Funcionais

### 6.1 Requisitos Principais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | 🟡 O sistema deve disponibilizar uma página de apoio própria com o título "Seja membro e me pague um café". | Must | A URL da página retorna HTTP 200 e exibe o título como h1. |
| RF-02 | 🟡 O sistema deve explicar na página de apoio que o apoio é voluntário, que não há benefícios de membro e que o valor apoia o site. | Must | O texto visível contém as três informações. |
| RF-03 | 🟡 O sistema deve exibir na página de apoio um botão que abre a plataforma externa de apoio em nova aba com `rel="noopener noreferrer"`. | Must | O botão é um link `<a>` com `href` para a URL configurada, `target="_blank"` e `rel` contendo `noopener` e `noreferrer`. |
| RF-04 | 🟡 O sistema deve exibir um link "Seja membro e me pague um café" na navegação principal (cabeçalho) de todas as páginas públicas. | Must | O link está presente no cabeçalho da home, do artigo e da própria página de apoio e aponta para a página de apoio. |
| RF-05 | 🟡 O sistema não deve solicitar cadastro, login nem dados pessoais na página de apoio. | Must | A página não contém campos de formulário, campos de senha nem botões de login. |
| RF-06 | 🟡 O sistema deve informar na página de apoio que o pagamento é processado pela plataforma externa, fora do blog. | Should | Texto visível informa que a transação ocorre na plataforma externa. |
| RF-07 | 🟡 O sistema deve manter a página de apoio acessível com um aviso e sem link quebrado quando a URL da plataforma não estiver configurada. | Should | Sem URL configurada, a página retorna HTTP 200, exibe "O apoio estará disponível em breve." e não renderiza botão de link. |
| RF-08 | 🟡 O sistema deve permitir que o autor altere a URL da plataforma externa por configuração, sem alterar o código da página. | Should | Alterar a configuração atualiza o destino do botão na publicação seguinte do site. |
| RF-09 | 🟡 O sistema não deve exibir bloco de anúncio na página de apoio nem posicionar o botão de apoio como estímulo a cliques em anúncios. | Must | A página de apoio não contém contêiner nem script do AdSense; o botão de apoio é um link para a plataforma externa e não há texto que peça cliques em anúncios. |

### 6.2 Fluxo Principal (Happy Path)

1. O leitor navega pelo blog e encontra o link "Seja membro e me pague um café" no cabeçalho.
2. O leitor seleciona o link e o sistema abre a página de apoio.
3. A página explica o apoio voluntário sem benefícios e exibe o botão de apoio.
4. O leitor clica no botão e o sistema abre a plataforma externa em nova aba, mantendo o blog aberto.
5. O leitor conclui o apoio na plataforma externa, fora do escopo do blog.

### 6.3 Fluxos Alternativos

**Fluxo Alternativo A — URL da plataforma não configurada:**
1. O leitor abre a página de apoio.
2. O sistema exibe a página com o aviso "O apoio estará disponível em breve." e sem botão de link.

**Fluxo Alternativo B — Acesso direto à página de apoio:**
1. O leitor digita a URL da página de apoio no navegador.
2. A página renderiza normalmente com título, explicação e botão de apoio.

**Fluxo Alternativo C — Plataforma externa fora do ar:**
1. O leitor clica no botão de apoio e a nova aba não carrega a plataforma.
2. O blog continua aberto e funcional na aba original; o leitor pode fechar a nova aba e seguir navegando.

---

## 7. Requisitos Não-Funcionais

| ID | Requisito | Valor alvo | Observação |
|----|-----------|-----------|------------|
| RNF-01 | Acessibilidade | 🟡 WCAG 2.1 AA | 🟡 Um único h1, botão como link `<a>` acionável por teclado com foco visível e contraste adequado. |
| RNF-02 | Desempenho | 🟡 LCP ≤ 2,5 s em 4G simulado | 🟡 Página de apoio pré-renderizada. |
| RNF-03 | Responsividade | 🟡 375px, 768px e 1280px | 🟡 Sem rolagem horizontal nas três larguras. |
| RNF-04 | Segurança | 🟡 100% dos links externos com HTTPS e `rel="noopener noreferrer"` | 🟡 URL vinda apenas da configuração do projeto. |
| RNF-05 | Confiabilidade | 🟡 Página retorna HTTP 200 mesmo com a plataforma externa indisponível | 🟡 O blog não depende da plataforma para renderizar. |

## 8. Design e Interface

**Componentes afetados:** 🟡 página de apoio, cabeçalho do site (link de navegação).

**Comportamento esperado:** 🟡 Página com título "Seja membro e me pague um café", texto curto sobre apoio voluntário e sem benefícios, botão de apoio destacado e aviso de que o pagamento ocorre na plataforma externa. O link da página de apoio aparece no cabeçalho de todas as páginas públicas.

**Estados da UI:**
- Estado vazio: 🟡 não se aplica; página de conteúdo fixo.
- Estado de carregamento: 🟡 página pré-renderizada exibe o conteúdo completo ao carregar.
- Estado de erro: 🟡 URL da plataforma não configurada: aviso "O apoio estará disponível em breve." e botão não renderizado como link.
- Estado de sucesso: 🟡 leitor é levado à plataforma externa em nova aba.

---

## 9. Modelo de Dados

🟡 Nenhuma entidade persistida no blog. Apenas uma configuração de apoio:

```
ConfiguracaoApoio {
  url_plataforma: url https (opcional; vazia = aviso de apoio indisponível)
}
```

**Migrações necessárias:** 🟡 Não.

---

## 10. Integrações e Dependências

| Dependência | Tipo | Impacto se indisponível |
|-------------|------|------------------------|
| 🟡 Plataforma externa de apoio ou pagamento (a definir — OQ-01) | Obrigatória para concluir o apoio | 🟡 A página continua carregando; se a URL não estiver configurada, exibe o aviso de RF-07. Nenhum pagamento é processado no blog. |
| 🟡 Configuração `url_plataforma` | Obrigatória para exibir o botão | 🟡 Botão não é renderizado; aviso exibido no lugar. |
| 🟡 Nenhuma integração de API com a plataforma | — | 🟡 O blog apenas redireciona por link. |

---

## 11. Edge Cases e Tratamento de Erros

| ID | Cenário | Trigger | Comportamento esperado |
|----|---------|---------|----------------------|
| EC-01 | 🟡 URL da plataforma não configurada | Configuração vazia | 🟡 Página exibe "O apoio estará disponível em breve."; botão não é renderizado como link; HTTP 200. |
| EC-02 | 🟡 URL da plataforma inválida | Valor fora do formato `https://...` | 🟡 Sistema não renderiza o botão como link e exibe o aviso; a página permanece acessível e o erro é apontado na validação de configuração do projeto. |
| EC-03 | 🟡 Plataforma externa indisponível | Leitor clica no botão e a plataforma não responde ou dá timeout | 🟡 O blog não é afetado; o erro ocorre na nova aba; o leitor pode fechar a nova aba e continuar no blog. |
| EC-04 | 🟡 Acesso direto à página de apoio | Leitor digita a URL no navegador | 🟡 Página renderiza normalmente com título, explicação e botão. |
| EC-05 | 🟡 Acionamento por teclado | Leitor usa Tab e Enter no link de apoio | 🟡 O link recebe foco visível e abre a plataforma em nova aba. |
| EC-06 | 🟡 Navegador bloqueia nova aba | Configuração do navegador impede `target="_blank"` | 🟡 O link é um `<a href>` padrão; a plataforma abre na aba atual ou em nova aba, sem erro no blog. |
| EC-07 | 🟡 Link da plataforma retorna erro | URL configurada responde HTTP 404 ou 500 na plataforma | 🟡 O erro ocorre fora do blog; o blog permanece funcional e a URL deve ser corrigida na configuração pelo autor. |

---

## 12. Segurança e Privacidade

- **Autenticação:** 🟡 Página pública, sem login.
- **Autorização:** 🟡 Somente o autor configura a URL da plataforma no projeto.
- **Dados sensíveis:** 🟡 O blog não coleta, não processa e não armazena dados de pagamento ou dados pessoais; a transação ocorre integralmente na plataforma externa, que é a responsável pelos dados de pagamento. A Política de Privacidade informa que o pagamento ocorre fora do blog e que o titular deve consultar a política da plataforma.
- **Auditoria:** 🟡 Nenhum registro de pagamento no blog.

---

## 13. Plano de Rollout

- **Estratégia:** 🟡 Publicar a página de apoio antes da configuração da plataforma (exibe o aviso) e ativar o botão ao configurar a URL. O link no cabeçalho pode ser ocultado por configuração até a plataforma estar pronta.
- **Como reverter (rollback):** 🟡 Remover a URL da configuração (botão deixa de ser renderizado) ou ocultar o link do cabeçalho.
- **Monitoramento pós-deploy:** 🟡 Conferir o clique no botão, o aviso de URL não configurada e relatos de link quebrado nas primeiras 48 h.

---

## 14. Open Questions

| # | Pergunta | Impacto | Dono | Prazo |
|---|---------|---------|------|-------|
| OQ-01 | 🟡 Qual plataforma externa de apoio será usada (Buy Me a Coffee, Ko-fi, PIX, outra) e qual a URL? | Alto | Natan | antes da implementação |
| OQ-02 | 🟡 O link de apoio deve aparecer apenas no cabeçalho, ou também no rodapé e ao final dos artigos? | Médio | Natan | antes da implementação |
| OQ-03 | 🟡 Existe meta de receita de apoio para os 3 primeiros meses? O PRD não definiu valor. | Médio | Natan | antes do lançamento |
| OQ-04 | 🟡 O texto da página de apoio precisa de revisão jurídica ou de LGPD (tratamento de dados pela plataforma externa)? | Médio | Natan | antes da implementação |

---

## 15. Decisões Tomadas (Decision Log)

| Decisão | Alternativas consideradas | Racional |
|---------|--------------------------|---------|
| 🟡 Página própria de apoio com link para plataforma externa | Link externo direto ou checkout próprio | 🟡 Resposta de Natan na entrevista por componente. |
| 🟡 Sem login, sem cadastro e sem benefícios de membro | Área de membros com conta e benefícios | 🟡 PRD e resposta de Natan: apoio apenas ao site ("Seja membro e me pague um café"). |
| 🟡 Pagamento processado apenas na plataforma externa | Checkout embutido no blog | 🟡 Menor escopo no MVP e nenhum dado de pagamento no blog. |
| 🟡 Botão abre a plataforma em nova aba com `rel="noopener noreferrer"` | Mesma aba | 🟡 Mantém o blog aberto e segue a regra do projeto para links externos. |
| 🟡 Página de apoio sem anúncios (RF-09) | Exibir AdSense na página de apoio | 🟡 Mantém o apoio separado dos anúncios e atende às Políticas do Programa AdSense. |

---

## Apêndice

### Referências
- `_reversa_sdd/prd.md`
- `_reversa_sdd/personas.md`
- Lei 13.709/2018 (LGPD): https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- Políticas do Programa AdSense: https://support.google.com/adsense/answer/48182

### Histórico de Revisões
| Versão | Data | Autor | Mudanças |
|--------|------|-------|---------|
| 1.0 | 2026-12-18 | reversa-spec-sdd | Criação inicial |
| 1.1 | 2026-12-18 | reversa-compliance | Conformidade com LGPD e AdSense (RF-09, página de apoio sem anúncios e responsabilidade da plataforma externa). |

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
**Pontos fortes:** seções 1 a 6 preenchidas; requisitos RF-01 a RF-09 numerados; 4 non-goals; fluxo principal com passos; métricas numéricas; open questions sinalizadas (OQ-01 a OQ-04); 7 edge cases (EC-01 a EC-07) com comportamento definido e falha externa coberta.


