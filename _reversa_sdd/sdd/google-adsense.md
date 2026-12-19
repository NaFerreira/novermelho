# Spec: Google AdSense

**Versão:** 1.0
**Status:** Rascunho
**Autor:** reversa-spec-sdd
**Data:** 2026-12-18
**Reviewers:** N/A

---

## 1. Resumo

🟡 Integração com o Google AdSense para exibir anúncios na home e na página do artigo e gerar remuneração para o blog. Existe para cumprir a dependência de monetização definida no PRD.

---

## 2. Contexto e Motivação

**Problema:** 🟡 O PRD define a remuneração via Google AdSense como forma de sustentar o blog ao longo dos meses; sem a integração não há exibição de anúncios.

**Evidências:** 🟡 PRD seção 3 (remuneração via Google AdSense), seção 7 (dependência externa) e respostas de Natan na cobertura e na entrevista por componente: AdSense confirmado, anúncios na página do artigo e na home.

**Por que agora:** 🟡 A monetização faz parte do MVP junto com o conteúdo, a newsletter e o Google Analytics.

---

## 3. Goals (Objetivos)

- [ ] 🟡 G-01: A home e a página do artigo exibem posições de anúncio do Google AdSense quando o identificador de publicador estiver configurado.
- [ ] 🟡 G-02: 100% das páginas com anúncios carregam o conteúdo sem bloqueio e sem erro visível quando o AdSense falha ou está bloqueado.
- [ ] 🟡 G-03: O blog não exibe anúncios em páginas de erro 404 nem em estados vazios sem conteúdo, todo bloco tem o rótulo "Publicidade" e nenhuma posição de anúncio sobrepõe controles interativos em telas de 375px.

**Métricas de sucesso:**

| Métrica | Baseline atual | Target | Prazo |
|---------|---------------|--------|-------|
| Páginas previstas (home e artigo) com posição de anúncio | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Sobreposição de anúncio sobre controles em 375px | 🟡 não medido | 🟡 0 px | 🟡 3 meses |
| Páginas com anúncios que bloqueiam o conteúdo | 🟡 não medido | 🟡 0% | 🟡 3 meses |
| Blocos de anúncio com rótulo "Publicidade" e separados do conteúdo | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Páginas sem conteúdo editorial (404 ou estados vazios) com anúncio | 🟡 0% | 🟡 0% | 🟡 3 meses |
| Receita mensal via AdSense | 🟡 R$ 0 | 🟡 INDEFINIDO (meta não definida no PRD) | 🟡 ao longo dos meses |

---

## 4. Non-Goals (Fora do Escopo)

- NG-01: 🟡 Processar pagamentos ou receber a receita do AdSense no próprio blog.
- NG-02: 🟡 Exibir anúncios em páginas de erro 404.
- NG-03: 🟡 Criar ou gerenciar campanhas de anúncio próprias: o inventário é do Google AdSense.
- NG-04: 🟡 Integrar outras redes de anúncio além do Google AdSense.

---

## 5. Usuários e Personas

**Usuário primário:** 🟡 Autor do blog (Natan), que configura a conta AdSense e acompanha a receita.

**Usuário secundário:** 🟡 Leitor do blog (Trabalhador comum), que visualiza os anúncios sem prejuízo da leitura e da navegação.

**Jornada atual (sem a feature):** 🟡 O blog não exibe anúncios e não gera receita.

**Jornada futura (com a feature):** 🟡 O autor configura o identificador do AdSense aprovado; o leitor abre a home ou um artigo; o sistema exibe os espaços de anúncio sem deslocar o conteúdo; o Google contabiliza impressões e cliques.

---

## 6. Requisitos Funcionais

