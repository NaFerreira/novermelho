# Spec: Newsletter

**Versão:** 1.0
**Status:** Rascunho
**Autor:** reversa-spec-sdd
**Data:** 2026-12-18
**Reviewers:** N/A

---

## 1. Resumo

🟡 Captação de assinantes da newsletter do blog por meio de um formulário com campo de e-mail exibido na home e na página do artigo; o e-mail é encaminhado para uma plataforma externa de newsletter. Existe para que o leitor acompanhe os novos conteúdos publicados.

---

## 2. Contexto e Motivação

**Problema:** 🟡 O leitor não tem como ser avisado quando novos artigos são publicados; o PRD inclui a newsletter no escopo do blog.

**Evidências:** 🟡 PRD seção 4 (newsletter no escopo; formato a definir) e respostas de Natan na entrevista por componente: caixa de e-mail no blog enviando para plataforma externa, formulário exibido na home e na página do artigo.

**Por que agora:** 🟡 A newsletter está prevista no MVP e precisa estar presente nas duas telas principais do blog desde o lançamento.

---

## 3. Goals (Objetivos)

- [ ] 🟡 G-01: A home e a página do artigo exibem um formulário de inscrição na newsletter com campo de e-mail, checkbox de consentimento obrigatório e botão de envio.
- [ ] 🟡 G-02: 100% das inscrições com e-mail válido e consentimento marcado são encaminhadas à plataforma externa de newsletter configurada, que envia a confirmação por e-mail (double opt-in) antes de validar a inscrição.
- [ ] 🟡 G-03: 100% dos e-mails com formato inválido ou sem consentimento marcado são bloqueados antes do envio, com mensagem de erro clara e sem chamada à plataforma.

**Métricas de sucesso:**

| Métrica | Baseline atual | Target | Prazo |
|---------|---------------|--------|-------|
| Telas previstas com o formulário de inscrição (home e artigo) | 🟡 0% | 🟡 100% | 🟡 3 meses |
| Envios bem-sucedidos à plataforma para e-mails válidos com consentimento | 🟡 0% | 🟡 ≥ 99% | 🟡 3 meses |
| E-mails inválidos bloqueados antes do envio | 🟡 não medido | 🟡 100% | 🟡 3 meses |
| Envios bloqueados sem checkbox de consentimento marcado | 🟡 não medido | 🟡 100% | 🟡 3 meses |
| Inscrições só ativadas após confirmação por e-mail (double opt-in) | 🟡 não medido | 🟡 100% | 🟡 3 meses |
| Total de assinantes da newsletter | 🟡 0 | 🟡 INDEFINIDO (alvo de negócio não definido no PRD) | 🟡 3 meses |

---

## 4. Non-Goals (Fora do Escopo)

- NG-01: 🟡 Envio de e-mails pelo próprio blog: o disparo e a gestão da lista ficam na plataforma externa.
- NG-02: 🟡 Página própria de inscrição ou arquivo público de edições anteriores.
- NG-03: 🟡 Coleta de nome, telefone ou qualquer dado além do e-mail.
- NG-04: 🟡 Newsletter como benefício de membro ou área de membros.

---

## 5. Usuários e Personas

**Usuário primário:** 🟡 Trabalhador comum (persona de `_reversa_sdd/personas.md`), que leu um artigo ou abriu a home e quer receber os próximos conteúdos.

**Usuário secundário:** 🟡 Autor do blog, que configura a plataforma externa e envia as edições.

**Jornada atual (sem a feature):** 🟡 O leitor não tem canal para acompanhar novos artigos.

**Jornada futura (com a feature):** 🟡 O leitor está na home ou em um artigo, preenche o e-mail no formulário, envia e recebe a mensagem de confirmação de inscrição.

---

## 6. Requisitos Funcionais

