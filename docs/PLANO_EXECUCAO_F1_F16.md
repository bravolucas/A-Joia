# A JOIA | Plano de execução F1–F16

**Versão consolidada 1.6 • 12 de dezembro de 2026 • Treinador História V2**

> **Revisão 1.6 (12/12/2026, 17h UTC):** a branch `claude/practical-sagan-gtrq4y` (PR ainda não aberto) recebeu três frentes, sem simulação extra por rodada. **Desempenho e arquivo (F16):** benchmarks de 9, 30 e 45 temporadas; cópia do save e gravação reaproveitando temporadas encerradas, que passaram a ter registros próprios no IndexedDB; planejamento de reforços da IA de 1,29 s para 0,47 s por fechamento. Suíte completa de navegador aprovada (573/573). **Design "mesa do treinador", estilo FM (F10.5/F16):** clube em números na visão geral; Escritório como caixa de entrada; tabelas densas com cabeçalho fixo (elenco, vestiário, mercado); perfil com barras; comissão, imprensa e calendário reorganizados; central de treinadores como lista de vagas. **Estatísticas (F14.3):** minutos, G+A/90 e nota média do elenco na aba Estatísticas, ordenação por coluna e filtro por posição. **Decisão de produto do dia:** jovens da academia que jogam como profissionais ficam registrados no arquivo e nas estatísticas, mesmo de volta à base; aparecem com o selo "Base" (detalhe em F14). Continuam aguardando decisão: proposta 3, F11.4, convocação manual F12 e F2.2.