### 6.1 Requisitos Principais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | 🟡 O sistema deve carregar o script do Google AdSense no blog com o identificador de publicador configurado. | Must | O script do AdSense está presente no HTML das páginas com anúncios e há requisições ao domínio do Google durante os testes. |
| RF-02 | 🟡 O sistema deve exibir uma posição de anúncio na página do artigo. | Must | A página do artigo contém o bloco de anúncio na posição definida abaixo do conteúdo do artigo. |
| RF-03 | 🟡 O sistema deve exibir uma posição de anúncio na home (listagem de artigos). | Must | A home contém o bloco de anúncio na posição definida abaixo da barra de paginação. |
| RF-04 | 🟡 O sistema não deve exibir anúncios quando o identificador de publicador não estiver configurado. | Must | Com configuração vazia ou inválida, nenhum bloco de anúncio nem script do AdSense é renderizado; a página funciona normalmente. |
| RF-05 | 🟡 O sistema deve reservar espaço com altura mínima para o anúncio de modo a evitar deslocamento do conteúdo ao carregar. | Should | A posição tem altura reservada de 250 px no desktop e 100 px no mobile; o conteúdo não se desloca ao carregar o anúncio. |
| RF-06 | 🟡 O sistema deve recolher os espaços de anúncio que não forem preenchidos, sem deixar área vazia evidente. | Should | Quando o AdSense não preenche o espaço, o bloco é recolhido e o conteúdo se ajusta. |
| RF-07 | 🟡 O sistema deve tratar bloqueio, indisponibilidade ou falha do script do AdSense sem interromper a leitura nem exibir erros visíveis ao leitor. | Must | Com bloqueador ou falha do Google, home e artigo renderizam normalmente e as áreas de anúncio são recolhidas. |
| RF-08 | 🟡 O sistema não deve exibir anúncios em páginas de erro 404. | Must | A página 404 não contém bloco de anúncio nem script do AdSense. |
| RF-09 | 🟡 O sistema deve condicionar o carregamento do AdSense ao consentimento do leitor: o aviso de cookies deve ter botões "Aceitar" e "Recusar" de igual destaque, sem opção pré-marcada, e um link "Preferências de cookies" deve permitir alterar ou revogar a escolha. | Must | Sem aceite, nenhuma requisição ao domínio do Google AdSense é feita; após "Recusar" ou revogar, nenhum script do AdSense é carregado e a escolha pode ser refeita pelo link. |
| RF-10 | 🟡 O sistema deve manter os espaços de anúncio fora do caminho dos controles interativos (botão de newsletter, paginação e link de volta para a home). | Must | Em 375px, 768px e 1280px, nenhum anúncio cobre ou desloca os controles interativos; o teste de clique confirma que eles respondem. |
| RF-11 | 🟡 O sistema não deve exibir anúncios em estados vazios sem conteúdo editorial (nenhum artigo publicado ou categoria sem artigos) nem em páginas sem conteúdo. | Must | Home sem artigos publicados e home com filtro de categoria sem resultados não renderizam bloco nem script do AdSense; a página 404 segue RF-08. |
| RF-12 | 🟡 O sistema deve manter uma página de Política de Privacidade com os avisos obrigatórios do AdSense: uso de cookies por terceiros, incluindo o Google, para veicular anúncios com base em visitas anteriores ao site ou a outros sites; uso de cookies pelo Google e parceiros com base nessas visitas; como desativar publicidade personalizada em google.com/settings/ads e aboutads.info; link para a página "Como o Google usa informações de sites ou apps que usam nossos serviços". | Must | A Política de Privacidade acessível no rodapé contém os quatro avisos e os links; o link para a página do Google abre em nova aba com `rel="noopener noreferrer"`. |
| RF-13 | 🟡 O sistema deve exibir todo bloco de anúncio com rótulo visível "Publicidade" e separação visual do conteúdo e da navegação, e não deve conter texto, botão ou página que incentive cliques em anúncios. | Must | A varredura do HTML e dos textos não encontra pedido de clique em anúncio; cada bloco tem o rótulo "Publicidade"; o anúncio não fica ao lado de botões de navegação nem se confunde com o conteúdo. |
| RF-14 | 🟡 O sistema não deve exibir anúncios em pop-ups, janelas sobrepostas, caixas flutuantes ou mensagens de e-mail, não deve modificar o código do anúncio para gerar cliques ou impressões artificiais e não deve adotar navegação enganosa. | Must | Nenhum anúncio é renderizado fora do contêiner estático das posições previstas; o código do AdSense é usado sem alterações para inflar métricas; os links de navegação não imitam anúncios. |

