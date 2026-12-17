# Projeto Football Manager no A JOIA

## Intenção e fontes

O dossiê técnico usa FM27 como referência e cruza documentação da Sports Interactive sobre partidas, táticas, mercado, categorias de base, finanças e desempenho com os materiais históricos de FM21, FM23, FM24 e FM26. As mecânicas públicas orientam soluções próprias. Distribuições, pesos e parâmetros propostos exigem calibração no A JOIA.

O Treinador História é uma carreira de gestão detalhada. Pode começar direto como treinador ou continuar o jogador aposentado do História. O Treinador Express continua a carreira do jogador Express no mesmo save. Seu ciclo é escolher clube, simular a temporada, conferir resultados e decidir entre ficar e aceitar outra proposta. Copero é a referência de ritmo e simplicidade. O motor, as regras e o mercado podem ser compartilhados, com gestão automatizada no Express e estado independente em cada carreira. Preserve a identidade visual azul, o legado de atleta e o acervo pessoal.

## Entregas e critérios

| Fase | Escopo e estado | Critério de aceitação |
| --- | --- | --- |
| 0. Treinador 2.0 | PR #224 integrado em `993e4ca`. A publicação depende do CI da main e do GitHub Pages. | Confirmar revisão pública e navegar pelas entradas do História e pelo fluxo anual do Express. |
| 1. Fundação esportiva | Há motor probabilístico compartilhado e copas História v2 integradas. Auditar força dinâmica, IA de escalação, dificuldade e regras por competição. | Distribuições plausíveis por liga e diferença de força, regras coerentes e um título por edição. |
| 2. Jogadores e elencos | Há planejamento de elenco, contratos e formação v2. Aprofundar atributos por função, personalidade, evolução, base e reposição. | Elencos utilizáveis, potencial variado e distribuição sustentável entre gerações. |
| 3. Gestão esportiva | Expandir mercado e contratos, empréstimos e cláusulas, scouting, comissão, delegação e treinamento. | Operações afetam caixa, elenco e força. Relatórios refletem observação e qualidade dos profissionais. |
| 4. Táticas e partidas | Aprofundar formações, papéis, instruções, IA adversária e intervenção em partidas. Suportar jogo a jogo, jogos decisivos, avanço por data e anual. | Escolhas afetam o motor. Eventos e estatísticas conciliam com escalações e placar. |
| 5. Gestão institucional | Evoluir finanças, investimentos, diretoria, torcida, vestiário e reputação. Mercado de técnicos já tem mérito e vagas na v2. | Orçamento sustentável e propostas proporcionais a conquistas, contexto e vagas reais. |
| 6. Universo persistente | Expandir carreiras autônomas, seleções, Arquivo Vivo, recordes, notícias, rankings e enciclopédia. | O universo evolui sem intervenção. Perfis e notícias refletem eventos registrados e distinguem dados reais dos simulados. |
| 7. Interface e imersão | Expandir a central História, filtros, gráficos, navegação, artes, troféus, Museu e Hall. Manter o Express anual. | Fluxos confirmados em desktop e mobile, com títulos e acervo disponíveis após recarga. |
| 8. Auditoria | Calibrar desempenho, idade, força, finanças e longevidade. Auditar IndexedDB e migrações. | Testar horizontes de 5, 10, 15, 30 e 45 temporadas conforme o modo, revisões de saves e cenários de falha de armazenamento. |

## Decisões de arquitetura

- Reutilizar o núcleo esportivo e automatizar a gestão no Express. Validar cada modo pela entrada que o usuário utiliza.
- Persistir entidades com IDs estáveis. Derivar placar, estatística, título e histórico do mesmo resultado registrado. Fechamentos repetidos devem conservar o estado.
- Preservar a leitura de saves antigos. Migrações versionadas precisam de testes de ida e volta. Validar IndexedDB e recarga no navegador.
- Medir força esportiva, reputação e finanças como dimensões distintas. Usar cenários reproduzíveis para verificar efeitos de mudanças no motor.

## Verificações e publicações

