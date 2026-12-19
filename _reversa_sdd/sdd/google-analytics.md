# Spec: Google Analytics e Tempo de Leitura

**Versão:** 1.0
**Status:** Rascunho
**Autor:** reversa-spec-sdd
**Data:** 2026-12-18
**Reviewers:** N/A

---

## 1. Resumo

🟡 Integração com o Google Analytics (GA4) para medir o tempo de leitura dos artigos do blog. Existe para acompanhar a métrica de sucesso definida no PRD (tempo de leitura) e orientar a evolução do conteúdo.

---

## 2. Contexto e Motivação

**Problema:** 🟡 O PRD define "tempo de leitura (Google Analytics)" como métrica de sucesso; sem a integração, o blog não mede o engajamento nos artigos.

**Evidências:** 🟡 PRD seção 3 (métrica de tempo de leitura via Google Analytics), seção 7 (Google Analytics como dependência externa) e resposta de Natan na cobertura do PRD.

**Por que agora:** 🟡 A medição faz parte do MVP e acompanha o lançamento do conteúdo e do AdSense.

---

## 3. Goals (Objetivos)

- [ ] 🟡 G-01: 100% das páginas públicas do blog carregam o Google Analytics com o identificador de medição configurado após o consentimento do leitor.
- [ ] 🟡 G-02: O tempo de leitura na página do artigo é medido em segundos e enviado ao Google Analytics como evento.
- [ ] 🟡 G-03: O blog permanece legível e navegável com 0 impacto quando o Google Analytics está bloqueado, indisponível ou falha ao carregar.

**Métricas de sucesso:**

| Métrica | Baseline atual | Target | Prazo |
|---------|---------------|--------|-------|
| Páginas públicas com o Google Analytics carregado após consentimento | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Artigos com evento de tempo de leitura emitido | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Desvio entre tempo medido e tempo real de leitura visível | 🟡 não medido | 🟡 ≤ 2 s | 🟡 3 meses |
| Tempo de leitura médio por artigo | 🟡 não medido | 🟡 INDEFINIDO (alvo de negócio não definido no PRD) | 🟡 3 meses |

---

## 4. Non-Goals (Fora do Escopo)

- NG-01: 🟡 Armazenar dados de leitura em servidor próprio ou criar painel próprio de analytics.
- NG-02: 🟡 Coletar dados pessoais identificáveis além do que o Google Analytics coleta de forma padrão.
- NG-03: 🟡 Medir cliques em anúncios, compartilhamentos ou conversão da newsletter nesta spec.
- NG-04: 🟡 Criar relatórios ou dashboards personalizados.

---

## 5. Usuários e Personas

**Usuário primário:** 🟡 Autor do blog (Natan), que consulta o tempo de leitura no Google Analytics para avaliar os artigos.

**Usuário secundário:** 🟡 Leitor do blog (Trabalhador comum), cuja leitura é medida em segundo plano sem prejuízo da experiência.

**Jornada atual (sem a feature):** 🟡 Não há medição do tempo de leitura dos artigos.

**Jornada futura (com a feature):** 🟡 O leitor abre o artigo, permanece lendo com a aba visível, o sistema mede e envia o tempo de leitura ao Google Analytics e o autor consulta o relatório.

---

## 6. Requisitos Funcionais