### 6.2 Fluxo Principal (Happy Path)

1. O autor publica a Política de Privacidade com os avisos do AdSense, ativa o banner de consentimento e configura o identificador de publicador aprovado.
2. O leitor abre a home ou um artigo e aceita o aviso de cookies.
3. O sistema carrega o script do AdSense e exibe o bloco de anúncio na posição reservada, sem deslocar o conteúdo.
4. O leitor continua lendo ou navegando normalmente; os controles permanecem acionáveis.
5. O Google contabiliza a impressão do anúncio no painel do AdSense.

### 6.3 Fluxos Alternativos

**Fluxo Alternativo A — Identificador não configurado:**
1. O autor ainda não configurou o identificador de publicador.
2. O sistema não carrega o script e não renderiza bloco de anúncio; a página funciona normalmente.

**Fluxo Alternativo B — Anúncio bloqueado:**
1. Uma extensão do navegador bloqueia o domínio do Google AdSense.
2. O conteúdo carrega completo, os blocos são recolhidos e nenhum erro é visível ao leitor.

**Fluxo Alternativo C — Consentimento negado ou revogado:**
1. O leitor seleciona "Recusar" no aviso de cookies ou revoga o consentimento em "Preferências de cookies".
2. Nenhum script do AdSense é carregado e nenhum anúncio é exibido; o leitor pode mudar a escolha pelo link.

**Fluxo Alternativo D — Página sem conteúdo editorial:**
1. O leitor abre a home sem artigos publicados ou um filtro de categoria sem resultados.
2. O sistema não renderiza bloco nem script do AdSense; a página exibe o estado vazio correspondente.

---

## 7. Requisitos Não-Funcionais

| ID | Requisito | Valor alvo | Observação |
|----|-----------|-----------|------------|
| RNF-01 | Desempenho | 🟡 LCP ≤ 2,5 s em 4G simulado com e sem anúncios | 🟡 Script do AdSense carregado de forma assíncrona, sem bloquear a renderização. |
| RNF-02 | Acessibilidade | 🟡 WCAG 2.1 AA | 🟡 Espaços de anúncio com rótulo acessível "Publicidade"; navegação e foco não afetados. |
| RNF-03 | Responsividade | 🟡 375px, 768px e 1280px | 🟡 Sem rolagem horizontal e sem sobreposição de controles. |
| RNF-04 | Segurança | 🟡 0 chaves secretas no código do cliente | 🟡 Script carregado apenas do domínio oficial do Google; identificador em configuração de ambiente. |
| RNF-05 | Privacidade e LGPD | 🟡 Anúncios somente após consentimento registrado | 🟡 Consentimento revogável em "Preferências de cookies"; Política de Privacidade com data de atualização e avisos do AdSense. |
| RNF-06 | Conformidade com o AdSense | 🟡 0 pedidos de clique em anúncios; 100% dos blocos rotulados "Publicidade"; 0 anúncios em 404 ou estados vazios | 🟡 Revisão do HTML e dos textos antes de ativar o identificador. |
| RNF-07 | Transparência | 🟡 Anúncio distinguível do conteúdo e da navegação | 🟡 Rótulo visível e separação visual (RF-13). |

## 8. Design e Interface

**Componentes afetados:** 🟡 layout base (script), página do artigo (bloco de anúncio), home (bloco de anúncio), página 404 (sem anúncio).

**Comportamento esperado:** 🟡 Na página do artigo, o bloco de anúncio fica abaixo do conteúdo do artigo e acima do rodapé. Na home, o bloco de anúncio fica abaixo da barra de paginação. O bloco tem rótulo acessível "Publicidade" e altura reservada conforme RF-05.