### 6.1 Requisitos Principais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | 🟡 O sistema deve exibir o formulário de inscrição (campo de e-mail, checkbox de consentimento obrigatório não pré-marcado com link para a Política de Privacidade e botão) na home e na página do artigo. | Must | O formulário está presente no HTML renderizado da home e de cada página de artigo; o checkbox começa desmarcado e o rótulo aponta para a Política de Privacidade. |
| RF-02 | 🟡 O sistema deve validar o formato do e-mail antes de enviar. | Must | Valores vazios, "texto", "a@" ou "a@b" exibem mensagem de erro e não geram envio. |
| RF-03 | 🟡 O sistema deve encaminhar o e-mail válido e o registro de consentimento à plataforma externa de newsletter configurada, que envia o e-mail de confirmação (double opt-in); a inscrição só é válida após a confirmação. | Must | A requisição à plataforma contém o e-mail e o consentimento; a plataforma envia a confirmação por e-mail; nenhum assinante fica ativo sem confirmar; a plataforma é a única fonte dos dados da lista. |
| RF-04 | 🟡 O sistema deve exibir uma mensagem de sucesso e limpar o campo após a plataforma aceitar a solicitação de inscrição. | Must | Após resposta de sucesso, a mensagem "Inscrição recebida! Verifique seu e-mail para confirmar." é exibida e o campo fica vazio. |
| RF-05 | 🟡 O sistema deve desabilitar o botão de envio durante o processamento para impedir envios duplicados. | Should | Durante a requisição o botão fica desabilitado; um segundo clique não gera nova requisição. |
| RF-06 | 🟡 O sistema deve exibir mensagem de erro com possibilidade de nova tentativa quando a plataforma estiver indisponível, retornar erro ou exceder o tempo limite. | Must | Falha ou timeout da plataforma exibe "Não foi possível concluir agora. Tente novamente.", mantém o e-mail digitado e reabilita o botão. |
| RF-07 | 🟡 O sistema deve informar junto ao formulário que o e-mail será usado para enviar a newsletter do blog, com link para a Política de Privacidade e orientação de como revogar o consentimento. | Should | Texto visível próximo ao campo informa a finalidade, oferece o link para a Política de Privacidade e indica que a revogação pode ser feita pelo link de descadastro de cada e-mail ou pelo contato do controlador. |
| RF-08 | 🟡 O sistema deve aplicar `trim` no e-mail (remover espaços nas pontas) antes de validar e enviar. | Should | O valor " leitor@exemplo.com " é validado e enviado como "leitor@exemplo.com". |
| RF-09 | 🟡 O sistema deve bloquear o envio quando o checkbox de consentimento não estiver marcado e exibir mensagem de erro clara. | Must | Sem o checkbox marcado, o sistema exibe "É necessário aceitar a Política de Privacidade para receber a newsletter." e nenhuma requisição é enviada. |
| RF-10 | 🟡 A plataforma externa configurada deve operar com double opt-in, manter o registro do consentimento e incluir link de descadastro em cada e-mail. | Must | A validação de configuração confirma que a plataforma selecionada suporta confirmação por e-mail e descadastro; cada envio de newsletter contém o link de descadastro. |

### 6.2 Fluxo Principal (Happy Path)

1. O leitor está na home ou na página de um artigo e encontra o formulário de inscrição.
2. O leitor digita um e-mail válido, marca o checkbox de consentimento e aciona o botão de envio.
3. O sistema valida o formato, confirma o consentimento e encaminha o e-mail à plataforma externa de newsletter.
4. A plataforma envia um e-mail de confirmação (double opt-in); a inscrição só é validada quando o leitor confirma.
5. A plataforma aceita a solicitação e o sistema exibe a mensagem "Inscrição recebida! Verifique seu e-mail para confirmar.", limpando o campo.

### 6.3 Fluxos Alternativos

**Fluxo Alternativo A — E-mail inválido:**
1. O leitor digita "abc" e aciona o envio.
2. O sistema exibe "Informe um e-mail válido.", não envia nada e mantém o foco no campo.

**Fluxo Alternativo B — Plataforma indisponível:**
1. O leitor envia um e-mail válido e a plataforma não responde dentro de 10 s.
2. O sistema exibe "Não foi possível concluir agora. Tente novamente.", mantém o e-mail digitado e reabilita o botão.

**Fluxo Alternativo C — E-mail já inscrito:**
1. O leitor envia um e-mail que já está na lista.
2. O sistema exibe a mensagem "Este e-mail já está cadastrado na newsletter." sem erro técnico.

**Fluxo Alternativo D — Consentimento não marcado:**
1. O leitor digita um e-mail válido e não marca o checkbox de consentimento.
2. O sistema exibe "É necessário aceitar a Política de Privacidade para receber a newsletter." e não envia a requisição.

**Fluxo Alternativo E — Confirmação pendente:**
1. O leitor envia o e-mail com consentimento e ainda não clicou no link de confirmação enviado pela plataforma.
2. A inscrição permanece inativa até a confirmação; o sistema exibe a orientação para verificar o e-mail.

---

## 7. Requisitos Não-Funcionais