> **Revisão 1.5 (11/12/2026, 15h UTC):** a branch `claude/practical-sagan-gtrq4y` incorporou a `main` atual (#282, #283, #284 e #293: nacionalidades, decisões F1–F16, atributos F1.2 e piloto F3 calibrado) e soma doze subentregas desde o #281. São elas: trava técnica de 45 atletas (F8.5), histórico de mandatos, coletivas e renovações da base delegadas (F7.3), Observar e ações do próprio elenco pela ficha (F8.7/F10.6), catálogo de nomes de regens por nacionalidade, métricas por 90 minutos (F14.3) e currículo do treinador com idiomas e regiões (F11.1). Lista e validação na seção 5.3. Os PRs #302–#305 (F8/F13) seguem abertos e fora desta branch.

> **Revisão 1.3:** quatro subentregas novas no mesmo candidato: F1.3 (personalidade e traços ocultos derivados, relatório só por faixas), F2.6 (aposentadoria anunciada, coerente com a regra real), F3.2 (autoria individual de passes e duelos no piloto) e F4.5 (ajustes táticos durante o jogo). Detalhes na seção 5.1.
>
> **Revisão 1.2:** candidato integrado na branch `claude/practical-sagan-gtrq4y`, com todos os PRs das fases, a correção do #257 e quatro subentregas novas (F8.7, F9.1, F10.1, F15.4). Detalhes na seção 5.1.
>
> **Revisão 1.1 (10/12/2026, 20h30 UTC):** estado dos PRs conferido ao vivo no GitHub (seção 5), riscos de integração verificados nos diffs (seção 4.1), decisões de produto pendentes (seção 2) e ordem operacional revista (seção 4). As demais seções seguem a versão 1.0.

Documento mestre de produto, arquitetura, implementação e homologação. Referência: plano técnico inspirado no Football Manager, ampliado pelo adendo do dossiê e pelas decisões de desenvolvimento tomadas nas conversas. Não é uma declaração de conclusão nem de publicação das funcionalidades.

## 1. Objetivo e escopo

Transformar o Treinador História em um simulador de gestão esportiva profundo, coerente e responsivo, preservando a identidade visual azul do A JOIA, a liberdade de decisão do treinador e a continuidade dos saves. O objetivo é usar os princípios de gestão do Football Manager como referência, sem copiar interfaces, fórmulas proprietárias ou conteúdo protegido.

O mesmo sistema deve servir tanto ao treinador que inicia uma carreira diretamente quanto ao atleta do Modo História que se aposenta e vira técnico. O Treinador Express continua sendo a sequência simples e anual do Jogador Express, sem receber a complexidade do História. Jogador História, Jogador Express, Completo, Desafios e carreiras técnicas legadas não devem sofrer regressões por compartilharem o universo ou o motor.

### Cinco frentes paralelas

| Frente | Fases | Resultado esperado |
|---|---|---|
| 01 · Atletas e formação | F1–F2 | Ficha, atributos, evolução, base e aposentadoria |
| 02 · Motor esportivo | F3–F5 | Partidas, tática, treino e medicina |
| 03 · Gestão profissional | F6–F9 | Vestiário, comissão, mercado e diretoria |
| 04 · Carreira e experiência | F10–F13 | Portal, carreira, seleções e mundo vivo |
| 05 · Histórico e qualidade | F14–F16 | Análise, recordes e homologação |

**Estratégia:** desenvolver blocos maiores em branches independentes ou empilhadas; começar as fases em paralelo, mas integrar contratos de dados e dependências na ordem necessária. Abrir uma fase não equivale a concluí-la. F1–F10 são o núcleo do plano original; F11–F16 são as expansões formalizadas no adendo.

## 2. Arquitetura, limites e pré-requisitos

### Contratos transversais

- O OVR continua sendo a referência compatível com o universo atual; CA/PA, atributos, posições e funções devem evoluir sob um contrato versionado, determinístico e sem alteração silenciosa da força dos clubes. A escala de 35–99 para 1–200 é uma proposta implementada na F1 inicial (inclui jovens abaixo de 40); o modelo definitivo deve ser calibrado.
- Utilizar IDs estáveis de atletas, clubes e competições, sementes por carreira/ano/partida, registros de eventos únicos e funções puras onde possível. A interface consulta a fonte canônica; não duplica o motor nem inventa dados ausentes.
- A ativação do motor experimental segue as condições do História V2 e a escolha por sessão descrita na decisão D3.
- Estado diário detalhado apenas para o elenco controlado; liga do usuário e ligas relevantes com simulação intermediária; demais ligas com motor agregado e evolução anual. Mesma regra competitiva essencial, sem bônus artificial ao usuário. Guardar eventos de forma compacta e calcular relatórios sob demanda.
- Preservar histórico, títulos, contratos e dados reais. Não reescrever partidas antigas para preencher métricas inexistentes. Verificar backup, integridade após recarga e regressões dos modos legados. A migração de carreiras em andamento fica para uma etapa futura.

### F0.1 e Capítulo 6: dependências de infraestrutura

- F0.1 A: impedir propostas sem caixa, folha ou capacidade legítima; reservar recursos de ofertas formais, expirar e liberar reservas; registrar venda, compra, dívida e parcelas sem dinheiro fictício. Interesse não é proposta formal. PR #258 integrou parte dessa frente; auditar concorrência e reservas globais.
- F0.1 B: liberdade de mercado e escalação de emergência. Profissionais aptos → improvisar profissionais → convocar temporariamente jovens reais elegíveis → improvisar jovens → jogar com 7–10 → W.O. abaixo de sete conforme política/regulamento. Não bloquear venda pela mera ausência de posição nem fabricar gols/minutos em W.O. A IA deve tentar reposição legítima. Auditar todas as rotas de liga, copa e mercado antes de remover guardas remanescentes.
- Capítulo 6: otimização de saves com IndexedDB, abertura seletiva por slot, recuperação, exportação, Museu e Completo (PR #257). Continuar medição, integridade e testes antes da ativação padrão. Não há uma fase formal F0.2 no adendo.

### Decisões de produto de 11/12/2026

| # | Decisão | Aplicação |
|---|---|---|
| D1 | Football Manager como referência principal. EA Sports FC/FIFA e outros simuladores de gestão como referências complementares. | Usar atributos, perfis por posição e distribuições observáveis. Documentar a edição, a amostra e as fontes. Ajustar os pesos do A JOIA usando as próprias simulações e verificar a preservação do OVR. |
| D2 | Homologar esta etapa com carreiras novas. | Adiar a migração de carreiras em andamento. Manter os testes de salvar, recarregar e recuperar carreiras, além das regressões dos demais modos. |
| D3 | Motor experimental F3/F4 desligado por padrão. | Ativação voluntária por partida manual elegível do História V2, antes do início e com as duas escalações confirmadas. A escolha pertence à sessão da partida. A simulação automática usa o motor convencional. A adoção como padrão depende de calibração e homologação. |
| D4 | Um cargo por vez. | Um treinador empregado pode avaliar uma proposta de seleção. O aceite registra a saída voluntária do clube e a posse na seleção na mesma transição. Recusar mantém o vínculo vigente. |

## F1 — Atributos e ficha dos atletas

**Objetivo:** criar um perfil técnico individual consistente, que sustente as decisões do motor, do treinador e da IA sem perder compatibilidade com o OVR existente.

**Dependências:** base de identidades e save; nenhuma fase funcional anterior. Alimenta F2, F3, F4, F6, F7 e F8.

### Entregas e sequência

- F1.1 — Normalizar CA/PA (1–200) e atributos (1–20), com mapeamento monotônico, extremos completos, potencial desconhecido nulo e OVR canônico. Não confundir capacidade interna com nota exibida.
- F1.2 — Expandir os 15 atributos iniciais para um conjunto completo de técnicos, mentais, físicos e de goleiro, inspirado nas categorias do FM; definir pesos por posição e função, orçamento de habilidade, precisão e recalibração. Empacotar em esquema versionado e compacto, com decodificação sob demanda.
- F1.3 — Personalidade e atributos ocultos: consistência, jogos importantes, propensão a lesões, adaptabilidade, versatilidade, profissionalismo, ambição, lealdade, pressão e demais traços úteis. Derivar rótulos e movimentos preferidos; preservar o comportamento antigo onde necessário.
- F1.4 — Pé dominante, altura, aptidão posicional e funções com/sem bola; separar dado cadastral confirmado de projeção simulada. Não inventar medidas reais nem conceder aptidão automática por nota técnica.
- F1.5 — Ficha individual com atributos coloridos, estrelas/faixas de habilidade e potencial, comparação por função, histórico de evolução, links e contexto do clube. Atletas externos recebem conhecimento limitado pelos relatórios F7.
- F1.6 — Gerar perfis determinísticos para ativos e newgens e sincronizar mudanças de OVR até a F2 plena. A migração de carreiras em andamento fica adiada (D2). Remover pacote dispensável após aposentadoria, preservando o histórico.

### Situação e critérios de aceite

Base inicial no PR #270; integração F1–F2 no #276: escalas derivadas, sete funções, comparação de atletas aptos e ficha de formação. **F1.3 (candidato integrado):** nove traços ocultos derivados de forma determinística (sem gravar no save), rótulo de personalidade e relatório da comissão apenas por faixas. Expansão completa de atributos (F1.2) e calibração ainda pendentes. Não confundir a projeção 1–20 atual com um motor interno completo de CA/PA.

**Aceite:** monotonicidade e limites testados; OVR e força preservados pelas escalas derivadas; ausência de PA exato na interface de scouting; identidade e aptidão intactas; geração determinística; perfil após salvar/recarregar idêntico; teste de newgens e aposentados; interface desktop/mobile; consumo dentro do orçamento F16.

## F2 — Desenvolvimento, formação e envelhecimento

**Objetivo:** evolução progressiva e plausível dos atletas durante toda a carreira, com crescimento individual, formação de jovens e declínio relacionado à idade.

**Dependências:** F1; F5 para treino, F7 para staff de base, F8 para empréstimos e F9 para instalações. Pode avançar com fatores neutros até essas integrações.

### Entregas e sequência

- F2.1 — Evolução fracionária por atributo: idade, margem até PA, personalidade, profissionalismo, estrutura, minutos, rendimento e treino. Perfis precoce, regular e tardio; declínio físico gradual e específico por posição, sem impedir regressão quando não há folga de potencial.
- F2.2 — Elenco do usuário evolui nos meses do calendário; mundo agregado executa a mesma função em 12 passos no fechamento. Gravar progresso acumulado e período já aplicado; no fechamento contabilizar apenas saldo não aplicado, evitando dupla evolução. Transferências e empréstimos preservam o estado correto.
- F2.3 — Medir minutos e desempenho em súmulas válidas, com cobertura explícita e contexto de lesão, suspensão, chegada intermediária e clube. Treino do clube não comprova presença individual. Dados ausentes são neutros, não zero.
- F2.4 — Peneira anual por país e data; rating de formação nacional, estrutura, diretor de base e personalidade. Turmas e faixa de PA coerentes, potencial excepcional raro; promoção por mérito e orçamento. Convocação temporária usa o ID do jovem e não é promoção automática.
- F2.5 — Empréstimos de desenvolvimento com objetivo de nível/minutos, relatórios do cedido, retorno e plano de sucessão. Aprendizado gradual de posição e função por treinamento e utilização real; não altera cadastro por mera escalação improvisada.
- F2.6 — Aposentadoria anunciada no curso da temporada (`vaiAposentar` ou equivalente versionado); transição elegível para treinador/staff; eliminar atributos permanentes desnecessários sem apagar carreira, títulos ou recordes.
- F2.7 — Ficha de evolução, tendência, histórico por temporada/mês, formação, relatórios da academia e empréstimos; exibir lacunas e potencial observado, não PA exato.

### Situação e critérios de aceite

**Nomes de regens (candidato integrado):** catálogo próprio por nacionalidade (`src/dados/nomesNewgen.js`, 86 países, cerca de 40 a 200 nomes e sobrenomes por país, nomes compostos e segundo sobrenome hispânico/lusófono sorteados sem consumir aleatoriedade extra). Irlanda do Norte deixou de receber nomes persas e o Irã, nomes marroquinos. Em 15 temporadas simuladas, os nomes distintos subiram de 1.613 para cerca de 9.050 em ~9.300 regens (repetição de 96,7% para ~5%). Nomes já gravados em saves não mudam.

PRs #264, #276 e #277: curvas fracionárias e perfis de desenvolvimento, integração anual, histórico de OVR e acompanhamento mensal de minutos/treinos confirmados. O OVR permanente ainda muda no fechamento anual; registrar meses não significa evolução mensal executada. **F2.6 (candidato integrado):** aviso de aposentadoria ("encerra"/"avalia") na ficha e no portal, verificado contra a regra real em 3.000 casos; não altera a regra. Restam aplicação mensal real (F2.2), aprendizado, peneiras e empréstimos.

**Aceite:** curvas determinísticas e plausíveis em diferentes idades, PA respeitado, nenhuma dupla aplicação após recarga ou fechamento, preservação de transferidos e jovens, geração populacional sustentável, 30/45 temporadas e regressão dos modos fora de escopo.

## F3 — Motor de partidas

**Objetivo:** substituir a dependência exclusiva de força agregada nas partidas detalhadas por simulação causal de eventos, com resultado e estatísticas provenientes do mesmo motor.

**Dependências:** F1; F4 para instruções, F5/F6 para condição e moral. Mundo agregado mantém motor leve; igualdade de princípios competitivos entre IA e usuário.

### Entregas e sequência

- F3.1 — Motor determinístico por partida e minuto: posse, passe, risco, recuperação, duelo, transição, movimentação e finalização. Separar qualidade da chance (xG) da execução, com influência de atributos, contexto e oposição.
- F3.2 — Atribuir autoria e assistência com identidades efetivamente em campo, posição, minuto e posse. Defesas, cartões, substituições, lesões e prorrogação respeitam o registro canônico. Não reconstruir eventos antigos como se fossem reais.
- F3.3 — Calcular estatísticas coletivas/individuais, notas, xG/xA e participação a partir dos eventos; vincular placar, autoria e súmula. Eventos de W.O. são administrativos e não geram gols/minutos fictícios.
- F3.4 — Sessão manual por blocos, pausa e retomada, substituições, instruções e prorrogação; semente independente do tamanho do bloco. Motor automático e manual devem compartilhar regras, sem vantagem oculta ao usuário.
- F3.5 — Campo 2D e replay do evento registrado, não uma nova simulação. Narrativa, painel de estatísticas, acontecimentos e participação individual. Não prometer motor 3D antes de decisão de escopo.
- F3.6 — Arquivar eventos compactos com ID, versão e cobertura; parametrizar por liga, calibrar gols, finalizações, posse, passes, duelos, cartões e lesões. Medir custo por partida e limitar processamento mundial.

### Situação e critérios de aceite

PR #271: conversão de chances por atributos com piloto desligado por padrão. #278: dois intervalos simulados de 30 segundos por minuto, posse/passes/duelos agregados e influência limitada no volume de chances. #279: ativação voluntária na sessão manual antes do início. **F3.2 (candidato integrado):** autoria individual de passes e duelos, distribuída a partir dos totais por minuto (somas individuais = totais do time), com semente própria. Arquivamento completo, fluxo automático, calibração e validação visual ainda pendentes.

**Aceite:** placar igual aos gols registrados; posse soma 100%; passes certos ≤ tentados; autoria só de jogadores ativos; recarga e simulação em blocos reproduzem os eventos; adversário sem ficha não recebe estatística fictícia; simulações em lote e benchmarks F16; piloto desligado mantém comportamento convencional.

## F4 — Táticas, formações e funções

**Objetivo:** permitir que o treinador controle o comportamento coletivo e individual, criando identidade tática e respostas reais ao adversário.

**Dependências:** F1 e F3; F5 para familiaridade e carga; F7 para analista e especialistas.

### Entregas e sequência

- F4.1 — Duas organizações (com/sem bola) para o mesmo onze, com campo visual, posição e função, goleiro preservado, instruções de pressão, largura, ritmo e linha defensiva. Separar seleção de jogadores de organização tática.
- F4.2 — Funções com pesos de atributos e adequação por fase; instruções individuais, ocupação de espaços, equilíbrio, saída de bola, transições, pressão e reação à estratégia adversária. Improviso temporário não dá aptidão permanente.
- F4.3 — Estilos e presets copiáveis, editor flexível, escalação e banco; comparação de formação e alertas de conflitos. Permitir reorganização após substituições ou expulsões, sem jogadores duplicados ou mudança inválida de goleiro.
- F4.4 — Familiaridade tática por áreas (oito grupos como proposta de design), evolução com treino e continuidade; complexidade tem custo quando o elenco não domina a estratégia. Nenhum preset oferece vitória garantida.
- F4.5 — Ajustes durante o jogo: instruções, funções, corredor, espaços, gritos e reação ao adversário; só efeito em minutos futuros, com histórico da decisão e continuidade após recarga.
- F4.6 — Bolas paradas: rotina ofensiva/defensiva, cobradores, papéis, alternativas e especialista. IA escolhe postura por atributos, força, tabela, forma, placar e estilo do treinador; recrutamento F8 considera encaixe.

### Situação e critérios de aceite

#271 contém contrato inicial de táticas; #278 liga instruções ao motor piloto; #279 implementa editor responsivo pré-jogo, duas formações, estilos e quatro controles. A edição não muda a aptidão cadastral; não está integrada ao fluxo automático. **F4.5 (candidato integrado):** ajustes após o apito, validados contra quem está em campo (inclusive após trocas), goleiro preservado, efeito só nos minutos seguintes, histórico `ajustesF4` no save e limite de 5 ajustes; com expulsão ou lesão sem reposição o ajuste fica indisponível. A organização espacial ainda é simplificada.

**Aceite:** mesmas onze identidades nas duas fases; goleiro e integridade do elenco preservados; instruções válidas e efeitos limitados; comparação entre estratégias sem exploits; mudanças durante o jogo não alteram passado; presets, rotinas e IA funcionam; usabilidade em telas pequenas e grandes.

## F5 — Treinamento, condição física e departamento médico

**Objetivo:** conectar preparação, descanso, condição e risco médico ao calendário real do jogo e ao desenvolvimento do atleta.

**Dependências:** F3, F4; integração com F2, F6 e F7. Estado detalhado restrito ao elenco controlado.

### Entregas e sequência

- F5.1 — Cronograma de sete dias, com sessões técnicas, táticas, físicas, bolas paradas, descanso, recuperação e partidas; presets leve/normal/alta e editor copiável. Considerar datas confirmadas e distinguir prévia de execução.
- F5.2 — Executar sessões conforme relógio simulado, inclusive calendário congestionado, folgas e virada de mês. Registrar sessão por chave única e contabilizar carga sem duplicar treino pré-jogo existente. Permitir delegação ao preparador vigente.
- F5.3 — Condição, ritmo, fadiga e prontidão individuais; recuperação proporcional ao intervalo, carga, minutos, atributos e histórico. Feedback semanal e alertas de sobrecarga. Efeito temporário não altera OVR natural.
  - **Entregue (parcial, sem simulação extra):** alerta do preparador físico no Escritório (`alertaCondicaoF5` em `escritorioF10.js`), derivado da fadiga já existente (`disponibilidadeFisicaHistoria`) na data do próximo jogo de liga/copa/playoff; lista quem chega abaixo de 75% de condição, exclui lesionados e emprestados, uma mensagem por compromisso (categoria Médico). Relatório semanal do preparador (`sobrecargaSemanalF5`): só em semana com 2+ jogos nos 7 dias até o último jogo; aponta quem acumulou 270+ minutos, sem emprestados e sem duplicar partida. Ritmo de jogo (`ritmoJogoF5`): quem atuou em 2+ dos 4 jogos anteriores e ficou os últimos 4 sem minutos estando disponível (sem lesão nas datas e sem suspensão); a chave é o grupo de atletas, então não repete a cada rodada; sem registro de minutos não conclui nada. Numa temporada real de Série C (38 rodadas): 4 alertas de condição, 3 relatórios de sobrecarga e 4 de ritmo; Escritório ~2,5 ms por consulta. Testes em `fm-f10-escritorio.test.mjs`. Pendente por decisão de balanceamento: efeito do ritmo no desempenho em campo (hoje só informativo).
- F5.4 — Treino individual por posição, função e atributo; metas e evolução mensal F2. Jogadores afastados ou em reabilitação não realizam sessões incompatíveis; presença individual exige registro.
- F5.5 — Lesões por propensão, carga, histórico e contexto; diagnóstico, duração, tratamento, reabilitação e retorno gradual. Integração com disponibilidade da escalação e substituições emergenciais, sem divergência entre liga e copas.
- F5.6 — Qualidade da comissão, avaliação das sessões, planejamento da preparação com/sem bola e bola parada; recomendações explicáveis, sem garantir vitória. Interface semanal, relatórios e histórico médico.

### Situação e critérios de aceite

#271: função pura de microciclo, descanso, recuperação e carga. #277: prévia de sete dias no calendário, vinculada aos compromissos conhecidos e plano vigente; acompanhamento de treinos já aceitos pelo motor médico. Ainda não há execução diária de novas sessões nem contabilidade individual de frequência ou integração mensal permanente.

**Aceite:** jogos prevalecem sobre treino; descanso e recuperação coerentes; nenhuma sessão duplicada na recarga; lesão e retorno respeitam a data e elegibilidade; carga e efeito de treino limitados; calendário congestionado e delegação testados; evolução F2 não duplicada; performance e UI verificadas.

## F6 — Vestiário, moral, liderança e comunicação

**Objetivo:** criar relações profissionais entre treinador e elenco, com consequências proporcionais ao cumprimento de acordos e ao comportamento real.

**Dependências:** F1 e F5; F8 para pedidos de saída e contratos; F9 para confiança institucional.

### Entregas e sequência

- F6.1 — Moral individual separada de traços permanentes; calcular impacto relativo ao contexto coletivo. Hierarquia, capitão, vice, líderes e grupos com critérios explícitos. Não inferir amizades ou conflitos de nacionalidade.
- F6.2 — Papéis de titular, rotação e reserva; metas de minutos mensuráveis (referências iniciais 70%, 40%, 15%). Janela de avaliação, amostra mínima, prazo e exclusão de afastamentos comprovados. Não penalizar impossibilidade alheia.
- F6.3 — Ampliar promessas negociáveis: minutos, gols, assistências, notas de treino, aprendizado de posição, desenvolvimento no empréstimo, renovação e status. Registros únicos com prazo e consequência mensurável; permitir honra real ao acordo.
- F6.4 — Pauta de conversas individuais, respostas contextualizadas, preleções, reuniões e coletivas. Personalidade, confiança e mérito influenciam resultados calibrados; conversar não apaga evidência, não compra moral e não garante titularidade.
- F6.5 — Insatisfação, pedidos de saída, agentes e negociação com F8; nenhuma venda automática sem regra/ação legítima. Histórico de interações e alertas agrupados no portal.
- F6.6 — Impacto moderado na partida e no grupo; moral coletiva reconciliada com a individual sem contabilizar duas vezes. Interface de satisfação, motivos, compromissos, liderança e prioridade.

### Situação e critérios de aceite

#272: pauta de conversas baseada em minutos, correção de participação em prorrogação e integração aos fundamentos de moral já existentes. #280: respostas de ouvir, reavaliar oportunidades e reconhecer saída; pauta integrada à tela do vestiário. Não modifica promessa ou moral automaticamente; faltam metas ampliadas, preleções, grupos avançados, efeitos por personalidade e homologação.

**Aceite:** registros de conversa idempotentes, acordos preservados, pedido de saída não cancelado por clique, amostra mínima respeitada, suspensões/lesões tratadas, contexto clube/temporada válido, nenhuma ação durante partida bloqueada, feedback compreensível e impacto competitivo calibrado.

## F7 — Comissão técnica, delegação e scouting

**Objetivo:** ampliar o trabalho da comissão e o conhecimento progressivo sobre atletas, com recrutamento orientado por objetivos e limites reais.

**Dependências:** F1 e F5; F4 para análise e bolas paradas; F8/F9 para gestão de recursos e staff.

### Entregas e sequência

- F7.1 — Cadastro de profissionais com identidade, atributos de treino, mentais, médico, conhecimento, julgamento, estilo e especialidade; contratos, salários e mercado de staff. Migrar cargos existentes sem inventar contratos.
- F7.2 — Expandir cargos: auxiliar, preparadores, olheiros, analista de adversário, diretor de base, diretor esportivo e treinador de bolas paradas. Comissão pessoal do treinador pode acompanhá-lo quando contratualmente viável.
- F7.3 — Delegação separada de treino, escalação, substituições, scouting, amistosos, coletivas e renovações da base. Mandato por profissional/clube/ano, limite, revogação e histórico; não autoriza compra/venda implicitamente.
  - Feito (histórico): cada delegação efetiva de treino, escalação, substituições e scouting registra área, ação (delegado/ajustado/revogado), responsável, cargo, limite, clube e temporada em `historicoMandatosF7` (últimos 40), exibido na Comissão técnica. Repetir o mesmo estado ou falhar na configuração não registra nada. Coletivas pós-jogo: delegáveis ao auxiliar (`delegacaoImprensaHistoria`); ele responde à entrevista do jogo recém-registrado com prudência (responsabilidade em crise, cautela nos demais temas), marcada como dele. Renovações da base: mandato do auxiliar com limite de 1 a 5 renovações por temporada (`delegacaoRenovacaoBaseHistoria`); com a janela aberta (pré-temporada ou intermediária) renova por 3 anos jovens formados no clube (até 23 anos) em último ano de contrato, por ordem de potencial, com as mesmas regras de luvas e teto da renovação manual; registrado no histórico; não compra, vende nem dispensa. Amistosos: sem objeto no História V2, porque o calendário do clube não tem amistosos (só seleções e o evento de convite). A delegação depende de criar amistosos de pré-temporada no calendário (F5), decisão de produto ainda não tomada.
- F7.4 — Névoa de atributos externos: nível de conhecimento, relatórios iniciais e aprofundados, faixas de OVR/PA e atributos 1–20; expiração e atualização por mudança de clube/temporada. Limite de armazenamento, sem exposição de valor interno exato.
- F7.5 — Missões por função, atributos mínimos, idade, região/liga, tipo de negócio, custo, prioridade e prazo. Prévia, autorização, observação ao longo do calendário, relatório e lista de recomendados/quase compatíveis. Ordenação apenas por dados conhecidos.
- F7.6 — Relatórios de partida, adversário, treino e mercado integrados; recomendações explicáveis e delegação conforme qualidade do profissional. Interface de staff e scouting, comparação e histórico das missões.

### Situação e critérios de aceite

#272: bandas de atributos após aprofundamento. #280: missões por posição, idade, liga e limite de relatórios, com chave de autorização e créditos compartilhados, mandato de olheiro e histórico por temporada; bandas exibidas na pesquisa e comparação. A missão atual emite relatórios imediatamente após autorização; ainda não avança ao longo do calendário. Teste específico do mandato delegado incluído (limite próprio, registro do responsável, revogação, troca ou ausência de olheiro e bloqueio durante a partida); validação visual pendente. **Relatório do adversário (F7.6, candidato integrado):** no pré-jogo de liga da História V2, um bloco recolhível mostra o que a temporada já registrou do rival: posição, pontos e jogos na tabela, campanha em casa e fora, últimos 5 resultados (incluindo o jogo contra você) e artilharia pelos autores de gol das súmulas arquivadas, com o número de jogos que têm autores (`relatorioAdversarioF7`). Somente leitura, ~2 ms; não simula nem estima, e o total de jogos e gols bate com a tabela. Teste de navegador com carreira real no meio da temporada em 390 e 1366 px. Recomendações do analista e qualidade do profissional ficam para depois.

**Aceite:** créditos nunca excedidos, prévia não cobra, autorização obsoleta rejeitada, missão não repetida, informação oculta preservada, mandato expirado não executa, nenhum contrato ou caixa alterado por observar, relatórios expiram corretamente, interface utilizável em mobile.

## F8 — Mercado de transferências e planejamento de elenco

**Objetivo:** criar um mercado acessível, dinâmico e competitivo, com liberdade esportiva e viabilidade econômica para usuário e IA.

**Dependências:** F0.1 A/B, F1, F7; F9 para compromissos financeiros, F6 para insatisfação e F2 para empréstimos.

### Entregas e sequência

- F8.1 — Planejador do elenco atual e das duas próximas temporadas: carências, funções, idade, contratos, academia, sucessão e alvos hipotéticos. Filtros globais por nome, clube, liga, posição, idade, nacionalidade, salário, valor, contrato, empréstimo, OVR/PA observado.
- F8.2 — Clubes anunciam necessidades e orçamento, recebem ofertas compatíveis; permitir oferecer atletas ao mercado, negociar com vários compradores, intermediários e agentes. Interesse não garante proposta ou contratação.
- F8.3 — Propostas formais com reserva de caixa, folha e vagas quando aplicável, expiração, cancelamento, contraproposta, concorrência entre clubes e prazo de janela. Reavaliar elegibilidade e valores na confirmação, inclusive negócios simultâneos.
- F8.4 — Pacote contratual: transferência, salários, luvas, duração, parcelas, bônus, multa, cláusula de revenda, opções de compra e empréstimos. Separar valor de mercado de preço pedido. Avaliar custo total, compromisso futuro e capacidade de cada clube.
- F8.5 — IA recruta por necessidades, atributos/função, tática, reputação, forma, potencial, minutagem, liderança e custo; reposição de saída e contratações ao longo da janela. Não bloquear usuário por limite posicional universal; manter restrições legítimas e alertas de carência.
  - Feito (elenco do usuário): a trava de 30 atletas bloqueava 100% das compras, empréstimos e promoções em 19 clubes reais que começam com 31–38 atletas (Atlético-MG e Novorizontino 38, São Paulo 36). Agora é uma trava técnica de 45 (`LIMITE_ELENCO_HISTORIA`); caixa e teto salarial são o limite real. As regras de ocupação da IA (30) não mudaram.
- F8.6 — Empréstimo para desenvolvimento com objetivo de minutos e nível, salário compartilhado, retorno e opção; preservar identidade e vínculo. Negociações atômicas com histórico e obrigações no clube, mesmo após troca de técnico.
- F8.7 — Central de mercado e Dia D, lista de observação, propostas agrupadas por atleta, comparação, alertas e decisão explícita; pesquisa eficiente sem entrar clube por clube.
  - Feito (ficha → lista de observação): o botão Observar na ficha de qualquer atleta usa a lista de observação do scouting (gratuita, limite 40), com a mesma elegibilidade da pesquisa; a carreira ativa aplica a ação validada por clube e temporada.
  - Feito (atletas do próprio elenco): a ficha oferece Renovar contrato (contrato ≤ 2 anos, janela aberta ou intermediária, uma vez por temporada) e Pôr/Tirar da venda; renovar abre a mesma confirmação da aba Elenco e pôr à venda leva à linha do atleta. Cada tela consome só os pedidos que trata.
  - Feito (F8.3, prazo das propostas, decisão de 12/12/2026): na História V2 a janela da pré-temporada tem calendário próprio de 28 dias, sem partidas (`janelaOfertasF8.js`). As propostas chegam em dias sorteados de forma estável (cerca de 1/3 no dia 1) e valem por até 7 dias; atleta posto à venda recebe propostas em 1 a 3 dias. "Avançar até o próximo evento" pula para a próxima chegada, o último dia de uma proposta ou o fim da janela. Vencido o prazo, a proposta expira; "Começar temporada" segue liberado a qualquer momento e as pendentes se perdem (aviso no painel). Proposta por atleta que pediu para sair e expira sem resposta reduz a moral dele em 6 pontos na temporada. Saves antigos e outros modos seguem sem relógio. Testes: `fm-f8-janela-ofertas` e spec de navegador em 390 e 1366 px.
  - Feito (F8.3, janela intermediária, decisão de 12/12/2026: propostas ao longo da janela com os jogos acontecendo): a janela intermediária vira uma série de paradas do calendário (`ofertasIntermediariasF8.js`). Na primeira parada (a abertura de sempre) sorteia-se, de forma estável, até 4 interessados e o dia de chegada de cada proposta (cerca de 1/3 na abertura, o resto até o dia fiscal 195), com prioridade a quem pediu para sair e a quem está à venda. Com o calendário retomado, os jogos seguem e o calendário volta a parar no dia de uma chegada ou no último dia de uma proposta pendente, sempre antes do jogo daquele dia; parada sem nada a decidir (comprador desistiu) não interrompe. Cada proposta é formada no dia em que chega, pela rota da venda intermediária (destino, valor, caixa, vaga e projeções daquele dia, com reserva entre propostas), vale 7 dias e só pode ser respondida com o calendário parado; aceitar revalida o mesmo comprador no dia. Até 3 propostas e 6 consultas por janela. Entre as paradas, o Escritório mostra a proposta aguardando e o prazo ("vence em N dias"); vencida, expira e frustra quem pediu para sair. Cada parada reaproveita as validações do piloto intermediário para a data dela (renovações seguem limitadas a uma por atleta e ano); o jogo de copa disputado pela tela de copa também respeita as paradas. Testes: `fm-f8-ofertas-intermediarias` e `fm-f8-janela-intermediaria-temporada` (temporada real de 38 rodadas, com paradas nos dias 168, 174, 180, 186, 192 e 195).
  - Correções encontradas no caminho: (1) com as copas do clube encerradas cedo, o marco futuro "Fim do campeonato" impedia a janela intermediária de abrir e bloqueava toda operação dela; agora só esse marco, com todas as copas encerradas, deixa de bloquear (`marcoBloqueiaMercadoHistoria`), qualquer outro marco segue bloqueando. (2) A consulta de venda intermediária validava a projeção do mundo para todos os clubes candidatos antes de escolher; agora ordena pelos critérios baratos e para no primeiro viável, com o mesmo clube escolhido (de cerca de 14 s para menos de 2 s por consulta na temporada testada).

### Situação e critérios de aceite

#273: shortlist por carência, dados conhecidos, orçamento conjunto, margem salarial e vagas, exibida no planejamento. É estimativa, não oferta nem reserva de verba. Mercado anterior já possui compra, venda, empréstimo, renovação e filtros; aprofundar contrapropostas, concorrência, reservas globais, cláusulas e IA. F0.1 deve ser auditada conjuntamente. **F8.7 (candidato integrado):** propostas pendentes agrupadas por atleta, com número de propostas, melhor oferta definitiva e pedido de saída. Só no História V2; ações inalteradas.

**Aceite:** nenhuma contratação sem financiamento, saldo/folha coerentes, reservas liberadas na expiração, transação idempotente, identidade preservada, nenhuma venda proibida só por posição, liberdade nas duas janelas, IA sem dinheiro fictício, filtros úteis, carreira longa sustentável.

## F9 — Diretoria, economia e gestão institucional

**Objetivo:** simular a sustentabilidade esportiva e financeira do clube, com objetivos contextualizados e relação profissional transparente.

**Dependências:** F0.1, F6; F8 para contratos, F7 para staff, F2 para estrutura de formação.

### Entregas e sequência

- F9.1 — Projeção de caixa por 12 meses e compromissos plurianuais: receitas, folha, dívidas, parcelas, cláusulas, bônus, premiação, transferências e custos de staff. Distinguir saldo disponível de compromisso futuro; dado desconhecido não é zero.
- F9.2 — Orçamento de transferências e salários por contexto, reserva e liquidez. Déficit pode resultar em pressão ou medidas institucionais segundo regras explícitas, nunca permitir proposta sem cobertura nem inventar sanções.
- F9.3 — Visão do clube em áreas esportiva, financeira e de desenvolvimento, objetivos com prioridade/obrigatoriedade, metas por porte, promoção/rebaixamento, calendário, sucessão e política etária. Reaproveitar `exigenciasTecnico` e perfil institucional.
- F9.4 — Confiança por área, notas e segurança no cargo; avaliação de mérito contextual e transparência do motivo de permanência, renovação ou demissão. Torcida e diretoria 0–100 compatíveis com dados anteriores; não confundir diagnóstico com decisão de demissão.
- F9.5 — Perfis de proprietário e torcida, instalações de treino/base, pedidos de melhoria, orçamento de infraestrutura e evolução do clube. Integrar formação e comissão sem multiplicar bônus artificiais.
- F9.6 — Regulamentos financeiros por competição apenas quando documentados e implementados, incluindo eventual custo de elenco. Painéis de projeção, compromissos, metas, alertas e prestação de contas.

### Situação e critérios de aceite

#273: diagnóstico somente leitura de caixa, folha, teto, margem, dívida, confiança e campanha anterior, com desconhecidos explícitos. Não muda as regras de demissão. F0.1 e finanças V2 são a base. **F9.1 (candidato integrado):** projeção de caixa de 12 meses no diagnóstico, com receitas recorrentes do último balanço, folha vigente, operação e juros, e alerta de caixa negativo. Premiações e transferências não são presumidas, e dado ausente deixa a projeção indisponível. **F9.4 (candidato integrado):** confiança por área (esportiva pela tabela atual contra a meta, com amostra mínima de 6 jogos; financeira por teto, caixa e projeção) e segurança no cargo, sempre marcadas como diagnóstico e não decisão. A área financeira entra no motivo, mas sozinha não muda a segurança. **Compromissos plurianuais (F9.1, candidato integrado):** `compromissosSalariaisF9` soma a folha mensal já contratada nesta temporada e nas três seguintes, pela duração de cada contrato; emprestado ao clube conta só a parcela atual, emprestado pelo clube conta a parcela do dono agora e o salário integral depois; contrato sem duração fica à parte (nunca zero). Aparece em uma linha do diagnóstico do Planejamento; no início real (Série C) o primeiro ano bate com a folha vigente. Transferências são pagas à vista no jogo, então não há parcelas a projetar. **Área de desenvolvimento (F9.3/F9.4, candidato integrado):** terceira área do diagnóstico, `desenvolvimentoF9`, lida do acompanhamento mensal F2 já gravado: parcela dos minutos registrados da temporada jogada por atletas de até 21 anos, com número de jovens e jogos; exige 3 jogos com ficha e marca minutos de atletas sem idade conhecida. É informativa: sem meta de base firmada com a diretoria, não pesa na segurança no cargo. Numa Série C real, após 20 jogos: 19% dos minutos para 5 jovens. Ainda pendentes: cláusulas, objetivos, instalações e regulamentos.

**Aceite:** reconciliação de receitas/despesas, sem saldo fictício, obrigações preservadas após troca de treinador, comparações por porte de clube, alertas explicáveis, metas proporcionais, IA submetida aos mesmos limites, testes de promoção/rebaixamento e 30/45 temporadas.

## F10 — Portal, interface e fluxo de carreira

**Objetivo:** tornar a complexidade da gestão fácil de navegar, com uma central de decisões clara, responsiva e sem interrupções desnecessárias.

**Dependências:** interface de todas as fases; começar cedo, consolidar após integração dos sistemas.

### Entregas e sequência

- F10.1 — Portal com próximos compromissos, pendências, resultados, propostas, avisos, mensagens e decisões prioritárias; agrupar notificações por atleta/assunto e eliminar duplicidades. Ação no item quando possível, com contexto e consequência.
  - F10.1a — **Escritório** (caixa de mensagens do treinador, inspirada na caixa de entrada do FM e na central do Modo Carreira). Escopo aprovado em 11/12/2026:
    1. **Mensagens por remetente e cargo.** Cada item tem remetente identificado: auxiliar, preparador, departamento médico, olheiro, diretoria/financeiro, jurídico/competição (suspensões, inscrições, prazos), atletas (pedidos de conversa, minutagem), imprensa e outros clubes (ofertas). Mensagens de quem tem mandato delegado (F7.3) aparecem como "o auxiliar fez X", com link ao histórico de mandatos.
    2. **Ações dentro da mensagem.** Aceitar, recusar, responder, delegar ou abrir a tela de origem. As ações chamam as mesmas funções da central de decisões e das telas de mercado, elenco, imprensa e comissão; não existe segundo fluxo de ações (F10.6).
    3. **Itens que travam o avanço.** Só o obrigatório bloqueia "Continuar": proposta com prazo, inscrição pendente, entrevista ou coletiva não delegada, decisão contratual que expira. Os demais itens são informativos e não interrompem (F10.2).
    4. **Arquivo com filtros.** Lidas e não lidas, por categoria, remetente, atleta e temporada. Deduplicação por assunto (um item por atleta e assunto, como no portal atual). Armazenamento compacto e limitado; mensagens derivadas de eventos registrados, sem inventar fatos (F13.3/F13.6).
    - Aceite: toda mensagem tem origem rastreável e reproduzível na recarga; nenhuma ação diverge da tela de origem; o bloqueio de avanço só ocorre em itens obrigatórios; Express e legado inalterados; uso confortável em 390 px.
    - Situação (revisão de 11/12/2026): **candidato integrado, parcial**, na branch `claude/practical-sagan-gtrq4y`. `escritorioF10.js` deriva as mensagens do estado já salvo (nada novo no save); o painel "Escritório" substitui "O que precisa da sua atenção" na visão geral do História V2. Express e legado não mudam. Por ponto do escopo:
      1. Remetentes — **feito:** diretoria e secretaria (pendências do portal), jurídico (suspensões, pendurados, contratos no último ano com nomes), departamento médico (lesões vigentes no último dia confirmado e retornos há menos de 7 dias), vestiário por atleta (pedido de saída ou insatisfação com a porcentagem dos minutos prometidos), outros clubes (uma mensagem por oferta pendente), auxiliar, preparador e olheiro (mandatos do ano, renovações da base, coletivas, missões de observação concluídas com quantidade e critérios). Secretaria avisa a janela de transferências (pré-temporada aberta ou intermediária limitada). Com a janela fechada, as ofertas pendentes (que o mercado já não aceita responder e que caducam na virada do ano) viram um único aviso de expiração, sem botões. Inscrições em competições não geram mensagem: o jogo não guarda estado de inscrição, só checa a regra no momento de uma transferência durante a copa, e avisar exigiria inventar dados. Mandatos e coletivas abrem a aba Clube já na seção de origem (histórico de mandatos ou imprensa), conferido no navegador.
      2. Ações — **feito:** ofertas com Aceitar, Recusar e Pedir +15%, pelas mesmas ações `oferta-*` da aba Ofertas, desativadas com a janela fechada e com o erro do mercado exibido. As demais mensagens abrem a tela de origem. Mensagens do vestiário abrem a pauta de conversas da aba Elenco, onde a resposta é registrada pelo fluxo F6 existente (conferido no navegador). A mensagem do jurídico traz "Renovar" para até três atletas, pelo mesmo pedido da ficha (F10.6), que abre a confirmação de renovação da aba Elenco; o botão segue a disponibilidade da ficha (janela e renovação no ano). Conferido no navegador.
      3. Bloqueio do avanço — **atendido pelo fluxo atual, sem código novo.** Só "Definir próximo projeto" e "Retomar decisão em andamento" são obrigatórias, e a central de decisões já as exige antes de avançar. Ofertas, renovações e coletivas não têm prazo próprio no jogo: valem para o ano da gestão e só podem ser respondidas com a janela aberta, por isso não travam o "Continuar". A validade das propostas foi criada no F8.3 (até 7 dias, com relógio da janela): o Escritório mostra o prazo de cada proposta e avisa as expiradas, mas não bloqueia o avanço, porque a proposta vencida apenas expira.
      4. Arquivo — **feito:** lidas e não lidas, filtro por categoria, "Só não lidas", "Marcar todas como lidas", busca por atleta ou clube sem acento e sem caixa, deduplicação por id, e seletor de temporada com as anteriores somente para leitura. Decisão de armazenamento (11/12/2026): lidas e arquivo ficam no navegador, num registro por carreira (`c.codigo`), como os sorteios vistos. Nada novo no save e nenhuma gravação extra do save a cada clique, para o jogo não ficar mais lento; limites de 4 temporadas, 60 mensagens e 200 lidas por temporada. Corrige a chave anterior, por nome do treinador, que fazia uma carreira nova com o mesmo nome herdar lidas. O arquivo guarda o texto das mensagens exibidas na temporada (as que nunca apareceram na tela não entram).
      - Validação: `fm-f10-escritorio` (11 testes); layout conferido no navegador em 390 e 1366 px, sem rolagem horizontal; specs do centro do treinador, da remodelação do treinador e do elenco unificado aprovadas.
      - Integração: o #310 (`feat/f10-pendencias-projetadas`) altera as mesmas linhas de `CentroTreinador.jsx` onde o painel antigo era renderizado e acrescenta a pendência `elenco-projetado`, já mapeada para o jurídico. Ao integrar, manter `EscritorioF10` no lugar de `PendenciasF10` e a prop `onNegociar` em `CabecalhoCentro`.
- F10.2 — Fluxo de avanço simplificado, equilibrado, completo e personalizado; permitir jogo a jogo, principais jogos e avanço até data. Somente decisões obrigatórias interrompem; demais eventos aparecem em resumo ou são delegados.
- F10.3 — Busca global, favoritos, nomes de atletas, clubes e competições clicáveis, histórico de navegação e retorno ao ponto anterior. Consultar dados de múltiplas temporadas sem perder a tela atual.
- F10.4 — Tabelas configuráveis com filtros, ordenação, paginação, busca e colunas úteis; reutilizar componentes de mercado, elenco, calendário e arquivo. Não exigir pesquisa clube por clube.
- F10.5 — Identidade visual própria azul-diamante, hierarquia clara, componentes consistentes e responsivos; acessibilidade, foco, contraste, movimento reduzido, estados de carregamento, erro e vazio. Evitar modais escondidos e ações bloqueadas sem motivo.
  - Pendência registrada em 11/12/2026, a cargo do Diamond (#306/#309/#310): o piloto ainda não cobre o Escritório (`.ctm-escritorio-f10`), a comissão técnica nominal (mandatos) nem a pauta de conversas do vestiário. Nessas telas há seletores nativos sem estilo, títulos sem hierarquia e botões colados aos títulos. Decisão: aguardar o Diamond, sem correção pontual antes.
  - Feito (12/12/2026, a pedido do usuário, antecipando o Diamond na direção "mesa do treinador", referência FM): só CSS e classes, sem novo dado nem simulação. Visão geral com título fixo, "Clube em números" (verba, folha × teto, contratos a revisar, confiança; lido de `diagnosticoDiretoriaF9`) no lugar dos atalhos de navegação e Escritório antes da busca; vestiário em linhas densas; perfil individual com controles lado a lado e barras; tabela do elenco com linhas de 41 px, cabeçalho fixo e contrato vencendo destacado; mercado com métricas em faixa e abas sublinhadas; comissão técnica e imprensa em blocos; calendário com placar centralizado. Correções: coluna de nomes da pesquisa de jogadores encolhia a uma letra por linha (agora mínimo de 150 px) e a barra inferior do celular quebrava a nona área ("Técnicos") em segunda linha.
- F10.6 — Integrar dados dos demais sistemas com carregamento sob demanda; central de decisões permanece fonte canônica, sem criar segundo fluxo de ações. Manter o Express simples e independente.

### Situação e critérios de aceite

#274: central de pendências por estado vigente, com atalhos de decisões, calendário, competições, transferências e contratos. **F10.1 (candidato integrado):** o portal reúne num item por assunto os pedidos de saída e as insatisfações do vestiário (F6) e os alertas financeiros (F9), com atalho para a área. **F10.3 (candidato integrado):** busca global na central do treinador por atletas (ativos e do arquivo, identificados pelo ID), clubes, seleções e competições, sem acentos e a partir de 2 letras; cada resultado abre a ficha existente, com o histórico de navegação e retorno que já havia. Favoritos (até 30, por carreira) guardados no navegador como preferência de interface, fora do save; teste de navegador em 390 e 1366 px confirma busca, favoritos após recarregar e save inalterado. Faltam presets completos e homologação visual integrada das demais telas. **F10.6 (candidato integrado):** a ficha de qualquer atleta, aberta de qualquer tela, mostra "Fazer proposta"/"Oferecer contrato" e "Pedir empréstimo" com a mesma cotação e o mesmo motivo de bloqueio do mercado; ao clicar, o arquivo fecha e a negociação canônica do scouting abre já preenchida, sem enviar proposta nem alterar o save. O pedido vale só para o clube e a temporada atuais e é consumido uma única vez.

**Aceite:** atalhos chegam à tela correta; nenhuma pendência duplicada ou de temporada antiga; usuário entende por que avançar ou parar; zero erros de renderização de objetos React; testagem desktop/mobile (390/1366 px como referências iniciais), navegação por teclado e saves existentes.

## F11 — Carreira profissional do treinador

**Objetivo:** permitir trajetória profissional plausível, com progressão por currículo, liberdade de candidatura e reconhecimento do mérito contextual.

**Dependências:** F6/F7 para competências e comissão; F9 para avaliação do cargo; F13 para mercado mundial de técnicos.

### Entregas e sequência

- F11.1 — Perfil profissional: licenças, competências, estilo, experiência, idiomas/regiões de conhecimento e reputação contextual. Não tornar OVR técnico a nota pública central; usar currículo, mérito e conquistas.
- F11.2 — Progressão de ofertas por desempenho, porte de clube, títulos, promoção, consistência e reputação. Um campeão em liga forte não deve receber apenas propostas inferiores sem justificativa. Oportunidades menores permanecem possíveis por escolha.
- F11.3 — Candidatura livre a toda vaga efetivamente aberta, independentemente do nível superior ou inferior do clube. O clube pode rejeitar por mérito, perfil ou interesse, mas o jogo não impede enviar a candidatura por nível. Distinguir vagas, candidaturas, entrevistas e propostas espontâneas.
- F11.4 — Processo de entrevista, expectativas, contrato, salário, duração, multa, renovação, demissão, saída e desemprego. Não tratar manifestação de interesse como contrato fechado; preservar histórico de passagens e escolhas.
- F11.5 — Comissão pessoal e relacionamentos profissionais, respeitando contratos. Transição de ex-atleta para técnico ou staff; carreira direta e pós-aposentadoria no mesmo motor História, com encerramento voluntário e limite etário conforme regra adotada.
- F11.6 — Histórico de candidaturas, recusas, interesses, empregos, títulos, rankings e reputação regional. Portal mostra vagas abertas e critérios; nenhuma candidatura inventada retroativamente.

### Situação e critérios de aceite

#261 (incluído no pacote #263): remoção de bloqueios artificiais por nível e do limite geral de cinco candidaturas no História V2; uma candidatura por clube/ano e vaga real, mantendo ofertas espontâneas separadas. #274: histórico deduplicado de interesses/recusas. Faltam licenças, entrevistas, contratos ampliados, comissão pessoal e calibração. Candidaturas atuais no fluxo entre temporadas; ampliar janelas depende do desenho do mercado.

**F11.1 (candidato integrado, parcial):** currículo no mercado de treinadores com temporadas concluídas, clubes, regiões (América do Sul, Europa, América do Norte, Ásia) e idiomas (nativo pela nacionalidade; básico com 1 temporada, intermediário com 2–3 e fluente com 4 ou mais na liga do idioma). Somente leitura: não altera mérito, ofertas nem candidaturas. Licenças e competências dependem de decisão de produto.

**Aceite:** candidatar-se a qualquer vaga real sem veto de nível; clube pode rejeitar; interesse não vira contrato automaticamente; mérito melhora qualidade das oportunidades; desemprego e transição preservam mundo e histórico; Express e legado não mudam.

## F12 — Seleções nacionais e competições internacionais

**Objetivo:** desenvolver a carreira de seleção, com convocação legítima, calendário, elegibilidade e histórico consistentes.

**Dependências:** F1/F2 para atletas e desenvolvimento; F3/F4 para partidas; F11 para carreira; F13 para calendário e mundo.

### Entregas e sequência

- F12.1 — Cadastro de seleções e atletas por nacionalidade/eligibilidade. Preservar identidade em transferências, distinguir nacionalidade confirmada de provisória e não atribuir nacionalidades por mera inferência. Corrigir catálogo mediante fonte verificável, sem alterar histórico passado.
- F12.2 — Pool de elegíveis, observação de atletas, lista preliminar e convocação final; filtros por posição, forma, minutagem, idade, condição e clube. Seleção automática pela IA e convocação manual pelo treinador, com regras equivalentes.
- F12.3 — Suplentes, substituição de convocados por lesão, limite de inscrição, número de goleiros e critérios específicos de cada competição. Alertas de divergência e duplicação sem reescrever convocações já encerradas.
- F12.4 — Calendário internacional e preparação, amistosos, eliminatórias, copas continentais e Copa do Mundo com regulamentos e fases coerentes; integração com clube, descanso e disponibilidade. O treinador ocupa um único cargo, conforme a decisão D4.
- F12.5 — Mercado e carreira em seleções, reputação, objetivos da federação, desempenho e renovação. Ranking dinâmico por resultados simulados, histórico de convocações, jogos, gols, títulos e recordes internacionais.
- F12.6 — Central da seleção com elenco, calendário, relatório de elegibilidade e histórico; preservação de símbolos e cadastros, sem reatribuir títulos de forma artificial.

### Situação e critérios de aceite

#262, consolidado em #263: lotes de correções de nacionalidades e expansão candidata de 83 para 86 seleções. #274: auditoria da convocação por identidade, nacionalidade, disponibilidade, duplicidade e cobertura posicional. **F12.3 (candidato integrado):** sugestão de reposição para convocados indisponíveis, mesmo setor e mesmo critério da convocação, sem reescrever a lista. Gestão manual completa e regulamentos específicos ainda pendentes; alertas atuais não substituem regras de inscrição por competição.

**Aceite:** nenhum atleta duplicado ou inelegível sem tratamento; cadastro e identidade consistentes; limites por competição testados; convocação preservada após recarga e transferência; títulos internacionais registrados; ausência de regressão nos demais modos.

## F13 — Mundo vivo e universo dinâmico

**Objetivo:** fazer clubes, ligas, federações e profissionais evoluírem por resultados efetivos do universo de cada carreira.

**Dependências:** F2, F8, F9, F11 e F12; F10 para notícias e navegação.

### Entregas e sequência

- F13.1 — Evolução de clubes por desempenho, estrutura, formação, finanças, promoções, rebaixamentos e reputação; conservar a identidade do clube e não alterar força arbitrariamente.
- F13.2 — Mercado mundial de jogadores, técnicos e staff com vagas, contratações, demissões, aposentadorias e passagens. Eventos canônicos com ID, data/ano, origem, destino e motivo quando registrado.
- F13.3 — Notícias e acontecimentos por fase da temporada, agrupados por assunto, com link à evidência: competição, partida, transferência ou movimento profissional. Não criar rumores ou fatos sem evento registrado; não duplicar notícia na recarga.
- F13.4 — Rivalidades, dinastias, mudanças de reputação e rankings baseados em resultados. Gestão de federações e equilíbrio de competições como extensão das regras existentes, sem fabricar estatísticas históricas reais.
- F13.5 — Centro mundial de competições, calendário e classificações; simulação em níveis de detalhe, evitando manter estado diário de milhares de atletas não controlados. Atualizar somente o necessário por contexto e período.
- F13.6 — Eventos relevantes na caixa de entrada, filtros de notícias e consulta de clubes/treinadores ao longo do tempo; manter arquivos compactos e cobertura explícita de dados.

### Situação e critérios de aceite

#275: notícias de movimentos profissionais vinculadas aos eventos do mercado de treinadores, com deduplicação e filtro. O universo persistente e o calendário já existem parcialmente. **F13.4 (candidato integrado):** rivalidades construídas por frequência, equilíbrio e jogos decisivos, e dinastias/eras pelos campeões registrados. **F13.1 (em calibração):** o diagnóstico `scripts/diagnosticar-forca-clubes-historia.mjs` mostrou convergência ao meio em 20–30 temporadas (grandes −4, pequenos +3, atletas 85+ −44%, gigantes como Bayern 92→74). Correções no História V2: âncora institucional no mercado da IA e potencial da base seguindo a força do clube (referência 70% institucional + 30% atual, deslocamento de −5 a +10). Em 20 temporadas e duas sementes, a queda média dos grandes passou de −4 para cerca de −2, sem grandes rebaixados, e os atletas 85+ passaram de 150 para 200–205. Os maiores gigantes ainda caem de 95 para 85–87, tema de calibração do F16.3. Restam reputação, integração de eventos entre sistemas e homologação de longo prazo.

**Aceite:** notícias reproduzíveis com origem rastreável, nenhum evento inventado ou duplicado, transferências e passagens coerentes, classificação e campeões consistentes, identidade e histórico intactos, estabilidade de população e desempenho em 30/45 temporadas.

## F14 — Análise avançada de desempenho

**Objetivo:** permitir ao treinador analisar desempenho e tática a partir de eventos verificáveis, com cobertura e metodologia transparentes.

**Dependências:** F3/F4 para eventos e papéis; F1/F2 para perfis e evolução; F13/F15 para séries e arquivo; F10 para interface.

### Entregas e sequência

- F14.1 — Estatísticas coletivas de gols, xG, finalizações, chutes no alvo, eficiência e desempenho defensivo; distinguir resultados administrativos e registros inconsistentes. Partida sem dados não equivale a zero.
- F14.2 — Passes, precisão, posse, duelos, recuperações, zonas de atuação e pressão; xA e PPDA apenas quando o motor registrar os eventos e denominadores necessários. Definir fórmula, unidade, amostra e cobertura.
- F14.3 — Autoria individual, minutos, notas, ações por 90 minutos, eficiência, evolução e comparação por posição/função. Separar desempenho individual de resultado coletivo e evitar atribuir ações a quem não estava em campo.
- F14.4 — Mapas de calor, passes, finalizações, zonas de recuperação e sequência de eventos, derivados de coordenadas e lances armazenados. Replay fiel ao motor, sem nova simulação que contradiga o placar.
- F14.5 — Comparação de táticas, formações, adversários e períodos; tendências, relatórios do analista e recomendações com base na amostra. Filtros por clube, atleta, liga, competição, temporada e intervalo.
- F14.6 — Integração com arquivos compactos, cálculo sob demanda e cache limitado. Expor cobertura, exclusões e métricas indisponíveis; não inventar dados retrospectivos.

### Situação e critérios de aceite

#275: xG e finalizações por equipe/edição, cobertura, conflitos e exclusão de W.O. #278/#279: posse/passes/duelos em piloto manual. Ainda não há autoria individual integral, arquivamento longitudinal dessas novas métricas, mapas de calor ou xA/PPDA completos. **F14.5 (candidato integrado):** comparação, no painel da partida, dos trechos antes e depois de cada ajuste tático (F4.5): posse, precisão de passe e duelos por trecho, com aviso de amostra curta abaixo de 15 minutos. **F14.3 (candidato integrado, parcial):** métricas individuais por 90 minutos na aba Estatísticas da ficha (`metricasPor90Atleta`), lidas sob demanda das súmulas arquivadas: gols, assistências, participações, minutos por gol, cartões e, para goleiros, defesas e gols sofridos. Só jogos com minutos registrados entram na divisão; os demais aparecem como cobertura; amostra abaixo de 270 minutos é sinalizada. **Comparação por posição (candidato integrado):** a mesma aba compara o atleta com os colegas do mesmo setor (goleiros, defensores, meio-campistas, atacantes) que somam 900+ minutos registrados nas mesmas edições em que ele atuou (`comparacaoPosicaoPor90`): valor, mediana e percentil de gols, assistências e participações por 90 (no gol, defesas e gols sofridos, em que menos é melhor) e da nota média. Atletas sem posição no cadastro ficam fora e são contados. A leitura descomprimida de cada edição é compartilhada pelas duas consultas e limitada às últimas 60 edições, e um índice atleta → edições, montado uma vez por arquivo histórico (imutável até a virada), faz cada ficha ler só as edições do atleta. Numa carreira de 9 temporadas (640 edições): antes ~2,1 s só para as métricas por 90; agora ~2,4 s na primeira ficha aberta após a virada (montagem do índice) e ~0,1–0,3 s nas seguintes, métricas e comparação somadas, com resultados idênticos. Faltam comparação por função e ações além de gols e cartões.

**F14.3 · elenco da temporada (12/12/2026):** a tabela de jogadores da aba Estatísticas do treinador ganhou Minutos, G+A/90 (só a partir de 270 minutos) e Nota média (`metricasElencoTemporadaF14`). Lê apenas as edições do ano em que o clube jogou e só o lado do clube em cada súmula, então um atleta transferido no meio do ano não leva minutos do outro clube. Custa ~20 ms por temporada, sem índice global, e fica em cache por arquivo. Observado no save de 45 temporadas: jovens da academia chamados temporariamente (`base-v2:*`) jogam pelo clube mas, por regra, não entram no cadastro profissional; por isso não têm linha de atleta no arquivo e seus jogos não aparecem nas estatísticas individuais. **Decidido em 12/12/2026:** quem jogou como profissional fica registrado, mesmo convocado temporariamente da academia ou de volta à base depois. O fechamento do ano (`registrarMundoVivo`) agora cria a linha no arquivo para candidatos da academia e dispensados com jogos naquele ano, a partir do `historicoTemporadas` que as estatísticas já mantinham; sem simulação extra, sem duplicar ao repetir o fechamento, e a linha continua se o jovem for promovido depois (teste `mundo-vivo-jovens-base`). Na aba Estatísticas do treinador esses jovens aparecem com o selo "Base" ao lado do nome. A mesma tabela ganhou filtro por posição (opções na ordem do campo, só as posições presentes), para comparar atletas da mesma função. Evidência no save de 9 temporadas (carreira automática, sem renovações): o arquivo tem 22 atletas do Chaves em 2028, 17 em 2029, 6 em 2030 e nenhum de 2031 a 2034, embora o clube tenha disputado Liga Portugal e Taça nesses anos. O elenco foi completado por jovens da academia, que antes da correção não entravam no arquivo; em saves novos essas temporadas passam a ter os jogadores. Saves antigos não são reconstituídos, pois as linhas sazonais desses jovens já descartados não existem mais. **Inconsistência aberta (12/12/2026):** em carreiras novas simuladas com "Simular sem escolher" (3 execuções, clubes da Série C), a coluna Partidas soma 44–76 jogos de goleiro numa temporada, mais do que o clube disputou. Um goleiro aparece com minutos e nota das súmulas (~22–27 jogos, 90 min cada); outro, com 18–27 partidas, nota e defesas no arquivo, mas sem nenhum minuto nas súmulas. Nessas execuções o treinador terminou a temporada sem clube. Na ficha do goleiro sem minutos, as 22 partidas são todas do Brasileirão Série C, e os dois goleiros somam 44 jogos numa competição de no máximo 25. Hipótese principal: a mesma partida do clube passa pelos dois caminhos de `estatisticasDasPartidas` (`src/simulacao/estatisticasMundo.js`, linhas 58–85). Um usa os lances salvos (atletas em campo, com minutos); o outro é o caminho de reserva, que escolhe os titulares por OVR, com um goleiro só, defesas sorteadas e sem minutos. Isso aconteceria, por exemplo, se o jogo aparecesse duas vezes na lista da competição. Recorte: no save de 9 temporadas, jogado partida a partida pelo calendário, os números batem. Anápolis 2026 tem 19 jogos de goleiro na Série C para 19 partidas, e Santa Cruz 2027 tem 23 para 23. A contagem dupla aparece só quando a temporada inteira é simulada de uma vez ("Simular sem escolher"/"Simular temporada completa"). A mesma simulação feita em Node (`simularAnoCompletoTecnico`, carreira direta, Itabaiana 2026) não duplica: com o motor V2, o goleiro tem 19 jogos na Série C para 19 partidas, 5 no Sergipano para 5 e 1 na Copa do Brasil para 1. A duplicação vem, portanto, de algo do fluxo do navegador: escolha de pré-temporada, gravação em registros separados do IndexedDB ou releitura do arquivo. Com o motor antigo (sem V2) aparece outra divergência no sentido oposto: 25 partidas do clube na Série C e só 19 jogos de goleiro somados. Confirmado numa 4ª execução no navegador (goleiros com 22 jogos e 1.980 min, 18 jogos sem minutos e 3 jogos com 270 min). O goleiro sem minutos tem a assinatura do caminho de reserva: um goleiro por jogo, defesas sorteadas, nenhum minuto. Próximo passo: descobrir que simulação extra, disparada só pela interface, credita outra vez as partidas do clube do treinador; ponto de partida: chamadas de `estatisticasDasPartidas` e `simularLigaMundo` a partir de `ModoRapido.jsx`/`CarreiraTecnico.jsx`. Hipótese descartada (5ª execução: goleiros com 24 jogos e 2.160 min, 20 jogos sem minutos e 1 jogo com 90 min): o goleiro sem minutos não tem transferência registrada, logo não são jogos por outro clube creditados ao clube final. O fechamento anual (`tecnico.js`, linha 188) é o mesmo em Node e no navegador. A diferença deve estar no estado que a tela entrega a ele, por exemplo gestão de elenco ou partidas já registradas no calendário. Já conferido: a tela cria a carreira com a mesma `iniciarCarreiraTecnicoDireta` e `motorTecnicoVersao:2` (`ModoRapido.jsx`, linha 2715) e simula com o mesmo `simularAnoCompletoTecnico`. O botão "Começar no" também chama `iniciarNoClubeIdolo` (`ModoRapido.jsx`, linha 3037). A sequência de funções é, portanto, a mesma; resta examinar os efeitos da tela entre o início e a simulação: `prepararElencoTecnico` disparado por efeito (linha 2703, possivelmente mais de uma vez) e gravações/releituras do save no IndexedDB antes do fechamento anual. Testado em Node: `prepararElencoTecnico` aplicado duas vezes e um ciclo `serializarCarreira`/`lerCarreira` antes de `simularAnoCompletoTecnico` não duplicam (Série C 19/19, Sergipano 5/5, Copa do Brasil 1/1). A causa está fora dessa sequência. Próximo passo: capturar no navegador o estado logo antes do fechamento anual (por exemplo, exportando o save) e rodar o fechamento em Node a partir dele. Antes de corrigir é preciso reconciliar, por clube e temporada, as partidas do arquivo anual com as súmulas (aceite de F14: "placar e súmula reconciliados"). Até lá, a tabela mostra "—" em Minutos e não inventa valor.

**Aceite:** placar e súmula reconciliados; posse total 100%; passes certos ≤ tentados; métricas por 90 usam minutos reais; conflitos e ausências explícitos; mapas apenas com coordenadas registradas; comparação de períodos consistente e desempenho de consulta aceitável.

## F15 — História, recordes, conquistas e legado

**Objetivo:** tornar o histórico de atletas, técnicos, clubes, seleções e competições uma parte central da carreira, sem perder conquistas já obtidas.

**Dependências:** F3/F14 para estatísticas; F11/F12/F13 para carreiras, seleções e universo; Capítulo 6 para arquivo e Museu.

### Entregas e sequência

- F15.1 — Histórico canônico de temporadas, confrontos, resultados, classificação e campeões; suportar formatos de competição e prova específica de título (ex.: Série C). Edição pendente ou conflitante não conta como título confirmado.
- F15.2 — Conquistas dos atletas por identidade e vínculo no período elegível, incluindo reservas, terceiro goleiro e lesionados pertencentes ao elenco campeão quando aplicável. Não atribuir a quem chegou após a conquista. Lacunas antigas exigem evidência, não preenchimento arbitrário.
- F15.3 — Ranking de títulos, primeiro/último título, sequências de conquistas, dinastias e seleção ideal por década; metodologia e desempate explícitos. Separar história real anterior da história simulada.
- F15.4 — Recordes por clube, seleção, competição, jogador e treinador: gols, assistências, defesas, jogos, títulos, confrontos entre técnicos e prêmios individuais. Registrar autoria e edição, preservar recordes após aposentadoria.
- F15.5 — Histórico de transferências e valores, evolução do atleta, passagens do técnico, imagens de conquistas e troféus, links navegáveis, Hall da Fama e Museu pessoal/de clubes. Prêmios individuais com posições e apresentação próprias.
- F15.6 — Consulta e reconciliação sob demanda por IDs, cobertura e fonte; preservar acervo na migração, evitar duplicidade e perda de histórico em saves longos.

### Situação e critérios de aceite

#259: correção integrada de reconhecimento de títulos do elenco campeão, com limites de evidência para histórico antigo. #275: ranking de títulos, sequências e exclusão de conflitos no arquivo. #257: candidato de abertura seletiva e Museu. **F15.4 (candidato integrado):** recordes individuais por competição (artilheiros, assistências, jogos, defesas e melhor edição), calculados só ao abrir o painel, com temporadas divergentes excluídas. Recordes por clube e por treinador já existiam no acervo (`src/historia/recordesFutebol.js` e `recordesTreinador.js`); dinastias e eras entraram com o F13.4. **Confronto entre técnicos (F15.4, candidato integrado):** no História V2, cada partida registra o placar contra o técnico adversário confirmado no cadastro naquele dia (sem reconstruir jogos antigos e sem contar a mesma partida duas vezes); o perfil do treinador mostra os mais enfrentados, o melhor retrospecto e o adversário mais difícil (mínimo de 2 jogos). No primeiro ano da carreira o cadastro de técnicos da IA ainda não existe, então a contagem começa no segundo. Faltam prêmios individuais por recorde e validação visual de todo o legado.

**Aceite:** jogador campeão tem conquista na ficha mesmo no modo manager; nenhuma duplicação ou título sem prova; transferidos e aposentados mantêm história; rankings reproduzíveis; partidas e estatísticas não inventadas; arquivo acessível após 45 temporadas e em mobile.

## F16 — Homologação, desempenho e publicação

**Objetivo:** garantir estabilidade, integridade, desempenho e qualidade visual antes de entregar cada pacote ao usuário.

**Dependências:** transversal desde F0.1; valida todas as fases e a integração entre elas.

### Entregas e sequência

- F16.1 — Testes unitários por regra, invariantes, integração entre sistemas, build e regressões de rotas reais. Adicionar workflow específico quando o filtro de caminhos não executar novos testes. Não tratar teste escrito como teste aprovado.
- F16.2 — Fixtures de treinador História V2, carreira direta, jogador→técnico, Express, legado, Completo e Desafios; salvar, recarregar, avançar, transferir, trocar de clube e encerrar. Backup verificável e regressão de leitura dos saves existentes.
- F16.3 — Calibração estatística por liga, idade, posição, força e perfil: gols, xG, passes, minutos, evolução, inflação, mercado, lesões, títulos e reputação. Definir intervalos plausíveis e testar sementes múltiplas, sem prometer números proprietários do FM.
- F16.4 — Benchmarks em 4, 10, 30 e 45 temporadas; tempo de simulação, serialização, tamanho do save, heap, carregamento, arquivo e comportamento após recarga. Testar dispositivos reais, não somente emulação desktop.
- F16.5 — Homologação visual e funcional de desktop/mobile: navegação, modais, ficha, mercado, formação, partida, calendário, vestiário, seleções, conquistas e Museu. Conferir screenshots, estados de erro/vazio e acessibilidade.
- F16.6 — Integração em candidato consolidado sobre main atualizado, resolução de conflitos e execução de toda a suíte relevante. Merge só após aprovação; conferir build/deploy e teste no site publicado; manter plano de reversão e backup.

### Situação e critérios de aceite

O pacote #281 foi integrado à main em 11/12/2026. O [workflow do candidato](https://github.com/bravolucas/A-Joia/actions/runs/48674503329) passou no build, testes de navegador e simulações em lote. A [auditoria de formação de 30 temporadas](https://github.com/bravolucas/A-Joia/actions/runs/48674503577) passou nos dois cenários. Ainda faltam as medições completas de desempenho e integridade, a bateria de 45 temporadas, a validação em aparelhos físicos e a confirmação da publicação.

**Desempenho do avanço de rodadas (candidato integrado, 12/12/2026):** o perfil de CPU de uma temporada História V2 mostrou ~60% do tempo em `lz-string`: a cada avanço, todas as ligas do mundo descomprimiam e recomprimiam a edição inteira (custo crescente ao longo da temporada). Agora o avanço lê só os placares das rodadas anteriores (`placaresRegistrados(...,{leve:true})`) e `compactarJogos(...,{anterior})` comprime apenas os jogos novos num bloco anexado (`blocos` = jogos por bloco), sem recomprimir o que já estava comprimido (a junção em cascata, testada primeiro, ainda gastava ~1/3 da temporada em recompressão para poupar ~2% do save; agora os blocos só se juntam acima de 64, pelo par vizinho menor, e um bloco só volta ao formato original). `lerListaLZ` lê os dois formatos (saves antigos inalterados). Temporada completa de Série C, mesmo roteiro: volume comprimido 49,7 → 18,9 MB e descomprimido 59,1 → 28,4 MB; sem carga concorrente, 14,4 s → ~6–7 s (Bundesliga 20,5 s → ~6 s). Placares, súmulas, registros e lances expandidos idênticos ao código anterior (hash no meio e no fim da temporada, dois clubes); no meio da temporada o save cresce ~2% (8,21 → 8,37 MB na rodada 30 da Série C) e a temporada interativa fica ~1/3 mais rápida que com a cascata. No fim da temporada, `finalizarCalendarioLigasRapido` deixou de comprimir e descomprimir em seguida a última rodada de todas as ligas (`compactar:false`): uma temporada anual simulada (`simularAnoCompletoTecnico`) caiu de ~13,3 s para ~9,5 s, com o estado completo de duas temporadas idêntico ao código anterior (exceto as cartas de evento, sorteadas sem semente fixa também no código antigo). O arquivo do ano também deixou de comprimir lances de ligas e torneios que `lancesTemporada` já substitui (`semLances`), e os pesos de autoria de gols e assistências passaram a ser memorizados por atleta (mesma entrada, mesmo resultado): a temporada anual simulada ficou em ~6,8–7,2 s, com o estado de duas temporadas ainda idêntico ao código antigo. Na temporada interativa, os placares, súmulas e registros seguem idênticos; o objeto `temporadas` tem os mesmos valores campo a campo (só a ordem de chaves muda). Medição jogo a jogo: `scripts/medir-avanco-jogo-a-jogo.mjs` (Série C, 51 avanços: mediana ~90 ms, p90 ~300 ms, máximo ~1,4 s na virada de fase). Teste: `compactacao-incremental-jogos.test.mjs`.

**Carreira longa pelo calendário (homologação F16, 12/12/2026):** 9 temporadas seguidas da História V2 (Série C → Liga Portugal), jogo a jogo, código novo: 8,5 s na 1ª temporada e 11,8–13,2 s na 9ª (o código antigo levava 17–22 s por temporada nas primeiras); heap após coleta de lixo 115 → ~380 MB e estado em JSON 17 → 63 MB, com os caches novos somando ~11 MB contra o código antigo; nenhuma trava. O custo que cresce é o do fechamento do ano (compressão do arquivo anual, 5,1 → 7,2 s), embora o número de jogos fique constante (~8.580 por ano): os lances e súmulas por jogo crescem 40–50% em 9 anos porque os atletas da base nascem com ID longo (`base-v2:<clube codificado>:<ano>:<n>`, ~27 caracteres contra ~4 do cadastro inicial) e esse ID se repete em todo arquivo que cita atletas. A fração de IDs longos sobe ~1,6 ponto por ano; em 30–45 temporadas será a maioria. **Proposta (pendente de decisão, muda o formato de identidade de atletas novos):** ID curto e opaco para os jovens novos (por exemplo, `b` + 10 caracteres de um hash da chave longa, com checagem de colisão), mantendo a chave longa como semente para que os atributos sorteados não mudem; saves existentes manteriam seus IDs. **Medição posterior (12/12/2026, estado da 9ª temporada):** substituir os 3.300 IDs longos por IDs de 11 caracteres reduz os 780 arquivos comprimidos de lances, súmulas e registros em só 1% (9,7 → 9,6 M caracteres), porque a compressão LZ já elimina a repetição. O ganho real seria ~17% no tempo de compressão (19,9 → 16,6 s somados), e o `mundo` em JSON cai menos de 1%. A proposta fica de baixa prioridade: o crescimento de 40–50% é do texto sem compressão, não do save gravado. Outro ponto medido: a gravação no IndexedDB separa só o `universo`; `mundo` (12 M caracteres) e `tecnico.temporadas` (~1 M por temporada, com confrontos, classificações do mundo e torneios sem compressão) vão inteiros a cada gravação. Separar as temporadas encerradas no arquivo histórico (gzip) também mudaria o formato do save e fica para decisão. **Custo de cada gravação (medido no estado da 9ª temporada):** cada mudança de estado aguarda a gravação durável, que primeiro copia o estado em memória (`clonarEstado`, exceto o `universo`) e depois o IndexedDB clona de novo ao gravar. A cópia levava ~400 ms (mediana de 8). Metade dos nós é `historicoTemporadas` dos 13,4 mil atletas (~1 milhão de nós), que só muda por cópia na escrita (`registrarHistoricoTemporada` sempre cria lista e tupla novas). Agora a cópia compartilha essa lista, como já fazia com o `universo`: ~295 ms, com o mesmo JSON. O clone do IndexedDB (~360 ms) continua; reduzi-lo exige separar partes do `mundo` em registros próprios, outra mudança de formato que fica para decisão. As consultas sob demanda do acervo nesse estado ficam abaixo de 250 ms (recordes por competição 176 ms, confrontos do atleta 169 ms, conquistas 218 ms, recordes do clube 165 ms). **Perfil da 10ª temporada (a partir do estado da 9ª):** o planejamento de reforços da IA no fechamento do ano caiu de 1,29 s para 0,47 s. Os filtros puros de faixa de qualidade e idade passaram para antes da varredura dos movimentos de cada atleta, e o salário estimado deixou de copiar o atleta inteiro só para ler OVR e liga; o estado de 2 temporadas ficou idêntico. A normalização de nomes dos recordes (`canon`) ganhou cache. Com o perfilador ativo, a temporada levou ~14 s (antes ~18 s). Desse total, 4,2 s são compressão LZ: ~1,4 s nos blocos incrementais e ~2,8 s no fechamento do ano, que recomprime o arquivo anual inteiro numa string. Manter os blocos no arquivo do ano evitaria essa recompressão (a leitura já aceita os dois formatos), mas muda o formato gravado no universo e fica para decisão. **Suíte completa de navegador (12/12/2026):** 99 arquivos, 573 testes, todos aprovados (52 min, 2 workers). A rodada anterior pegou um erro real: o Escritório derrubava a tela do treinador direto sem gestão de elenco, porque o aviso de propostas expiradas comparava `ofertas?.ano` com `gestao.ano`, ambos indefinidos. Foi corrigido com teste de regressão, e as demais leituras de `ofertas.itens` foram protegidas da mesma forma. As outras falhas daquela rodada eram de ambiente: falta de memória ao rodar medições em paralelo e um servidor de preview esquecido na porta 4175, que impedia os testes visuais de subir o próprio servidor. Nova rodada completa após os ajustes de desempenho da cópia do save e da escalação: 573/573 aprovados (51 min).

**Benchmark de 30 temporadas (F16.4, 12/12/2026):** treinador História V2, temporadas simuladas por inteiro (`simularAnoCompletoTecnico`), código BENCH-30. O técnico ficou desempregado em 4 períodos, então a carreira foi de 2027 a 2075. Sem travas nem erros.

| Temporada | Simulação | Virada | Cópia do save | Estado sem arquivo | Arquivo (JSON) | Heap |
|---|---|---|---|---|---|---|
| 1ª | 5,8 s | 0,3 s | 0,08 s | 13 MB | 4 MB | 59 MB |
| 10ª | 10,7 s | 0,7 s | 0,34 s | 51 MB | 44 MB | 315 MB |
| 20ª | 12,0 s | — | 0,53 s | 73 MB | 86 MB | 507 MB |
| 30ª | 13,9 s | 2,2 s | 0,90 s | 93 MB | 148 MB | 757 MB |

Anos desempregado custam ~5 s cada, pois o mundo segue sendo simulado. O tempo de simulação estabiliza perto de 12–14 s. O que cresce sem teto são o estado gravado a cada clique e o heap: a cópia de 0,9 s, somada ao clone do IndexedDB, põe cada ação acima de 1 s na 30ª temporada, e 750 MB de heap é arriscado em celular. A causa está no estado, não no arquivo comprimido. Na 30ª temporada (outra rodada, 2026–2069), por número de nós:

| Área | Nós | Tamanho em JSON | O que pesa |
|---|---|---|---|
| `tecnico.temporadas` | 3,5 milhões | 50 MB | confrontos 22 MB, torneios 14 MB e classificações do mundo 14 MB das 30 temporadas encerradas |
| `mundo.jogadores` | 3,2 milhões | 30 MB | 13,4 mil atletas, 4,4 mil aposentados com 1,4 milhão de nós; `historicoTemporadas` 1,8 milhão, `movimentos` 0,4 milhão |
| `mundo.academiasV2` | 0,3 milhão | 4,7 MB | |

**Feito:** as temporadas encerradas do treinador também só mudam por cópia na escrita. A cópia do save passou a reaproveitar a cópia já normalizada de cada temporada antiga enquanto o objeto original for o mesmo; as duas últimas são sempre copiadas. O resultado é o mesmo JSON. Isso vale só para o snapshot de gravação (`clonarEstado(...,{gravacao:true})`), que ninguém altera; funções que copiam o estado para alterá-lo no lugar, como a virada de temporada, continuam recebendo uma cópia completa e isolada. O mesmo vale para o histórico sazonal dos atletas. Cópia por gravação: 30ª temporada ~650 → ~280 ms; 9ª ~295 → ~160 ms. **Pendente de decisão (formato do save):** levar temporadas encerradas e atletas aposentados para o arquivo histórico comprimido. Isso reduziria também o clone do IndexedDB e o heap, que este ajuste não alcança.

**Benchmark de 45 temporadas (F16.4, 12/12/2026):** mesmo roteiro, código BENCH-45, técnico começando aos 25 anos para a carreira durar até 2083. Sem travas nem erros. A cópia do save abaixo é a completa (sem `gravacao`).

| Temporada | Ano | Simulação | Virada | Cópia completa | Estado sem arquivo | Arquivo (JSON) | Heap |
|---|---|---|---|---|---|---|---|
| 15ª | 2041 | 12,1 s | 1,0 s | 0,68 s | 59 MB | 47 MB | 400 MB |
| 30ª | 2063 | 13,6 s | 1,6 s | 0,94 s | 90,5 MB | 117 MB | 710 MB |
| 45ª | 2083 | 13,4 s | 2,4 s | 1,39 s | 116 MB | 181 MB | 975 MB |

A simulação segue estável em ~13,5 s por temporada; estado, arquivo e heap crescem de forma quase linear (~1,7 MB de estado e ~4 MB de arquivo por temporada). No estado da 45ª temporada, a cópia de gravação com reaproveitamento leva ~260 ms (a primeira, sem cache, 0,9 s) e gera o mesmo JSON. O clone do IndexedDB do registro sem `universo` leva ~1,25 s (115,6 MB). Sem as temporadas encerradas (exceto as duas últimas) e sem os aposentados, cairia para ~0,31 s (32,4 MB), cerca de 4× menos. Esse é o ganho medido da proposta pendente de levar essas partes ao arquivo histórico; sem ela, cada ação na 45ª temporada passa de ~1,5 s de gravação.

**Feito (12/12/2026, aprovado pelo usuário): temporadas encerradas em registros próprios.** Medido separadamente, quase todo o ganho vem das temporadas: só elas fora levam o clone a ~0,44 s, só os aposentados fora a ~1,17 s. Por isso apenas as temporadas foram separadas. Cada temporada do treinador, exceto as duas últimas, vai para um registro próprio do IndexedDB (`<slot>::c.tecnico.temporadas.<i>`). O principal guarda `{temporadaSeparada: chave}` na mesma posição, e a temporada é regravada só quando o objeto muda, que é sempre por cópia na escrita. Ao ler o save, as cópias das temporadas antigas são associadas aos objetos já gravados, então a 1ª gravação da sessão não regrava todas. O estado em memória e o código do jogo não mudam (o heap também não). Saves antigos com temporadas embutidas continuam válidos e passam ao novo formato na próxima gravação. A abertura seletiva, o ponto de recuperação, a importação de backup e a exclusão do slot cobrem os novos registros. Faltar uma temporada torna o save ilegível sem apagar nada, como já ocorre com o arquivo histórico. No estado da 45ª temporada, o clone do registro principal a cada gravação caiu de ~1,25 s para ~0,46 s (115,6 → 44,7 MB). A gravação inicial das 43 temporadas leva ~0,6 s, uma vez só.

**Aceite:** zero falhas bloqueantes, regressões conhecidas tratadas, métricas dentro do orçamento ou exceção formalmente justificada, integridade e interface confirmadas, release verificável no site. Uma branch aberta, build aprovado ou merge isolado não comprova publicação.

## 3. Orçamento técnico e critérios de homologação

Metas do plano-base (referência histórica, não medições desta revisão): comparar antes/depois nas mesmas sementes e ambiente. Os limites acumulados originais foram definidos para F1–F10; F11–F16 devem respeitar o orçamento remanescente ou exigir revisão expressa, nunca aprovação automática por extrapolação.

| Indicador | Limite por fase | Acumulado F1–F10 (10 anos) |
|---|---|---|
| Save compactado | +5% | +20% |
| Mundo em JSON | +7% | +15% |
| Tempo de simulação anual | +10% | +25% |
| Heap após 10 temporadas | +8% | +20% |
| Partida detalhada F3 | ≤ 30 ms desktop; referência ≈ 150 ms mobile | Calibrar e medir |

Linha de base do plano de 08/12/2026 (main 993e4ca): 407 clubes, 22 ligas, cerca de 9,5 mil ativos. Nos quatro anos iniciais medidos, simulação anual 5,6–7,2 s, compactação 6,6–16,1 s, save 5,4–16,6 MB e heap 49–104 MB. São dados históricos do plano, não resultados dos PRs atuais.

### Bateria mínima de testes

- Unitários: limites, dados ausentes, chaves inválidas, idempotência, regras por posição, contrato, competição e versão.
- Integração: carreira nova e save migrado; partida manual/automática, troca de clube, empréstimo, aposentadoria, transferência, seleção e fechamento anual. Executar `npm run test:rapido`, `npm test`, `npm run build` e suítes `tests/fm-*.test.mjs` e browser pertinentes, conforme scripts existentes.
- Longitudinais: 4/10/30/45 temporadas, múltiplas sementes, clubes fortes/fracos, ligas nacionais e internacionais, desemprego, promoções, mercado e conquistas. Usar `node --expose-gc scripts/medir-treinador-historia.mjs <anos>` quando disponível e registrar ambiente.
- Integridade: ausência de perda de saves, comparações de IDs, títulos, contratos, mundo e histórico; preservar campos fora de escopo. Qualquer migração intencional precisa ser declarada e comparada com a referência esperada.
- Visual: verificar layout, interação e fluxo real no desktop e celular. Registrar evidências, erros encontrados e correções; teste automatizado de navegador não substitui a conferência do site e dos dispositivos reais.

## 4. Roteiro de execução e integração

A sequência abaixo organiza as entregas sem exigir que todas as fases anteriores estejam completamente prontas para iniciar as seguintes. As subdivisões F*.n e os pacotes são uma consolidação operacional deste documento, não uma renumeração dos documentos-base.

| Pacote | Conteúdo | Condição para integração |
|---|---|---|
| A · Estabilidade | #263, #257 e F0.1 | Integridade do mundo, saves, candidaturas e nacionalidades; validar base e deploy separadamente |
| B · Atleta | F1/F2 (#270/#264 → #276 → #277) | Perfil e OVR coerentes; mensal sem dupla evolução; compatibilidade de saves |
| C · Esporte | F3/F4/F5 (#271 → #278 → #279; interface F5 em #277) | Motor calibrado, formação válida, sessões e treino conciliados; piloto opcional até aprovação |
| D · Gestão | F6/F7 (#272 → #280) e F8/F9 (#273) | Créditos, moral, mandatos, ofertas, reservas e finanças coerentes |
| E · Experiência | F10/F11/F12 (#274) | Portal navegável, candidatura livre, convocação e regras corretas |
| F · Universo e legado | F13/F14/F15 (#275) | Eventos e recordes comprovados, métricas com cobertura, arquivo íntegro |
| G · Release | F16 transversal | Candidato integrado, CI, benchmark, visual, merge, deploy e verificação |

### Ordem operacional para a próxima rodada (revista na 1.1)

A versão 1.0 propunha aprofundar F8–F15 antes de consolidar. Com 14 PRs abertos, quatro empilhados e arquivos compartilhados entre frentes (seção 4.1), cada novo bloco aumenta o custo de integração. A 1.1 inverte a ordem: **primeiro reduzir os candidatos abertos, depois aprofundar**.

1. **Pacote A, estabilidade.** Investigar a falha do `indexeddb` no #257 (seção 5): ou o Museu seletivo deixou de ler `c.universo`, que é regressão, ou o teste ficou obsoleto. Depois integrar #256 → #257 e #263 na `main` e conferir o deploy.
2. **Pacote B, atleta.** Integrar só o **#276**, que já contém #270 e #264, e fechar esses dois como substituídos (ou o caminho inverso, mas nunca os dois). Em seguida, reapontar o #277 para a `main` e rodar a suíte completa.
3. **Pacote C, esporte.** Integrar #271 → #278 → #279 com o piloto **desligado**. Antes de juntar com o #277, manter um único dono de `treinoSemanalF5.js` (seção 4.1).
4. **Pacote D, gestão.** Integrar #272 → #280 e o #273. Antes disso, auditar o #273 junto com a F0.1 A (reservas e teto).
5. **Pacotes E e F.** Integrar #274 e #275, que são de leitura e diagnóstico e trazem menor risco.
6. **Só então aprofundar**, sobre a `main` atualizada e com um PR por subentrega (F*.n) apontado para a `main`, para que a CI completa rode. Prioridade de conteúdo:
   1. Lacunas estruturais que outras fases consomem: expansão dos atributos (F1.2/F1.3), evolução mensal efetiva sem dupla aplicação (F2.2), autoria individual de eventos (F3.2), execução diária de treino (F5.2).
   2. F8/F9: contrapropostas, concorrência, reserva global de recursos, compromissos plurianuais e confiança por área.
   3. F10–F15: navegação e busca global, entrevistas e contratos do treinador, convocação manual com suplentes, eventos do universo, métricas por 90 e recordes individuais.
7. **Publicação** por pacote, após os gates específicos e globais da F16, com plano de reversão. Não confundir fases iniciadas com fases concluídas.

### 4.1 Riscos de integração verificados nos diffs (10/12/2026)

| Risco | Evidência | Tratamento |
|---|---|---|
| **Validação parcial dos PRs empilhados** | #277, #278, #279 e #280 rodam só 2 workflows (`regras-e-integracao` e o específico), porque a suíte completa dispara apenas em PRs para a `main`. "CI verde" nesses PRs não equivale ao Pacote homologado | Reexecutar a suíte completa quando cada PR for reapontado para a `main` |
| **Arquivo criado em duas frentes** | `src/treinador/treinoSemanalF5.js` é *adicionado* pelo #271 (frente 02) e pelo #277 (frente 01). Hoje os dois são idênticos; qualquer edição em um só vira conflito add/add | Definir o #271 como dono; o #277 passa a importar o arquivo depois que o Pacote C entrar, ou o Pacote C entra antes do #277 |
| **PRs duplicados por integração** | #276 contém os heads de #270 e #264 | Integrar um caminho só (Pacote B, passo 2) |
| **Arquivos centrais compartilhados** | `src/comum/lib.js`: #263, #264, #276. `src/treinador/tecnico.js`: #263, #277 | O #263 entra primeiro (Pacote A); B e o #277 fazem rebase depois |
| **Workflow editado em cadeia** | `.github/workflows/validar-f3-f5-fundacoes.yml`: #271, #278, #279 | Integrar o Pacote C em sequência, sem pular elos |
| **Base fora da `main`** | O #257 aponta para `audit/historia-desempenho-integrado` (#256), não para a `main` | Integrar o #256 primeiro ou reapontar o #257 |

### 4.2 Conflitos com PRs abertos, verificados em 11/12/2026

Conferido com `git merge-tree` entre `claude/practical-sagan-gtrq4y` e o cabeça de cada PR aberto para a `main`. A `main` não avançou desde o último merge desta branch.

| PR | Arquivos em conflito | Como resolver |
|---|---|---|
| #309 `integracao/f8-f9-diamond` (contém a frente F8 e o Diamond) | `mercadoTecnico.js` (2 blocos), `CentroTreinador.jsx` (2), `GestaoElenco.jsx` (1), `ScoutingHistoria.css` (1) | **Mercado:** ficar com a lógica do #309 (condições de venda F8 e agentes livres), mas trocar os dois `g.elenco.length>=30` do usuário por `LIMITE_ELENCO_HISTORIA` e `MOTIVO_LIMITE_ELENCO` (F8.5; o limite 30 voltaria a bloquear compras em 19 clubes reais). O `>=30` do clube comprador da IA fica. **Centro:** imports do Diamond mais os do Escritório, sem `pendenciasPortalF10`; cabeçalho do #309 com `EscritorioF10` e `onNegociar` no lugar de `PendenciasF10`. **Elenco:** manter o efeito F10.6 da ficha e usar as dependências do #309 (`vencimentos`, `aba`). **CSS:** manter os dois blocos. Integração simulada assim: build sem erros e 154 testes de mercado, F8, F10 e scouting aprovados. |
| #306 Diamond V01–V02 | `CentroTreinador.jsx` | Mesma regra do centro acima. |
| #305, #304, #300, #298 (F8) | `mercadoTecnico.js`; #305 e #304 também `GestaoElenco.jsx` e `ScoutingHistoria.css` | Estão contidos no #309; integrar pelo #309, com a mesma regra do limite. |
| #303 (F8 interface) | `ScoutingHistoria.css` | Manter os dois blocos. |
| #310 (base `integracao/f8-f9-diamond`) | `CentroTreinador.jsx`; contra a branch inteira (com o #309 embutido) também `ScoutingHistoria.jsx`, `GestaoElenco.jsx`, `ScoutingHistoria.css` e `mercadoTecnico.js` | Depois do #309, com as mesmas regras. Sua pendência `elenco-projetado` já aparece no Escritório como mensagem do jurídico. Os 18 WebP do Diamond (`5ed74a43`, 1,16 MiB, 1280×720 e 768×432, conferidos) ficam em `arte/diamond/` e não conflitam. |
| #301, #302, #299, #297, #296, #295, #294 | — | Sem conflito com esta branch. |

Depois desta verificação, o F8.3 (prazo das propostas) tocou `mercadoTecnico.js` em pontos pequenos: os imports de `janelaOfertasF8.js` e `ofertasIntermediariasF8.js`, o fim de `sincronizarOfertasTecnico` (agendamento das propostas) e o despacho de `janela-avancar` e das ofertas intermediárias em `negociarElencoTecnico`. O #295 (F6, promessas de minutos) passou a conflitar só na linha de import de `convivenciaHistoria.js` (frustração do F8.3 ao lado do import de `promessaMinutosF6.js`): manter as duas. Em `tecnico.js`, o laço do calendário abre também as paradas de evento (`pausaEventoOfertasF8`) e chama `gerarOfertasIntermediariasF8`; em `mercadoTecnico.js`, `consultarVendaIntermediariaHistoria` aceita um destino fixo. Ao integrar o #309, manter esses três pontos; a regra fica no módulo próprio.

Proteção: `fm-f10-acoes-ficha` falha se a contratação direta ou a consulta de compra voltarem ao limite 30 (conferido por mutação).

## 5. Registro de entregas e rastreabilidade

> Retrato de 10/12/2026, mantido como histórico. Desde então a `main` recebeu #281–#284 e #293; os PRs abertos em 11/12 e seus conflitos com esta branch estão na seção 4.2, e o lote desta branch na seção 5.3.

Conferido ao vivo no GitHub em 10/12/2026, por volta das 20h30 UTC. `main` em `6515b69` (merge do #259). Nenhum PR das fases F1–F16 está integrado. Contagem de checks do commit-cabeça: ✅ aprovados, ❌ falhas, ⏳ na fila ou em execução. A CI continuava rodando; reconsulte antes de integrar.

| PR | Escopo | Base | Cabeça | Checks | Situação (definição de pronto) |
|---|---|---|---|---|---|
| #257 | Capítulo 6: saves, recuperação e Museu | #256 | `76937f4` | ✅1 ❌1 | Implementado. **Falha:** `menu-abertura-seletiva.spec.mjs:39` (390 e 1366 px) esperava a leitura `ajoia_rapido_v1::c.universo` ao abrir o Museu História, e nenhuma leitura ocorreu |
| #258–259 | Viabilidade financeira; títulos do elenco campeão | main | — | — | **Integrado** (#259 é o cabeça da `main`); deploy não conferido aqui |
| #263 (← #260–262) | React #31, candidaturas livres, nacionalidades | main | `d57b8fe` | ✅27 ⏳5 | Implementado; testes em andamento, sem falhas |
| #270 | F1.1 escalas | main | `7b56a63` | ✅12 ⏳4 | Implementado; substituído pelo #276 |
| #264 | F2.1 evolução fracionária | main | `c8ec7bb` | ✅15 ⏳4 | Implementado; substituído pelo #276 |
| #276 | Integração F1–F2 | main | `d882e0f` | ✅8 ⏳12 | Implementado; testes em andamento |
| #277 | F2/F5 acompanhamento mensal e microciclo | #276 | `013b9f9` | ✅2 | Implementado; **validação parcial** (seção 4.1) |
| #271 | F3–F5 fundações | main | `91caec3` | ✅6 ⏳10 | Implementado; testes em andamento |
| #278 | F3/F4 posse e instruções | #271 | `19ee53f` | ✅1 ⏳1 | Implementado; validação parcial |
| #279 | F4 editor tático | #278 | `692e264` | ✅2 | Implementado; validação parcial |
| #272 | F6/F7 vestiário e scouting | main | `6c74d50` | ✅5 ⏳10 | Implementado; testes em andamento |
| #280 | F6/F7 conversas e missões | #272 | `c69db62` | ✅2 | Implementado; validação parcial |
| #273 | F8/F9 shortlist e diagnóstico | main | `37509b3` | ✅3 ⏳12 | Implementado; testes em andamento |
| #274 | F10–F12 portal, candidaturas e convocação | main | `45a0cf9` | ✅6 ⏳11 | Implementado; testes em andamento |
| #275 | F13–F15 notícias, análise e recordes | main | `0a42208` | ✅6 ⏳10 | Implementado; testes em andamento |

### 5.1 Candidato integrado (revisões 1.2 e 1.3)

Branch `claude/practical-sagan-gtrq4y`, a partir da `main` `6515b69`:

1. Merge, sem conflitos, de #263, #276 (que contém #270 e #264), #277, #271 → #278 → #279, #272 → #280, #273, #274 e #275.
2. Merge do #257 com conflito em `src/museu/museuPessoal.js` e `Museu.jsx`, resolvido mantendo as chaves separadas da `main` (História, Express e Treinador) e acrescentando a consulta seletiva por chave. O Museu seletivo passou a listar também os saves Express e Treinador.
3. Falha do #257 diagnosticada como corrida no teste: o nome da carreira aparece no cartão da lista antes de a abertura assíncrona terminar. O teste agora aguarda a tela pessoal e passou 12 de 12 em três repetições locais.
4. Subentregas novas, com testes próprios em `tests/fm-*.test.mjs`: F15.4, F9.1, F10.1 e F8.7.
5. Revisão 1.3, também com testes próprios: F1.3 e F2.6 (`fm-f1-f2-personalidade-aposentadoria`), F3.2 (`fm-f3-autoria`) e F4.5 (`fm-f4-ajuste-jogo`). O teste antigo do F4 que exigia bloqueio total após o apito foi atualizado: agora só um plano idêntico ao em vigor é recusado.
6. Depois da 1.3: F12.3 (`fm-f12-reposicao`), F13.4 (`fm-f13-rivalidades`, `fm-f13-dinastias`) e F13.1 em calibração, com o diagnóstico de força em várias sementes.

Fechar os PRs de origem como incorporados só depois do merge do candidato.

**Tamanho das entregas.** Cada PR de fase soma de +34 a +210 linhas, coerente com o rótulo de "fundação" ou "piloto". A cobertura de cada fase em relação às subentregas F*.n está nas seções "Situação" de cada fase. Nenhuma fase passou de *Implementado (parcial)*.

Repositório: https://github.com/bravolucas/A-Joia

Frentes de trabalho: issues #265 (F1/F2), #266 (F3–F5), #267 (F6–F9), #268 (F10–F13), #269 (F14–F16). Para consultar cada PR, use `https://github.com/bravolucas/A-Joia/pull/` seguido de seu número.

### 5.2 Candidato para homologação conjunta de F1, F3, F12 e F14

O candidato reúne o PR #283 e a pilha #284 a #292 sobre a `main` `e5a13f83`. O PR #283 contém as decisões de produto e a saída voluntária do clube ao assumir uma seleção. A pilha contém os atributos e as funções da ficha, a calibração do piloto manual de partidas e a consulta de suas métricas na súmula e no Arquivo Vivo.

A validação individual de #283 e #284 passou no workflow principal. A suíte conjunta roda no candidato contra a `main`. O teste de calendário ativa o piloto em uma partida manual, recarrega a sessão, confirma a rodada uma vez e compara os passes da súmula compactada com a análise por clube e a atribuição individual. A validação de longo prazo e a publicação continuam sujeitas aos critérios da F16.

### 5.3 Lote posterior ao #281 (revisão 1.5)

Branch `claude/practical-sagan-gtrq4y`, após o merge do #281 (`e5a13f83`):

1. F8.5: `LIMITE_ELENCO_HISTORIA` = 45 no elenco do usuário (antes 30, que bloqueava todas as compras em 19 clubes reais); IA inalterada.
2. Catálogo: Maurício (Palmeiras) como paraguaio; merge do #282 e, depois, da `main` com #282/#283/#284/#293. Conflitos de nacionalidade resolvidos com a versão da `main`.
3. F7.3: histórico de mandatos (`historicoMandatosF7`), coletivas pós-jogo delegadas ao auxiliar e renovações da base delegadas com limite (`fm-f7-historico-mandatos`, `fm-f7-renovacao-base`).
4. F8.7/F10.6: Observar pela ficha; Renovar e Pôr/Tirar da venda para atletas do próprio elenco (`fm-f10-acoes-ficha`, `ficha-mercado-f10.spec`).
5. Nomes de regens: catálogo por nacionalidade (`nomesNewgen.js`), testes de nomes adaptados ao catálogo.
6. F14.3 (`fm-f14-por90`) e F11.1 (`fm-f11-perfil-profissional`).
7. Teste instável de escalação secundária corrigido (3.000 de 3.000 execuções).
8. F10.1a Escritório (escopo aprovado em 11/12/2026): mensagens por remetente e cargo, ofertas com Aceitar/Recusar/Pedir +15% pelas ações do mercado, jurídico (suspensões, pendurados e contratos no último ano), departamento médico, vestiário por atleta, comissão e imprensa, lidas/não lidas e filtro por categoria (`fm-f10-escritorio`).
9. F8.3 prazo das propostas: relógio de 28 dias na janela da pré-temporada (História V2), chegada ao longo da janela, validade de até 7 dias, botão "Avançar até o próximo evento" e frustração de quem pediu para sair (`fm-f8-janela-ofertas`). Janela intermediária: propostas chegam ao longo da janela com o calendário parando a cada chegada ou último dia de proposta (`fm-f8-ofertas-intermediarias`).

Validação antes do merge da `main`: `test:rapido` 1.838 aprovados e 0 falhas; specs de ficha 6 de 6; build sem erros. Depois do merge: `test:rapido` 1.858 aprovados e 0 falhas; specs de navegador da ficha, do mercado pela ficha, do centro do treinador, da remodelação do treinador e do elenco unificado 43 de 43 (inclui o Escritório na visão geral); build sem erros. Sem PR para a `main` aberto por este lote; depende de pedido explícito.

### Definição de pronto

- Planejado: escopo e dependências documentados.
- Implementado: código existe em commit identificado; não equivale a funcionamento validado.
- Testado: execução específica concluída com evidência; informar o que não foi coberto.
- Homologado: CI relevante no candidato integrado, benchmark, regressão e validação visual aprovados.
- Integrado: merge confirmado no branch de destino.
- Publicado: deploy identificado e teste de funcionamento no ambiente acessível ao usuário confirmado.

## 6. Documentos de referência e governança

### Calibração inicial das funções F1.2 (11/12/2026)

As sete funções usam pesos próprios do A JOIA, totalizando 100 por função. As referências do Football Manager orientam a diferença entre aptidão posicional e capacidade de executar uma função, além da distinção entre circulação, proteção de espaços e amplitude. [Execução tática no Football Manager](https://www.footballmanager.com/the-dugout/tactical-effectiveness-understanding-fm27s-key-new-feature) · [Análise tática de Carrick no FM26](https://www.footballmanager.com/the-dugout/recreating-michael-carricks-tactics-fm26).

A conferência complementar usou os 100 atletas presentes na primeira página pública de ratings do EA Sports FC, consultada em 11/12/2026. Na amostra, os 14 centroavantes tinham medianas de 90 em finalização, 90,5 em posicionamento ofensivo e 78,5 em força. Os 26 meias centrais ou ofensivos tinham medianas de 89 em passe curto e 87 em visão. A amostra é de atletas de elite e os rótulos de posição do EA não identificam as funções específicas do A JOIA. As medianas servem como comparação qualitativa e os pesos são escolhas de design. O posicionamento ofensivo e a leitura defensiva são distintos no EA, enquanto o perfil atual do A JOIA usa um atributo de posicionamento compartilhado. [Ratings do EA Sports FC](https://www.ea.com/games/ea-sports-fc/ratings).

A ficha mostra os três atributos de maior peso por função. A tabela usa a média ponderada antes do arredondamento para ordenar notas visualmente iguais. OVR canônico, CA/PA, aptidão de posição e formato do save permanecem sob os contratos existentes. A calibração do motor de partidas segue pendente.

Na geração inicial e em quatro viradas anuais do mundo História V2 com a semente `f1-calibracao-20261211`, foram verificados 48.138 perfis ativos e 57.450 notas de função. Todos os perfis mantiveram o OVR canônico e todas as notas ficaram no intervalo de 1–20. Os totais incluem o mesmo atleta em anos diferentes. O ensaio cobre o catálogo e as viradas anuais do motor mundial.

### Expansão dos atributos simulados F1.2

A ficha passa de 15 para 29 atributos, distribuídos entre técnicos, físicos, mentais e de goleiro. Os 14 novos usam atributos relacionados como ponto de partida e variam deterministicamente por identidade. A evolução anual registra seus valores separadamente. A ficha e o scouting aprofundado mostram os cinco atributos de goleiro quando essa é a posição principal. O scouting continua usando faixas na escala de 1 a 20.

O pacote dos 29 atributos usa 36 caracteres ASCII, quatro a mais que o formato anterior. A leitura de um pacote antigo preserva os 15 valores originais e projeta os demais sob demanda. A gravação do pacote novo ocorre na evolução anual normal. O cálculo de OVR segue com os 15 atributos originais. Algumas funções já ponderam os novos atributos. O motor de partidas segue usando os atributos existentes até sua própria calibração.

O ensaio pareado com a semente `f1-atributos-pareado` comparou a geração inicial e quatro viradas anuais. Em 48.250 perfis ativos, o OVR e os 15 atributos originais coincidiram com a versão anterior. Na quarta virada, os 9.763 pacotes de atletas ativos somaram 351.468 caracteres ASCII, contra 312.416 no formato anterior. A medida cobre o campo de atributos antes da compressão do save.

### Calibração inicial do piloto de partidas F3 (11/12/2026)

O piloto manual F3/F4 segue opcional. A versão 2 da calibração passou a consultar os atributos simulados dos atletas da ficha e do banco ao aceitar o piloto, usa a projeção por identidade onde falta um pacote válido e mantém essa informação fixa até o fim da sessão. O registro final guarda as métricas coletivas e a versão, sem duplicar os pacotes de atributos. Sessões já iniciadas com a versão 1 continuam com as fórmulas da versão 1.

O domínio de bola e o passe longo entram na construção. Equilíbrio e aceleração entram nos duelos ofensivos, e marcação e antecipação nos defensivos. A conversão de chances passa a considerar movimentação ofensiva, um contra um e segurança do goleiro com as mãos. Seu multiplicador fica entre 0,90 e 1,10, ante 0,82 a 1,18 na versão anterior, porque a força já pesa nas taxas coletivas.

Em 2.700 partidas sintéticas pareadas, com 300 por combinação de cenário e motor, as equipes com o mesmo OVR e perfis equilibrados tiveram 51,0% de posse média de A e 2,42 gols por jogo no piloto novo, ante 51,3% e 2,40 no piloto anterior. No cenário com vantagem apenas em habilidades expandidas, a posse de A passou de 51,5% a 53,4% e seu acerto de passe de 85,2% a 87,8%. Com forças de 85 contra 65, a diferença média de xG caiu de 1,74 a 1,66, frente a 1,36 no motor convencional. O ensaio usou partidas sem disciplina, lesões ou substituições. A aderência do piloto a partidas reais e a homologação ampliada continuam pendentes.

### Cadência de passes do piloto F3 com referência externa (11/12/2026)

A versão 3 calibra o volume e a variação dos passes usando 36 partidas da fase de grupos da Euro 2024. Os 48 jogos da fase de grupos da Copa de 2022 servem de comparação independente. A fonte dos eventos é StatsBomb Open Data, na revisão `4b73468fc5b0f1950f9f66fada70ad3a4f9327cb`. [Repositório e metodologia dos dados](https://github.com/statsbomb/open-data/tree/4b73468fc5b0f1950f9f66fada70ad3a4f9327cb).

| Amostra | Passes por jogo | Desvio-padrão de passes | Acerto | Maior posse | Chutes por jogo | xG por jogo | Gols por jogo |
|---|---:|---:|---:|---:|---:|---:|---:|
| Euro 2024 · ajuste | 1.022,1 | 97,9 | 83,7% | 60,4% | 25,1 | 2,36 | 2,25 |
| Copa 2022 · comparação | 1.041,0 | 120,0 | 81,9% | 61,6% | 22,2 | 2,37 | 2,50 |
| Piloto v2 · 300 simulações | 540,8 | 7,9 | 83,1% | 52,6% | 19,1 | 2,50 | 2,50 |
| Piloto v3 · 300 simulações pareadas | 1.014,8 | 96,4 | 83,1% | 52,6% | 19,1 | 2,50 | 2,50 |

A cadência adicional varia por partida e usa sorteio próprio. Nas 300 simulações pareadas, as finalizações foram idênticas evento a evento. A versão 3 vale para novas ativações voluntárias do piloto. Partidas em andamento preservam sua versão. As comparações usam eventos dos dois tempos regulamentares. Na amostra real, a posse é estimada pelos intervalos de até dez segundos entre eventos sucessivos da mesma posse. Trata-se de uma aproximação à posse medida em campo. No piloto, a posse é medida em blocos simulados. As equipes simuladas têm força e OVR 75, sem disciplina, lesões nem substituições. O teste compara médias de torneios, sem reproduzir elencos, decisões táticas ou confrontos reais. A variação observada na Copa e a calibração de chutes, posse e xG seguem abertas.

Para reproduzir, use `node scripts/benchmark-piloto-f3.mjs <pasta data do StatsBomb> 300` com o repositório StatsBomb na revisão indicada.

### Perfil de finalizações e diagnóstico de posse do piloto F3

A versão 4 usa quatro faixas de xG por chute, inspiradas nas 902 finalizações da fase de grupos da Euro 2024. As faixas dividem os eventos nos cortes de 0,05, 0,15 e 0,35 de xG. As probabilidades usadas são 50%, 34%, 11% e 5%, com valores representativos de 0,03, 0,09, 0,23 e 0,575. São valores arredondados e suavizados para moderar o aumento do volume de chutes. O volume esperado parte da taxa de gols dividida pelo xG médio do perfil vigente. Com isso, a mudança aumenta as oportunidades e reduz a qualidade média por chute, preservando o xG esperado antes dos ajustes de conversão e dos limites. As novas partidas que optam pelo piloto usam o perfil novo. Sessões existentes preservam a versão.

| Amostra | Chutes por jogo | xG por chute | xG por jogo | Gols por jogo |
|---|---:|---:|---:|---:|
| Euro 2024 · referência | 25,06 | 0,094 | 2,36 | 2,25 |
| Copa 2022 · comparação independente | 22,21 | 0,107 | 2,37 | 2,50 |
| Piloto v3 · 300 jogos pareados | 19,13 | 0,131 | 2,50 | 2,50 |
| Piloto v4 · 300 jogos pareados | 25,62 | 0,096 | 2,45 | 2,43 |

A média de chutes fica cerca de 3,4 acima da Copa de 2022. As quatro faixas representam qualidade agregada, sem atribuir origem ou tipo de lance a partir do xG. Os jogos pareados usam OVR 75, sem disciplina, lesões ou banco.

O diagnóstico de posse usou os mesmos confrontos reais e um Elo aproximado obtido de resultados internacionais de 2002 até a véspera de cada torneio. A inicialização foi 1.500, com fator K de 20 e 60 pontos de mando fora de campo neutro. A conversão centra as seleções em OVR 75, usa 25 pontos de Elo por ponto de OVR e limita o resultado a 55–95. Na versão 4, o lado de maior posse ficou com 53,8% na amostra da Euro e 53,7% na da Copa, frente a 60,4% e 61,6% estimados dos eventos. A aproximação de força é genérica e as simulações usam planos equilibrados. Os números mostram a diferença residual com essa configuração. A calibração de posse permanece aberta. [Resultados internacionais usados no Elo](https://github.com/martj42/international_results/tree/ca84241bb3eed854a1956a2fab442fe4daad40dd).

O mesmo benchmark reproduz as versões 2 a 4. Para incluir as forças aproximadas, execute `node scripts/benchmark-piloto-f3.mjs <pasta data do StatsBomb> 300 <results.csv>`.

### Variação de posse no piloto F3

A versão 5 aumenta o peso da diferença técnica no controle da bola e aplica duas variações simétricas, uma por partida e outra por fase de cinco minutos. As duas são determinísticas pela semente da sessão. A escalação, as instruções em vigor e as expulsões continuam afetando cada intervalo. A probabilidade de posse de uma equipe fica limitada a 22%–78% por bloco. A mudança vale para novas ativações manuais do piloto. Sessões iniciadas mantêm a versão registrada.

| Confrontos com força estimada por Elo | Maior posse real | Piloto v4 | Piloto v5 | Posse real do favorito | Favorito no v4 | Favorito no v5 |
|---|---:|---:|---:|---:|---:|---:|
| Euro 2024 · referência | 60,4% | 53,8% | 60,1% | 59,4% | 53,2% | 55,9% |
| Copa 2022 · comparação | 61,6% | 53,7% | 59,1% | 57,8% | 52,6% | 54,5% |

Foram testadas 324 simulações por versão na Euro e 336 na Copa, distribuídas igualmente entre os confrontos de cada torneio. A coluna do favorito usa apenas partidas com OVR diferente após converter o Elo pré-torneio. O piloto continua subestimando quanto a posse tende a favorecer a seleção mais forte. As fases de controle representam variação simulada e as equipes usam planos equilibrados no benchmark. A posse real é aproximada pelos intervalos dos eventos do StatsBomb, conforme a seção de cadência de passes.

O volume médio de passes ficou em 1.019,5 na Euro e 1.029,4 na Copa em ambas as versões. Os chutes passaram de 26,07 para 26,10 e de 25,89 para 25,94. O xG médio passou de 2,619 para 2,624 e de 2,510 para 2,523. A rotina de benchmark da seção anterior reproduz os números e inclui a posse do favorito.

### Métricas do piloto nas súmulas F3/F14

O resumo da partida e a súmula em consulta detalhada mostram posse, passes certos e tentados, duelos ganhos e cobertura quando a ficha contém dados válidos do piloto. A apresentação segue a ordem mandante e visitante, mesmo quando o clube do treinador joga fora. A participação individual é calculada ao abrir o painel, com as linhas por minuto e os intervalos dos atletas em campo. As ações até a saída de um atleta são preservadas após lesão ou expulsão. Partidas antigas ou convencionais sem dados do piloto seguem sem esse painel.

A consulta usa o registro de partida já preservado no arquivo compacto. Os totais são calculados a partir das linhas arquivadas, com os campos já existentes no save. A consulta compacta continua lendo os placares sem descomprimir as súmulas.

### Análise do piloto por clube e edição F14

No Arquivo Vivo, a consulta detalhada de uma edição com filtro de clube reúne posse, passes certos e tentados, precisão e duelos ganhos. A tabela compara o clube selecionado aos seus adversários. A posse é ponderada pelo tempo registrado e a precisão usa todos os passes tentados no recorte. A tela informa a quantidade de partidas elegíveis com dados, as coberturas parciais, os minutos registrados e as exclusões administrativas ou por conflito.

O painel usa as linhas do piloto já disponíveis nas súmulas da edição. Cópias da mesma partida são consolidadas por ID. Se os totais das cópias divergem, a partida fica fora da análise. Jogos sem dados contam para a cobertura e ficam fora das taxas. A abertura do painel ocorre na consulta detalhada por clube.

A participação individual da edição é calculada ao abrir o painel do clube. A tabela reúne passes certos e tentados, duelos ganhos e disputados e jogos com pelo menos uma ação atribuída. Pode ser ordenada por passes certos ou duelos ganhos. O agrupamento usa o ID do atleta e o clube que consta na súmula de cada partida, inclusive em caso de transferência. O painel informa a cobertura própria da atribuição individual. Uma súmula pode ter totais coletivos e carecer dos intervalos individuais necessários para esta consulta.

Fontes primárias do planejamento, consultadas no repositório nesta elaboração:

- `docs/PLANO_TREINADOR_FM.md` — plano-base de 08/12/2026: arquitetura, F1–F10, limites, migração e testes.
- `docs/ADENDO_DOSSIE_A_JOIA_FM.md` — complementos F0.1 e F1–F10, expansões F11–F16, regras de mercado e escalação, referências oficiais do Football Manager e IFAB.
- Conversas de desenvolvimento do A JOIA até 10/12/2026 — cinco frentes simultâneas, decisões de produto, implementação incremental e PRs até #280.

As referências ao Football Manager são inspiração funcional do plano e do adendo, não prova de acesso a código, algoritmos internos ou coeficientes proprietários. Os parâmetros experimentais do A JOIA são escolhas de design calibráveis. Os subitens deste documento detalham a execução pretendida; não representam certificação de que já foram implementados. Atualizar este plano após cada pacote homologado com SHA, PR, resultados, riscos, pendências e status de publicação.