**Estados da UI:**
- Estado vazio: 🟡 sem identificador configurado, nenhum bloco de anúncio é renderizado.
- Estado de carregamento: 🟡 espaço reservado com altura mínima; o conteúdo não se desloca.
- Estado de erro: 🟡 script bloqueado ou indisponível: blocos recolhidos; leitura intacta; sem erro visível.
- Estado de sucesso: 🟡 anúncio exibido dentro do espaço reservado.

---

## 9. Modelo de Dados

🟡 Nenhuma entidade persistida no blog. Configuração de anúncios:

```
ConfiguracaoAnuncios {
  identificador_publicador: texto ("ca-pub-..." — vazio desativa os anúncios)
  posicoes: lista de { pagina: "home" ou "artigo", id_bloco: texto }
}
```

**Migrações necessárias:** 🟡 Não.

---

## 10. Integrações e Dependências

| Dependência | Tipo | Impacto se indisponível |
|-------------|------|------------------------|
| 🟡 Google AdSense (aprovação do site e identificador de publicador — OQ-02) | Obrigatória para exibir anúncios | 🟡 Nenhum anúncio é exibido; RF-04 garante que o blog funcione normalmente. |
| 🟡 Aviso de consentimento LGPD (OQ-01, quando aplicável) | Condicional | 🟡 Sem consentimento, o AdSense não carrega. |
| 🟡 Google Analytics (spec `google-analytics`) | Opcional | 🟡 Sem impacto nos anúncios. |
| 🟡 Spec `artigos` e spec `listagem-e-paginacao` | Obrigatória | 🟡 Sem as páginas não há onde exibir anúncios. |

---

## 11. Edge Cases e Tratamento de Erros

| ID | Cenário | Trigger | Comportamento esperado |
|----|---------|---------|----------------------|
| EC-01 | 🟡 Identificador de publicador ausente ou inválido | Configuração vazia ou fora do formato do Google | 🟡 Nenhum script nem bloco de anúncio é renderizado; página normal; aviso na validação de configuração do projeto. |
| EC-02 | 🟡 Site não aprovado ou conta suspensa no AdSense | AdSense não preenche anúncios | 🟡 Blocos são recolhidos; nenhuma área vazia evidente; leitura normal. |
| EC-03 | 🟡 Script do AdSense bloqueado por extensão | Domínio do Google bloqueado no navegador | 🟡 Conteúdo carrega completo; blocos recolhidos; sem erro visível. |
| EC-04 | 🟡 AdSense indisponível ou timeout | Falha de rede ou latência alta no domínio do Google | 🟡 Página renderiza normalmente; blocos recolhidos; sem erro visível ao leitor. |
| EC-05 | 🟡 Anúncio demora a carregar | Resposta lenta do AdSense | 🟡 Espaço reservado evita deslocamento; se não preencher, o bloco é recolhido. |
| EC-06 | 🟡 Anúncio maior que a tela de 375px | Anúncio com largura acima do container | 🟡 Anúncio limitado à largura do container; sem rolagem horizontal e sem sobreposição de controles. |
| EC-07 | 🟡 Página 404 acessada | Rota inexistente | 🟡 Nenhum bloco de anúncio nem script do AdSense na página de erro. |
| EC-08 | 🟡 Consentimento negado | Leitor recusa o aviso de cookies (quando ativo) | 🟡 Script do AdSense não é carregado; nenhum anúncio é exibido; a decisão é respeitada. |

---

## 12. Segurança e Privacidade

- **Autenticação:** 🟡 A conta AdSense é acessada apenas pelo autor no painel do Google, fora do blog.
- **Autorização:** 🟡 O identificador de publicador é alterado somente pelo autor na configuração.
- **Dados sensíveis:** 🟡 O blog não coleta nem armazena dados de pagamento nem dados sensíveis; o Google AdSense pode usar cookies conforme as políticas do Google. O consentimento de cookies é exigido antes do carregamento (decisão D-02) e a identificação do controlador e o texto final da Política de Privacidade permanecem em OQ-01.
- **Auditoria:** 🟡 Receita e impressões ficam no painel do Google AdSense; a Política de Privacidade informa a data da última atualização e como revogar o consentimento.