| ID | Requisito | Valor alvo | Observação |
|----|-----------|-----------|------------|
| RNF-01 | Acessibilidade | 🟡 WCAG 2.1 AA | 🟡 Campo com rótulo associado, mensagens de erro e sucesso anunciadas por `aria-live` e navegação por teclado. |
| RNF-02 | Desempenho | 🟡 Resposta ao envio exibida em ≤ 5 s; timeout máximo de 10 s | 🟡 Em condições normais de rede. |
| RNF-03 | Responsividade | 🟡 375px, 768px e 1280px | 🟡 Formulário utilizável nas três larguras, sem rolagem horizontal. |
| RNF-04 | Segurança | 🟡 0 chaves secretas no código do cliente | 🟡 Credenciais da plataforma somente em variáveis de ambiente do lado servidor. |
| RNF-05 | Privacidade e LGPD | 🟡 E-mail usado apenas para a newsletter; consentimento obrigatório, específico e revogável | 🟡 Endereço não é exibido publicamente nem gravado em logs; registro do consentimento mantido pela plataforma; dados mantidos até a revogação ou eliminação. |

## 8. Design e Interface

**Componentes afetados:** 🟡 bloco de inscrição na newsletter (título curto, texto de finalidade com link para a Política de Privacidade, campo de e-mail, checkbox de consentimento obrigatório não pré-marcado, botão e área de mensagem), exibido na home e na página do artigo.

**Comportamento esperado:** 🟡 Bloco em largura compatível com o conteúdo, com campo de e-mail (`type="email"`, `autocomplete="email"`, `inputmode="email"`), checkbox de consentimento com rótulo associado e link para a Política de Privacidade, botão de envio e área de mensagem acessível. O bloco aparece na home e na página do artigo, sem cobrir outros controles.

**Estados da UI:**
- Estado vazio: 🟡 campo vazio, checkbox desmarcado, botão acionável, sem mensagem.
- Estado de carregamento: 🟡 botão desabilitado com indicação "Enviando...".
- Estado de erro: 🟡 mensagem ao lado ou abaixo do campo, com contraste acessível; e-mail digitado e checkbox preservados.
- Estado de sucesso: 🟡 mensagem de confirmação visível; campo limpo e checkbox desmarcado.

---

## 9. Modelo de Dados

🟡 O blog não persiste dados de newsletter. O e-mail é encaminhado à plataforma externa.

```
PayloadInscricao {
  email: texto (obrigatório, validado)
  consentimento: booleano (obrigatório; verdadeiro)
}
```

**Migrações necessárias:** 🟡 Não.

---

## 10. Integrações e Dependências

| Dependência | Tipo | Impacto se indisponível |
|-------------|------|------------------------|
| 🟡 Plataforma externa de newsletter com suporte a double opt-in (provedor a definir — OQ-01) | Obrigatória | 🟡 A inscrição falha com mensagem de erro (RF-06) e o e-mail digitado é preservado. Sem double opt-in, a integração não deve ser ativada (RF-10). |
| 🟡 Consentimento LGPD e Política de Privacidade (decisão D-02b) | Obrigatória para conformidade | 🟡 O formulário exibe checkbox obrigatório e link para a Política de Privacidade; a plataforma registra o consentimento e envia o e-mail de confirmação. |
| 🟡 Google Analytics (spec `google-analytics`) | Opcional | 🟡 Sem impacto na inscrição. |
| 🟡 Google AdSense (spec `google-adsense`) | Opcional | 🟡 Sem impacto na inscrição. |

---

## 11. Edge Cases e Tratamento de Erros

| ID | Cenário | Trigger | Comportamento esperado |
|----|---------|---------|----------------------|
| EC-01 | 🟡 E-mail vazio | Leitor aciona envio sem preencher o campo | 🟡 Exibe "Informe um e-mail válido."; nenhuma requisição é enviada. |
| EC-02 | 🟡 E-mail com formato inválido | Valores "abc", "a@", "a@b" | 🟡 Exibe erro de formato; nenhuma requisição; foco mantido no campo. |
| EC-03 | 🟡 E-mail já inscrito | Plataforma indica duplicidade | 🟡 Exibe "Este e-mail já está cadastrado na newsletter." sem erro técnico. |
| EC-04 | 🟡 Plataforma indisponível ou timeout | Falha de rede, erro HTTP 5xx ou timeout de 10 s | 🟡 Exibe "Não foi possível concluir agora. Tente novamente."; e-mail mantido; botão reabilitado. |
| EC-05 | 🟡 Múltiplos cliques no envio | Leitor clica várias vezes | 🟡 Apenas uma requisição é enviada; botão desabilitado durante o processamento. |
| EC-06 | 🟡 Erro de configuração da plataforma | Plataforma retorna HTTP 401 ou 403 | 🟡 Sistema registra o erro técnico no servidor sem dados pessoais e exibe mensagem genérica de indisponibilidade. |
| EC-07 | 🟡 JavaScript desabilitado | Formulário carregado sem scripts no cliente | 🟡 Validação nativa do navegador (`type="email"`) bloqueia valores inválidos; o envio segue para o endpoint do servidor. |
| EC-08 | 🟡 E-mail com espaços nas pontas | Valor " leitor@exemplo.com " | 🟡 Sistema aplica `trim` antes de validar e enviar. |
| EC-09 | 🟡 Checkbox de consentimento desmarcado | Leitor envia e-mail válido sem marcar o consentimento | 🟡 Exibe "É necessário aceitar a Política de Privacidade para receber a newsletter."; nenhuma requisição; checkbox permanece desmarcado. |
| EC-10 | 🟡 Confirmação por e-mail não concluída | Leitor não clica no link de confirmação enviado pela plataforma | 🟡 Inscrição permanece inativa; nenhum e-mail de newsletter é enviado antes da confirmação. |