### 6.1 Requisitos Principais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | 🟡 O sistema deve carregar o Google Analytics em todas as páginas públicas do blog com o identificador de medição configurado. | Must | O identificador configurado aparece na inicialização do Analytics e a aba Rede do navegador mostra requisições ao domínio do Google Analytics na home e no artigo. |
| RF-02 | 🟡 O sistema deve registrar a visualização de página do artigo com o respectivo título e URL. | Must | O `page_view` do artigo aparece no DebugView ou nos relatórios em tempo real do Google Analytics com o caminho do artigo. |
| RF-03 | 🟡 O sistema deve medir o tempo de leitura na página do artigo e enviá-lo ao Google Analytics em segundos. | Must | Após 30 s de leitura visível, o valor enviado ao Analytics fica entre 28 s e 32 s. |
| RF-04 | 🟡 O sistema deve considerar apenas o tempo com a página do artigo visível (aba ativa) na medição do tempo de leitura. | Should | Trocar para outra aba por 60 s não soma 60 s ao tempo medido; retornar à aba retoma a contagem. |
| RF-05 | 🟡 O sistema deve tratar bloqueio, indisponibilidade ou falha do script do Google Analytics sem interromper a leitura nem exibir erros ao leitor. | Must | Com bloqueador de scripts ou domínio do Google Analytics indisponível, a página do artigo carrega completa e sem erros visíveis. |
| RF-06 | 🟡 O sistema não deve enviar ao Google Analytics dados pessoais identificáveis do leitor. | Must | Nenhum evento contém e-mail ou nome; os parâmetros carregam apenas URL do artigo, título e tempo em segundos. |
| RF-07 | 🟡 O sistema deve permitir ativar ou desativar o Google Analytics por configuração, sem alterar o código das páginas. | Should | Ao esvaziar o identificador na configuração, o script deixa de ser carregado em todas as páginas. |
| RF-08 | 🟡 O sistema deve condicionar o carregamento do Analytics ao consentimento do leitor: o aviso de cookies deve ter botões "Aceitar" e "Recusar" de igual destaque, sem opção pré-marcada, e o Analytics não deve carregar antes do aceite. | Must | Sem aceite, nenhuma requisição ao domínio do Google Analytics é feita; após "Recusar", nenhum script é carregado. |
| RF-09 | 🟡 O sistema deve permitir ao leitor alterar ou revogar a escolha de cookies a qualquer momento pelo link "Preferências de cookies", interrompendo novas medições quando o consentimento for revogado. | Must | O link está acessível em todas as páginas públicas; ao revogar, o script deixa de carregar nas visitas seguintes e a escolha pode ser refeita. |

### 6.2 Fluxo Principal (Happy Path)

1. O leitor abre a página de um artigo.
2. O sistema carrega o Google Analytics configurado e registra a visualização da página do artigo.
3. O leitor permanece lendo o artigo com a aba visível.
4. O sistema envia ao Google Analytics o tempo de leitura medido em segundos.
5. O autor consulta o relatório e vê o tempo de leitura do artigo.

### 6.3 Fluxos Alternativos

**Fluxo Alternativo A — Script bloqueado:**
1. Uma extensão do navegador bloqueia o domínio do Google Analytics.
2. O artigo carrega completo, nenhum erro é exibido ao leitor e nada é enviado ao Analytics.

**Fluxo Alternativo B — Aba oculta:**
1. O leitor troca de aba por 60 s durante a leitura.
2. A contagem de tempo é pausada e retomada quando o leitor volta à aba do artigo; os 60 s não são somados.

**Fluxo Alternativo C — Saída da página:**
1. O leitor lê por 45 s e fecha a aba do artigo.
2. O sistema envia o tempo acumulado até a saída, quando o mecanismo de envio do navegador permitir, sem exibir erro em caso de falha.

**Fluxo Alternativo D — Consentimento negado ou revogado:**
1. O leitor seleciona "Recusar" no aviso de cookies ou revoga o consentimento em "Preferências de cookies".
2. Nenhum script do Google Analytics é carregado e nenhuma medição é enviada; a escolha pode ser alterada pelo link.

---

## 7. Requisitos Não-Funcionais

| ID | Requisito | Valor alvo | Observação |
|----|-----------|-----------|------------|
| RNF-01 | Privacidade e LGPD | 🟡 0 dados pessoais identificáveis em eventos; retenção de dados definida na propriedade do GA4 (2 ou 14 meses) | 🟡 Apenas URL, título e tempo em segundos; configuração de privacidade do GA4; base legal de consentimento (art. 7º, I, da Lei 13.709/2018). |
| RNF-02 | Desempenho | 🟡 Script carregado de forma assíncrona, sem bloquear a renderização do artigo | 🟡 Impacto no LCP ≤ 300 ms em 4G simulado. |
| RNF-03 | Segurança | 🟡 0 chaves secretas no código do cliente | 🟡 Identificador de medição em variável de ambiente do site. |
| RNF-04 | Confiabilidade | 🟡 Falha do Analytics não gera erro visível ao leitor | 🟡 Leitura e navegação preservadas. |
| RNF-05 | Acessibilidade | 🟡 WCAG 2.1 AA preservada | 🟡 O carregamento não altera foco nem leitura. |