---

## 13. Plano de Rollout

- **Estratégia:** 🟡 Publicar com os blocos desativados e ativar após a aprovação do site no AdSense e a configuração do identificador (OQ-02); validar a exibição em home e artigo antes de divulgar.
- **Como reverter (rollback):** 🟡 Esvaziar o identificador na configuração desativa todos os anúncios sem alterar o layout das páginas.
- **Monitoramento pós-deploy:** 🟡 Acompanhar erros no console, LCP e relatos de sobreposição nas primeiras 48 h.

---

## 14. Open Questions

| # | Pergunta | Impacto | Dono | Prazo |
|---|---------|---------|------|-------|
| OQ-01 | 🟡 LGPD: quem é o controlador dos dados, quem será o encarregado (art. 41, se aplicável), qual o contato para o titular exercer direitos e qual o texto final da Política de Privacidade? | Alto | Natan | antes da implementação |
| OQ-02 | 🟡 O site já tem conta aprovada no Google AdSense? Qual o identificador de publicador (formato ca-pub-...)? | Alto | Natan | antes da implementação |
| OQ-03 | 🟡 Quantas posições de anúncio na home e no artigo, e em que posição exata (a spec propõe uma em cada página: abaixo do conteúdo do artigo e abaixo da paginação na home)? | Médio | Natan | antes da implementação |
| OQ-04 | 🟡 Qual meta de receita mensal em reais para os primeiros meses? O PRD não definiu valor. | Médio | Natan | antes do lançamento |

---

## 15. Decisões Tomadas (Decision Log)

| Decisão | Alternativas consideradas | Racional |
|---------|--------------------------|---------|
| 🟡 Google AdSense confirmado como serviço de anúncios | Outras redes de anúncio | 🟡 Resposta de Natan na cobertura do PRD. |
| 🟡 Anúncios na home e na página do artigo | Apenas no artigo ou apenas na home | 🟡 Resposta de Natan na entrevista por componente. |
| 🟡 Anúncios desativados quando não há identificador configurado | Exibir espaços vazios | 🟡 Evita quebra de layout e áreas vazias. |
| 🟡 Sem anúncios em páginas de erro 404 | Exibir anúncios em qualquer página | 🟡 Páginas de erro não têm conteúdo editorial. |
| 🟡 Consentimento de cookies e Política de Privacidade obrigatórios antes do AdSense (decisão D-02) | Carregar anúncios sem consentimento | 🟡 LGPD (arts. 6º, 8º e 9º) e Conteúdo obrigatório do AdSense. |
| 🟡 Sem anúncios em estados vazios, pop-ups, caixas flutuantes ou estímulo a cliques | Flexibilizar posições para aumentar receita | 🟡 Políticas do Programa AdSense (posicionamento, cliques inválidos e comportamento do site). |

---

## Apêndice

### Referências
- `_reversa_sdd/prd.md`
- `_reversa_sdd/personas.md`
- Lei 13.709/2018 (LGPD): https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- Políticas do Programa AdSense: https://support.google.com/adsense/answer/48182
- Conteúdo obrigatório do AdSense: https://support.google.com/adsense/answer/1348695
- Google AdSense e LGPD: https://support.google.com/adsense/answer/9928203

### Histórico de Revisões
| Versão | Data | Autor | Mudanças |
|--------|------|-------|---------|
| 1.0 | 2026-12-18 | reversa-spec-sdd | Criação inicial |
| 1.1 | 2026-12-18 | reversa-compliance | Conformidade LGPD e Políticas do Programa AdSense (RF-11 a RF-14, consentimento revogável, rótulo e restrições de posicionamento). |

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
**Pontos fortes:** seções 1 a 6 preenchidas; requisitos RF-01 a RF-14 numerados; 4 non-goals; fluxo principal com passos; métricas numéricas; open questions sinalizadas (OQ-01 a OQ-04); 8 edge cases (EC-01 a EC-08) com comportamento definido e falha externa coberta.


