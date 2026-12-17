# F8/F13 — Proteção numérica e rastreio de saídas

A auditoria completa #296 (artefato 16526420861, carreira direta A) comprova que o CSA estava controlado pelo treinador desde a pré-temporada de 2033. Fechamentos: 2033: 27 → 22 (3 mudanças de clube, 1 livre, 1 aposentadoria); 2034: 22 → 14 (6 mudanças, 2 livres); 2035: 14 → 0 (9 mudanças, 5 livres). Zero entradas nos três períodos. O arquivo guarda fluxos líquidos, não o evento individual; não permite atribuir as mudanças a vendas, migração ou outra rotina. A auditoria automática não realiza contratações/renovações manuais. Por isso não tratar ausência de reposição humana como falha exclusiva da IA.

Este candidato, baseado no #304, adiciona:
- limite de 11 profissionais para saídas voluntárias decididas pela IA, tanto na passagem individual anual quanto nas compras direcionadas/preventivas; a cessão emergencial já exige cedente acima de 14;
- não restringe propostas, vendas ou dispensas voluntárias do usuário; não cancela vencimentos, aposentadorias e retornos obrigatórios;
- rastreio individual de saídas do clube controlado, CSA, Confiança e clubes abaixo de 11, incluindo contrato e movimento recente compatível; marca ausência de evidência explicitamente;
- dois testes de regressão.

O limite é regra prudencial inicial, não garantia de 11 atletas aptos. Não comprova correção das nove mudanças no CSA, cuja origem precisa de evidência individual. Comparar #304 sem esta proteção e este candidato, separar clubes controlados e IA. Não publicar até a homologação.

### Reforço de rastreabilidade
A fotografia de auditoria passa a registrar assinaturas dos movimentos existentes, em vez de comparar apenas o último. Saída sem evento novo compatível continua não confirmada. O teste adicional cobre transferência antiga não final, inclusive com campos reordenados, e novo movimento efetivamente registrado. A comparação é conservadora para eventos indistinguíveis. Sem alteração de mercado ou save. CI e custo da auditoria longitudinal ainda devem ser medidos.

### Resultado observado — execução 48834093914, commit 06c8ea5 (11/12/2026)
Duas origens (direta A e legado B), 10 temporadas cada, encerraram com sucesso. Nos 20 fechamentos nenhum clube IA tinha menos de 11 profissionais; todos os dez registros clube/fechamento abaixo de 11 referiam-se ao clube controlado. Ao fim de 2035, porém, ainda havia 35 e 34 clubes respectivamente abaixo de 22, incluindo o clube humano. A proteção de vendas do #305 não modificou os totais abaixo de 22 do #304 nas sementes examinadas.
Nos registros individuais rastreados (conjunto selecionado, não universo de transações), direta A: 38 saídas por fim de contrato seguidas de contratação livre, 53 fins de contrato sem nova vinculação no retrato, 37 aposentadorias e 10 transferências. Legado B: 58, 37, 24 e 11 respectivamente. Não houve saída sem causa classificada nesses registros. Isso confirma a cadeia que antes aparecia sem movimento compatível. Não implica que todo clube IA sempre será saudável, nem prova que os 11 sejam aptos.
A automação não negocia renovações, promoções ou compras pelo treinador humano. Preservar sua autonomia: alerta antecipado de cobertura no mercado e filtro de contratos a vencer na gestão; sem renovação forçada, geração artificial ou veto de venda. Próxima comparação recomendada: carreira com política explícita de gestão humana (renovação/contratação pela API de jogo) versus controle sem ações, preservando as sementes e registrando recusas e custos. CI do filtro e validação de navegador ainda pendentes.