## 8. Design e Interface

**Componentes afetados:** 🟡 layout base (carregamento do script), página do artigo (medição de tempo), configuração do site.

**Comportamento esperado:** 🟡 Nenhum elemento visual novo na página; a medição ocorre em segundo plano. Quando o aviso de consentimento estiver ativo (OQ-01), ele é o único elemento visível relacionado ao Analytics.

**Estados da UI:**
- Estado vazio: 🟡 sem dados no Google Analytics antes do primeiro acesso; não afeta a interface do blog.
- Estado de carregamento: 🟡 script carregado de forma assíncrona, sem indicador visual.
- Estado de erro: 🟡 bloqueio ou falha do script não exibe mensagem ao leitor; o artigo segue legível.
- Estado de sucesso: 🟡 eventos visíveis no painel do Google Analytics (tempo real ou DebugView).

---

## 9. Modelo de Dados

🟡 Nenhuma entidade persistida no blog; os dados residem no Google Analytics.

```
EventoTempoLeitura {
  nome_evento: texto ("tempo_leitura_artigo")
  parametros: {
    url_artigo: texto
    titulo_artigo: texto
    tempo_segundos: inteiro maior ou igual a 0
  }
}
```

**Migrações necessárias:** 🟡 Não.

---

## 10. Integrações e Dependências

| Dependência | Tipo | Impacto se indisponível |
|-------------|------|------------------------|
| 🟡 Google Analytics 4 (conta e identificador de medição — OQ-02) | Obrigatória para coletar | 🟡 Sem identificador, nada é coletado; a leitura segue normal. |
| 🟡 Aviso de consentimento LGPD (OQ-01, quando exigido) | Condicional | 🟡 Sem consentimento, o script não carrega. |
| 🟡 Navegador com JavaScript habilitado | Obrigatória para coleta | 🟡 Sem JavaScript, não há coleta; a leitura segue normal. |
| 🟡 Spec `artigos` (página do artigo) | Obrigatória | 🟡 Sem página do artigo não há tempo de leitura a medir. |

---

## 11. Edge Cases e Tratamento de Erros

| ID | Cenário | Trigger | Comportamento esperado |
|----|---------|---------|----------------------|
| EC-01 | 🟡 Script bloqueado por extensão | Domínio do Google Analytics bloqueado no navegador | 🟡 Artigo carrega completo e sem erro visível; nenhum tempo é registrado. |
| EC-02 | 🟡 Google Analytics indisponível ou timeout | Falha de rede ou latência alta no domínio do Google | 🟡 Leitura não é afetada; nenhuma mensagem ao leitor. |
| EC-03 | 🟡 Aba em segundo plano | Leitor troca de aba ou minimiza a janela | 🟡 Contagem pausa; apenas o tempo com a página visível é somado. |
| EC-04 | 🟡 Identificador de medição ausente ou inválido | Configuração vazia ou malformada | 🟡 Script não é carregado; leitura segue normal; aviso na validação de configuração do projeto. |
| EC-05 | 🟡 Saída rápida da página | Leitor abre e fecha o artigo em 3 s | 🟡 Tempo acumulado é enviado quando o navegador permite; se o envio não se completar, nenhum erro é exibido. |
| EC-06 | 🟡 Consentimento negado ou revogado | Leitor recusa o aviso de cookies ou revoga a escolha em "Preferências de cookies" | 🟡 Nenhum script do Google Analytics é carregado; a decisão do leitor é respeitada. |
| EC-07 | 🟡 Navegação interna entre artigos | Leitor passa de um artigo para outro | 🟡 Novo tempo de leitura inicia para o novo artigo; tempos não se acumulam entre artigos. |
| EC-08 | 🟡 Script carrega após o leitor já ter saído | Inicialização tardia do Analytics | 🟡 Nenhum erro é exibido; o evento não é enviado sem interação do leitor. |