- [PR #224](https://github.com/bravolucas/A-Joia/pull/224): branch de funcionalidade e integração apontavam para `cd66347` antes do merge. A branch de auditoria tem ponta separada.
- [CI integral](https://github.com/bravolucas/A-Joia/actions/runs/47929430663): lógica, build, dois grupos de navegador e carreiras massivas aprovados no candidato.
- [Auditoria História e Express](https://github.com/bravolucas/A-Joia/actions/runs/47929418574): História direto e com legado por 15 temporadas, carreira longa Express, desemprego com catálogo real e salvamento História no navegador aprovados.
- [Transição e IndexedDB](https://github.com/bravolucas/A-Joia/actions/runs/47929430553): fluxo de aposentadoria, entrada como treinador e duas recargas aprovados.
- [Histórico técnico da implementação](MODO_TREINADOR_2_0.md).

## Linha de base do motor esportivo

Executado localmente sobre `993e4ca`. Foram 13 testes dirigidos aprovados, incluindo probabilidades, copas e os casos Londrina e Guingamp. A amostra abaixo executou diretamente o motor compartilhado, com força de catálogo, mando de 0,13 e 50 repetições de cada par ordenado. Goleada significa diferença de pelo menos quatro gols.

| Liga | Partidas | Gols por jogo | Empates | Goleadas |
| --- | ---: | ---: | ---: | ---: |
| Brasileirão | 19.000 | 2,69 | 23,8% | 5,9% |
| Espanha | 19.000 | 2,77 | 22,6% | 7,9% |
| Alemanha | 15.300 | 2,71 | 23,3% | 6,5% |
| França | 15.300 | 2,73 | 22,4% | 7,2% |

Em 10.000 partidas adicionais por cenário, a vitória do mandante foi de 45,3% com forças iguais, 75,8% com vantagem de 20 pontos e 94,3% com vantagem de 40 pontos. No cenário de 40 pontos, 48,5% terminaram em goleada. São cenários controlados para orientar calibração com resultados reais e revisão de força por setor. Nenhum coeficiente foi alterado.

## Próxima frente

Medir o motor compartilhado antes de recalibrar. Comparar gols, empates, goleadas e zebras por faixa de força e competição com dados verificáveis. Verificar a coerência entre probabilidades exibidas, eventos persistidos e resultados. Manter os cenários Londrina e Guingamp como regressões para o mercado profissional.

## Plano revisado com o Volume 2

A pesquisa documental e o experimento com 1.372 partidas de Bundesliga e La Liga complementam o dossiê inicial. O ajuste dos placares baixos teve comportamento diferente entre as duas ligas na temporada retida. Antes de mudar coeficientes, comparar por liga, mando, faixa de força e temporada. Guardar a origem dos dados e medir a sensibilidade à semente.

| Ordem | Entrega | Dependência e verificação |
| --- | --- | --- |
| 1A | Preparação e plano com e sem posse no História | Usar a pré-temporada existente com três planos, ligar o perfil ao cálculo da liga e das copas e mostrar o plano ativo no calendário. Testar efeito nas probabilidades e reabertura. |
| 1B | Escalação por função e preparação para o adversário | Reutilizar alocação posicional e histórico de escalações. Distinguir plano-base e instruções da próxima partida, incorporar recuperação e fadiga e verificar a mesma partida nos fluxos manual e delegado. |
| 1C | Eventos e estatísticas de partida | Derivar placar e histórico de eventos registrados. Tratar expulsões, substituições, gols contra e pênaltis. Expor xG de finalizações quando houver registro de chances e distinguir a projeção pré-jogo. |
| 1D | Calibração esportiva | Comparar Poisson de referência, perfis por clube e alternativas com teste temporal. Medir Brier, log loss, médias de gols, empates, goleadas e zebras antes de calibrar por competição. |
| 2 | Coortes de formação e elenco | Separar geração, promoção, empréstimo e evolução. Medir cobertura, idade, minutos e concentração de vencimentos em 5, 15, 30 e 45 temporadas. |
| 3 | Busca, observação e contratação | Usar lacunas por função, relatórios com confiança e custos presentes e futuros. Efetivar contrato, inscrição, caixa e elenco juntos. Testar ofertas concorrentes e falhas durante a operação. |
| 4 | Delegação, diretoria e carreira técnica | Registrar atribuições, limites e vigência. Testar mudanças de comissão, vagas simultâneas, desemprego, Londrina e Guingamp. |
| 5 | Seleções e memória persistente | Versionar elegibilidade, fases e vagas. Reaproveitar resultados existentes nas notícias, perfis e troféus. Testar acesso, eliminação e recarga no fechamento. |
| 6 | Homologação História e Express | História direto e legado, Express anual após aposentadoria e transições para seleção. Medir tempo, armazenamento e estabilidade no desktop e mobile antes de publicar. |

### Decisão adotada para o primeiro recorte

O plano-base fica associado ao clube e à temporada. Ele altera ataque e defesa em direções distintas, sem alterar o elenco nominal ou a moral como recompensa imediata. Os coeficientes são hipóteses iniciais do A JOIA. O plano altera a projeção e o sorteio através do mesmo perfil de partida. Copas conservam uma fotografia do perfil ao criar a campanha. Saves anteriores sem plano seguem o cálculo existente. O Express de jogador e treinador continua com seu fluxo anual próprio.

Esta entrega não implementa simulação de posses, gatilhos por zona, carga semanal ou treino individual. Esses efeitos exigem o estado de partida e o recorte de calendário das etapas 1B e 1C. O jogo continua usando o motor probabilístico atual.

### Escalação por posição no motor

O História v2 usa os onze registrados na folha de jogo para calcular ataque e defesa. Vagas abertas pesam conforme o setor. Um goleiro ausente afeta a defesa, e um atacante titular afeta sobretudo o ataque. A escalação existente já filtra atletas indisponíveis e atribui vagas uma única vez por jogador. O banco permanece no histórico para consulta. A base do clube e a preparação da temporada continuam compondo o perfil.

A liga usa a folha calculada no avanço do calendário ou da etapa, com a mesma entrada para probabilidades e placar. As copas mantêm o perfil calculado ao abrir a campanha. Atualizar a folha dentro da campanha e preparar o clube especificamente para cada adversário seguem como etapas posteriores. Saves com campanha já iniciada conservam o perfil registrado. Os pesos posicionais e os limites dos ajustes são hipóteses de design a calibrar.

### Escalação da próxima partida de copa

A prévia e a resolução da partida de copa do História v2 usam uma projeção do elenco disponível no momento. Cada novo jogo registra a folha efetivamente usada, incluindo a volta de um confronto com ida e volta. A ida, os resultados já fechados e a disputa de pênaltis em andamento conservam seus registros. O perfil guardado na abertura da copa continua servindo como referência quando o save não contém um elenco verificável. A preparação específica para o adversário continua na etapa 1B.

### Preparação para o próximo adversário na liga

As escolhas da tela de partida do História v2 agora mostram a chance de vitória antes da confirmação com o onze disponível, a forma recente, o mando e a força do adversário. Buscar a vitória ou proteger a equipe aplica um ajuste contextual pequeno no ataque e na defesa, válido apenas naquela partida. Delegar mantém o plano da temporada. O teste do calendário compara a probabilidade exibida com a registrada no resultado. Os parâmetros são hipóteses do A JOIA e serão avaliados no benchmark da etapa 1D. Este recorte cobre a liga do História. Preparação com carga semanal e análise tática de atributos do adversário continuam pendentes.

### Registro de jogo do História

O resultado da liga e cada perna das novas partidas interativas de copa gravam uma identidade por compromisso, o placar, a folha e os minutos simulados dos gols. O detalhe usa a chave da partida e não consome o gerador do placar. A tela de resultado, jogos recentes e histórico da temporada consultam o registro gravado. Prorrogação tem gols marcados após os 90 minutos e pênaltis são mantidos como decisão separada. Saves sem cronologia conservam o placar original.

Esse recorte usa placar agregado como entrada da cronologia. A simulação de chances, substituições e cartões continua pendente no motor detalhado. O Express e os modos legados não geram os novos registros.


### Autoria e estatísticas do Capítulo 1

Nas novas partidas do História v2, os gols do clube controlado recebem autores e assistências entre os jogadores de linha da escalação registrada. O sorteio separado pondera posição e qualidade; não altera placar ou minuto. Banco, goleiro e jogadores sem identidade não recebem esses gols. O registro mantém ID e nome da época. Sem uma escalação elegível, o gol continua sem autoria. Não há reconstrução de autoria em jogos antigos ou para o adversário sem folha salva.

O fechamento anual de liga e copa reutiliza esses mesmos autores para jogos, gols e assistências. Os registros da liga são unidos ao calendário por rodada e mandos, sem duplicação e sem substituir placares conflitantes. O arquivo compacto conserva os lances individuais. O resumo mostra o autor e, quando houver, quem deu a assistência.

Validação desta extensão: 80 testes dirigidos aprovados e build de produção concluído. Os testes cobrem ambos os mandos, recarga, prorrogação, ausência de folha, reservas, fechamento estatístico de liga e copa e compactação. O build mantém avisos anteriores de tamanho de chunks, script de atualização e chave duplicada em AJoiaGame.jsx. A conferência visual anterior não valida esta extensão.

Esse foi o estado do recorte de autoria. O bloco integrado abaixo substitui o sorteio direto de placar nas novas partidas de liga e nas copas interativas do História v2. Os registros anteriores permanecem como foram salvos.


### Bloco integrado — chances, banco, goleiros e arquivo

Nas novas partidas do História v2 dos fluxos de liga e copa interativa, o motor gera as finalizações e testa a conversão de cada uma. O placar é a contagem dos gols desses eventos. A interface mostra finalizações, chutes no alvo, xG acumulado, autor do lance e tabela de participação com minutos, gols, assistências e nota. O xG de cada lance é uma probabilidade do modelo do A JOIA; os coeficientes ainda precisam de calibração esportiva.

O motor conserva as taxas de gols derivadas de ataque, defesa, mando, forma e plano de jogo. Usa uma mistura de chances de 0,06, 0,16 e 0,32, com pesos 50%, 35% e 15%. O número de oportunidades é Poisson com média igual à taxa de gols dividida pelo xG médio. O sorteio de conversão mantém a distribuição de gols usada pelo modelo pré-jogo. As probabilidades das copas ainda têm o truncamento legado em 14 gols; a cauda extrema é uma diferença residual a tratar na calibração.

A gestão automática pode realizar até três trocas no segundo tempo, priorizando reservas aptos para a vaga e a diferença de qualidade. Cada atleta tem intervalo de participação. Quem sai não pode finalizar ou assistir depois da saída; quem entra só participa a partir da entrada. Os minutos somam 990 para onze jogadores em 90 minutos e 1.320 em 120 minutos. Goleiros não são trocados automaticamente nesta versão. As substituições influenciam os participantes e as estatísticas individuais; ainda não recalculam a taxa coletiva de criação durante o jogo.

Defesas são contadas nas finalizações adversárias defendidas. As fichas de liga e copa alimentam o fechamento anual com os mesmos gols, assistências, jogos e defesas. O arquivo comprimido agora preserva chances, escalações, nomes da época, cronologia, trocas e prorrogação. A leitura leve continua dispensando esses detalhes.

A prorrogação gera 30 minutos adicionais com o fator de desgaste já adotado pelo jogo. Ida e volta permanecem partidas distintas. Cobranças da disputa de pênaltis não entram nas finalizações, no xG ou no placar da partida. Express, partidas de IA e saves antigos mantêm seus fluxos anteriores. Playoffs e jogos automáticos especiais ainda precisam de cobertura própria para o novo motor detalhado.

Validação: 91 testes dirigidos, incluindo uma temporada completa do História após recarga, build de produção e conferência do componente de resumo em Chromium nas larguras 390 e 1366 px. Sem erro de JavaScript ou rolagem horizontal nos dois cenários. Capturas e limitações em `docs/historia-finalizacoes/README.md`. O benchmark reproduzível de 72.000 jogos está em `docs/BENCHMARK_FINALIZACOES_HISTORIA.json` e pode ser executado com `node scripts/benchmark-finalizacoes-historia.mjs`.

| Cenário | Vitória prevista | Vitória observada | Gols pró previstos | Gols pró observados |
| --- | ---: | ---: | ---: | ---: |
| Equilibrado | 36,68% | 36,84% | 1,280 | 1,282 |
| Favorito mandante | 77,55% | 77,79% | 2,630 | 2,635 |
| Azarão visitante | 9,08% | 9,42% | 0,623 | 0,627 |

A amostra verifica consistência com o modelo matemático; não substitui comparação com futebol real. Para fechar o capítulo ainda faltam disciplina com consequências, mudanças de força durante a partida, calibração por competição e homologação integral dos fluxos especiais. As notas por partida usam a fórmula existente e não representam uma avaliação posicional avançada.

### Bloco integrado — disciplina e efeitos coletivos

O estado de partida passa a avançar por minuto nas novas ligas e copas interativas do História. Trocas, amarelos, expulsão direta e segundo amarelo são resolvidos antes das chances daquele minuto. A substituição muda ataque e proteção conforme setor e diferença de qualidade; a expulsão reduz a criação e aumenta a exposição da equipe. O atleta expulso sai da população elegível de lances e não pode ser substituído. As mudanças preservam o passado da partida.

A prorrogação continua o estado disciplinar e os participantes dos 90 minutos. A ficha e o histórico comprimido registram cartões, intervalos de participação e períodos de força. Os cartões individuais também entram no fechamento anual e no arquivo por competição. A interface identifica a chance de vitória como projeção inicial, anterior às mudanças durante o jogo.

A validação reúne 99 testes dirigidos, build e conferência do resumo em Chromium no celular e desktop. O diagnóstico compara 12.000 partidas sintéticas com referências agregadas de 1.372 partidas reais. Há diferenças de volume de cartões entre Bundesliga e La Liga e entre temporadas; não se declarou um ajuste universal concluído. Fonte, métricas, método, capturas e limites estão em `docs/historia-dinamica/README.md`.

Para fechar a etapa disciplinar ainda faltam acúmulo e suspensões por competição, infrações de goleiros e casos de abandono. A calibração esportiva também continua aberta: os coeficientes de efeito das expulsões não podem ser inferidos causalmente apenas dos agregados disponíveis. Playoffs, fadiga acumulada e homologação integral permanecem no roteiro.

A base do capítulo foi sincronizada com `main` após a publicação independente do Express (PR #226). A integração ocorreu sem conflitos e passou em 118 testes dirigidos e no build de produção. O PR #231 continua sendo a entrega do História, ainda aberta.
