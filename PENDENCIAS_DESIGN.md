# Signature — primeiro contrato

## Design pendente (retomar após renovação da cota)
- [ ] Cinemática curta de partida de base, atleta observado por olheiros, transição para mesa; capricho, realismo esportivo, opção de pular.
- [x] Mesa vista de cima, cenário realista, três envelopes fechados com cores, escudo e nome dinâmicos; sem escudos incorporados às artes estáticas.
- [x] Animação de hover, abertura de envelope, papel saindo e expandindo em documento interativo; fechar e retornar à mesa sem aceitar.
- [x] Documento personalizado por clube e assinatura cinematográfica reformulada: fotograma original de centro de formação, papel timbrado, assinatura tipográfica animada com nome do atleta, competição, escudo/camisa dinâmicos, carimbo, progresso e botão de entrada. Transição automática de 5,6 s (ou antecipada por botão); movimento reduzido exige avanço explícito. Sem alterar o motor de ofertas ou a numeração.
- [x] Produzir artes WebP para mesa e envelope; aprovação/publicação ainda pendentes.

## Implementação técnica pendente
- [ ] Sortear uniformemente dois clubes distintos entre TODOS os clubes jogáveis da nacionalidade e um terceiro entre TODOS os clubes jogáveis do mundo, excluindo os dois anteriores. Sem filtros de força, divisão, reputação ou base. Para países com menos de dois clubes, preservar os nacionais disponíveis e completar com clubes de países jogáveis geograficamente próximos: priorizar fronteira terrestre, ordenar por distância geodésica entre capitais, usar países distintos para as duas vagas regionais quando possível, e sortear uniformemente dentro de cada país elegível. Se só houver um país próximo elegível, permitir dois clubes distintos dele. Sem filtros esportivos; terceira vaga mundial permanece independente, sem duplicatas. Validar ilhas, países sem liga e catálogo insuficiente. Persistir sorteio na criação.
- [ ] Condições da proposta calculadas por força, estrutura, elenco e concorrência posicional; nenhum efeito na elegibilidade do sorteio.
- [x] Consultar todas as ofertas sem aceitar, com confirmação explícita pelo botão Assinar contrato.
- [ ] Negociar remuneração, duração, número disponível e avaliar bônus, multa e plano de empréstimo; respostas reais do clube e confirmação explícita.
- [ ] Auditar estrutura de base e treinamento, conectar ao desenvolvimento, potencial dinâmico e eficiência de treino; concorrência e política de base/empréstimo influenciam minutos e oportunidades. Sem garantias de titularidade. Calibrar e testar.
- [ ] Preservar saves e demais modos; testar distribuição, persistência, negociação e regressão. Não publicar sem aprovação.

Status: mesa, envelopes e nova assinatura cinematográfica integrados ao fluxo existente; sorteio, condições de negociação, numeração negociada, cinemática de partida e demais sistemas ainda pendentes. Nesta etapa, os valores e a elegibilidade atuais não mudam; indicadores e fórmula propostos no chat continuam protótipos.

## Numeração da camisa — negociação inicial
- [ ] Remover etapa independente de escolha de número no fluxo Signature; escolher dentro da proposta antes da assinatura.
- [ ] Cada clube oferece cinco números distintos e livres no elenco: um sorteado uniformemente entre 1–11 e quatro sorteados sem reposição entre 20–40. Persistir opções por proposta; reabrir envelope não sorteia novamente.
- [ ] Validar disponibilidade na assinatura e persistir número escolhido no atleta, contrato e apresentação no vestiário. Não sobrescrever números de saves existentes.
- [ ] Se não houver números livres suficientes em alguma faixa, definir tratamento com o usuário antes de flexibilizar a regra; nunca oferecer número ocupado.
- [ ] Testar faixas, duplicidades, persistência, confirmação e regressão dos demais modos.

## Vestiário — conceito aprovado
- [x] Primeira apresentação Signature integrada somente à chegada inicial: transição curta, botão de pular e saída explícita para que a consulta dos objetos não seja interrompida. A apresentação legada das transferências permanece intacta.
- [ ] Quatro cenários WebP reutilizáveis conforme infraestrutura efetiva do clube. Primeiro cenário genérico original integrado, com escudo, cores, camisa, sobrenome e número efetivamente escolhido no fluxo existente; não inferir infraestrutura da força esportiva. Demais níveis dependem de dados próprios.
- [ ] Vestiário permanente opcional nos dois modos História; na apresentação inicial foram integrados cinco objetos consultáveis (camisa, chuteiras, prancheta, celular/contato do orientador e bolsa/memória do primeiro contrato) por clique/toque e foco, com os dados existentes. Fotografias e a caixa de mensagens funcional permanecem pendentes.
- [ ] Atualizar ambiente sem cinematográfica em transferências, renovações e mudança de número; preservar objetos pessoais, memórias, conquistas e braçadeira quando aplicável.
- [ ] Preservar Express, saves e navegação rápida; primeiro cenário testado desktop/mobile e movimento reduzido, testes de regressão da apresentação e numeração. Continuidade do vestiário permanente e infraestrutura ainda pendentes; publicação somente após aprovação.

## Diretriz prioritária — Modo História
- História: profundidade, ritmo e simulação Football Manager; apresentação visual inspirada no modo carreira FIFA/EA FC. Não usar Copero como referência para História; manter Express independente.
- Redesenhar central confusa em painéis explícitos, com acesso direto e identidade visual consistente; inventariar funcionalidades existentes antes de migrar, sem esconder ou perder recursos.
- Caixa de entrada com e-mails, notificações, decisões pendentes e comunicação contextual do mundo simulado; celular com conversas interativas em aplicativo fictício de mensagens, contatos e histórico. Integrar eventos reais do motor, consequências das respostas e persistência, evitando notificações decorativas ou duplicadas.
- Proposta de navegação a validar: Central, Caixa de entrada, Celular, Meu jogador, Meu clube, Competições, Mercado, Mundo do futebol, Vida pessoal, Minha história, Vestiário.
- Artes, implementação e testes pendentes; não publicar sem aprovação.

## Career Hub — refinamento solicitado
- Central como guia dinâmico e interativo, informações essenciais visíveis, atalhos contextuais, personalidade em resumo; acabamento visual posterior.
- Botão Avançar fixo, destacado e contextual. Motor deve impedir avanço quando decisão indispensável à simulação estiver pendente; popup lista pendências e links diretos para resolução; validar resolução real, persistência e impedir bypass por outros caminhos de avanço. Mensagens informativas não bloqueiam.
- Caixa de entrada com abas horizontais Mensagens e Comunicados oficiais. Conversas informais (inclusive treinador) no aplicativo; comunicados oficiais do clube, empresário e treinador. Decisões pendentes dentro do comunicado original, sem aba separada.
- Meu jogador: atributos, overall e contrato (retirar contrato de Meu clube). Dar destaque a treinamento, evolução e condição física juntos; localização definitiva a validar. Personalidade em resumo na Central.
- Competições, Mercado, Mundo do futebol e Vestiário mantidos. Vida pessoal (loja, finanças, relacionamentos, patrimônio) e Minha história aguardam detalhamento e aprovação.
- Implementação e testes ainda pendentes; preservar saves e Express.