---

## 12. Segurança e Privacidade

- **Autenticação:** 🟡 O painel do Google Analytics é acessado apenas pelo autor com a conta Google dele, fora do blog.
- **Autorização:** 🟡 O identificador de medição é público por natureza; a configuração é alterada somente pelo autor.
- **Dados sensíveis:** 🟡 Nenhum dado pessoal identificável é enviado em eventos; o tratamento de IP segue a configuração padrão do GA4 e o período de retenção é definido pelo autor (2 ou 14 meses). O consentimento de cookies é exigido antes do carregamento (decisão D-02) e a identificação do controlador e o texto final da Política de Privacidade permanecem em OQ-01.
- **Auditoria:** 🟡 Sem registros próprios; o histórico fica no Google Analytics.

---

## 13. Plano de Rollout

- **Estratégia:** 🟡 Ativar o Analytics em produção após criar a propriedade (OQ-02) e confirmar o identificador; validar os eventos com o DebugView antes de divulgar o blog.
- **Como reverter (rollback):** 🟡 Esvaziar o identificador na configuração desativa a coleta sem afetar o blog.
- **Monitoramento pós-deploy:** 🟡 Conferir eventos em tempo real no DebugView e ausência de erros no console nas primeiras 48 h.

---

## 14. Open Questions

| # | Pergunta | Impacto | Dono | Prazo |
|---|---------|---------|------|-------|
| OQ-01 | 🟡 LGPD: quem é o controlador dos dados, quem será o encarregado (art. 41, se aplicável), qual o contato para o titular exercer direitos e qual o texto final da Política de Privacidade? | Alto | Natan | antes da implementação |
| OQ-02 | 🟡 Qual é o identificador de medição do Google Analytics (formato G-XXXXXXX) e qual conta do Google será usada? | Alto | Natan | antes da implementação |
| OQ-03 | 🟡 Como o tempo de leitura será registrado no GA4: evento personalizado `tempo_leitura_artigo`, métrica nativa de engajamento ou ambos? | Médio | Natan | antes da implementação |
| OQ-04 | 🟡 Qual alvo numérico de tempo de leitura por artigo ou sessão para os 3 primeiros meses? O PRD não definiu alvo. | Médio | Natan | antes do lançamento |

---

## 15. Decisões Tomadas (Decision Log)

| Decisão | Alternativas consideradas | Racional |
|---------|--------------------------|---------|
| 🟡 Google Analytics confirmado como serviço de medição | Outra ferramenta de analytics | 🟡 Resposta de Natan na cobertura do PRD. |
| 🟡 Medição do tempo de leitura na página do artigo | Medir tempo apenas na home | 🟡 O PRD define tempo de leitura dos artigos como métrica. |
| 🟡 Medir apenas o tempo com a página visível | Tempo total com a página aberta | 🟡 Tempo visível representa leitura real. |
| 🟡 Envio de tempo sem dados pessoais | Enviar e-mail ou identificador do leitor | 🟡 Privacidade e minimização de dados. |
| 🟡 Consentimento de cookies obrigatório e revogável antes do Analytics (decisão D-02) | Carregar o Analytics por padrão | 🟡 LGPD (arts. 6º, 8º e 9º) e decisão de privacidade do projeto. |

---

## Apêndice

### Referências
- `_reversa_sdd/prd.md`
- `_reversa_sdd/personas.md`
- Lei 13.709/2018 (LGPD): https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm

### Histórico de Revisões
| Versão | Data | Autor | Mudanças |
|--------|------|-------|---------|
| 1.0 | 2026-12-18 | reversa-spec-sdd | Criação inicial |
| 1.1 | 2026-12-18 | reversa-compliance | Conformidade LGPD (RF-08 e RF-09, consentimento revogável, retenção de dados e referências). |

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
**Pontos fortes:** seções 1 a 6 preenchidas; 9 requisitos RF numerados; 4 non-goals; fluxo principal com passos; métricas numéricas; open questions sinalizadas (OQ-01 a OQ-04); 8 edge cases (EC-01 a EC-08) com comportamento definido e falha externa coberta.