---

## 12. Segurança e Privacidade

- **Autenticação:** 🟡 Inscrição pública, sem login.
- **Autorização:** 🟡 Qualquer visitante pode assinar; o blog não expõe lista de assinantes.
- **Dados sensíveis:** 🟡 O e-mail é dado pessoal; fica armazenado somente na plataforma externa, com registro do consentimento e da confirmação (double opt-in). Credenciais da plataforma ficam apenas no servidor ou em variáveis de ambiente. O endereço não é gravado em logs. O consentimento é livre, informado, específico e revogável; a revogação pode ser feita pelo link de descadastro de cada e-mail ou pelo contato do controlador informado na Política de Privacidade.
- **Auditoria:** 🟡 Registro de falhas técnicas sem incluir o endereço de e-mail; o registro do consentimento fica na plataforma externa.

---

## 13. Plano de Rollout

- **Estratégia:** 🟡 Publicar o formulário junto com o MVP, após configurar a plataforma escolhida (OQ-01). Uma chave de configuração permite ocultar o bloco até a plataforma estar pronta.
- **Como reverter (rollback):** 🟡 Desativar a exibição do bloco por configuração; as inscrições já realizadas permanecem na plataforma.
- **Monitoramento pós-deploy:** 🟡 Acompanhar contagem de sucesso e erro dos envios (sem dados pessoais) e relatos de falha nas primeiras 48 h.

---

## 14. Open Questions

| # | Pergunta | Impacto | Dono | Prazo |
|---|---------|---------|------|-------|
| OQ-01 | 🟡 Qual plataforma externa de newsletter será usada (ex.: Mailchimp, Buttondown, Beehiiv, Brevo) e ela oferece double opt-in e registro do consentimento? | Alto | Natan | antes da implementação |
| OQ-02 | 🟡 LGPD: quem é o controlador dos dados, quem será o encarregado (art. 41, se aplicável), qual o contato para o titular exercer direitos e qual o texto final da Política de Privacidade? | Alto | Natan | antes da implementação |
| OQ-03 | 🟡 Existe meta numérica de assinantes para os 3 primeiros meses? O PRD não definiu alvo. | Médio | Natan | antes do lançamento |

---

## 15. Decisões Tomadas (Decision Log)

| Decisão | Alternativas consideradas | Racional |
|---------|--------------------------|---------|
| 🟡 Formulário de e-mail no blog enviando para plataforma externa | Link para página externa de inscrição | 🟡 Resposta de Natan na entrevista por componente. |
| 🟡 Formulário exibido na home e na página do artigo | Apenas na home ou no rodapé de todas as páginas | 🟡 Resposta de Natan na entrevista por componente. |
| 🟡 Apenas o campo e-mail é coletado | Coletar nome e telefone | 🟡 Minimização de dados e escopo do MVP. |
| 🟡 Checkbox de consentimento obrigatório e double opt-in (decisão D-02b) | Inscrever direto sem confirmação | 🟡 LGPD (arts. 7º, I, 8º e 9º) e decisão de privacidade do projeto. |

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
| 1.1 | 2026-12-18 | reversa-compliance | Conformidade LGPD (checkbox obrigatório, double opt-in, revogação, RF-09 e RF-10, registro de consentimento). |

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
**Pontos fortes:** seções 1 a 6 preenchidas; requisitos RF-01 a RF-10 numerados; 4 non-goals; fluxo principal com passos; métricas numéricas; open questions sinalizadas (OQ-01 a OQ-03); 10 edge cases (EC-01 a EC-10) com comportamento definido e falha externa coberta.


