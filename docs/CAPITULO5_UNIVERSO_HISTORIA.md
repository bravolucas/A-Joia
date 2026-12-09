# Capítulo 5 — Universo persistente (bloco inicial)

Base combinada: revisão 766a5b1 do capítulo 4 + main c29b9fd, sem arquivos em conflito; commit 3d7b409.

## Feed consultável
- Projeção somente de leitura do arquivo de edições, recordes de mercado e partidas recentes com ID. Não cria títulos, placares ou transferências e não aumenta o save.
- Fontes estruturadas e deduplicação por identidade; inconsistência de fonte suprime o fato ambíguo. O rótulo refere-se a registros do jogo, não a acontecimentos reais.
- Série C omitida até identificar prova da final; registros antigos continuam acessíveis separadamente, sem indicação de referência verificada.
- Ativo somente no treinador História V2. Express, modo jogador e saves legados mantêm feed anterior. Não altera RNG, regras esportivas, calendário ou armazenamento.
- Filtros por edição e categoria, resumo na central, sem expansão automática dos arquivos de partidas.
- Limite atual: partidas recentes apenas do clube controlado, mercado apenas recordes preservados (não lista completa). Não implementa calendário único, novos regulamentos, notícias de aposentadoria, mudanças de técnico ou resolução configurável de ligas.

## Aceite
Testes puros de integridade, conflitos, deduplicação, recarga JSON, isolamento e regressões de partidas, mercado, formação e carreira. Build e testes de interface do Express na revisão integrada. Homologação visual e teste de navegador do feed próprio ainda pendentes. Não publicar antes de integrar e validar os capítulos em sequência.

## Bloco 5.2 — agenda do universo
Projeção de leitura do calendário existente, sem nova RNG ou gravação no save. Exibe rodadas do clube, próxima copa conhecida, playoffs/marcos quando selecionados pelo motor, janela intermediária registrada, resultados recentes canônicos e próxima rodada de cada liga mundial de ida e volta. Ordenação respeita próxima decisão do motor em empate de datas. Série C/D e fases sem data não são convertidas em falsas rodadas. Não é um novo scheduler: inscrições, aposentadorias, categorias de base e prêmios ainda não são executados por fila unificada. Teste de integração compara uma rodada mundial prevista com o avanço efetivo do motor.

## Bloco 5.3 — profundidade de consulta e representação das rodadas
Três níveis de consulta no Arquivo Vivo do treinador História: agregada (tabela/líderes, sem decodificar partidas), compacta (placares sem súmulas/lances), detalhada (registros existentes). Mudança de consulta não altera o save. Ao iniciar novos calendários História V2, súmulas das ligas externas usam o codec comprimido já utilizado pelo arquivo definitivo; memória de jogadores, decisões de mercado e resultados continuam com o mesmo motor. Saves antigos não recebem a flag retroativamente; Express não recebe a flag. Teste pareado de 56 partidas com recargas intermediárias verifica equivalência e registra bytes. Estes são níveis de leitura/armazenamento, ainda não três motores esportivos ou uma configuração do mercado por liga. Não reduzir dados históricos para ganhar desempenho.

## Bloco 5.4 — comprovação da Série C
No História V2, o arquivo da edição e o registro anual de títulos não recorrem ao líder regular quando falta decisão comprovada. Exige ida/volta, finalistas, agregado coerente e critério de desempate registrado. Empate com campeão decidido por pênaltis não implica reconstruir cobranças ausentes. Feed consulta a final persistida, inclusive quando o campo legado aponta para o líder. Saves legados não são regravados por consulta; outras galerias já persistidas sem prova não são migradas neste bloco. Express mantém política anterior.

## Bloco 5.5 — playoff sul-americano após Libertadores
Para História V2, a transição interativa do terceiro colocado passa a depender de 8 grupos completos, 96 placares, tabelas reconciliadas e vagas da edição anterior. Cria fase de grupos da Sul-Americana apenas entre classificados diretos disponíveis, excluindo os inscritos na Libertadores, e playoff de oito segundos contra os oito terceiros comprovados. Usuário entra diretamente no playoff, sem repetir grupos; líderes aguardam as oitavas. Em caso de cadastro incompleto não criar mata-mata fictício. A fase de grupos externa é simulada no momento da transição; não é ainda sincronizada rodada a rodada com o calendário global. Entrada direta na Sul-Americana e preliminares integrais permanecem pendentes. Express conserva caminho anterior.

## Bloco 5.6 — cadastro continental congelado
História V2 materializa as vagas sul-americanas da edição, inclusive clubes extras identificados por nome, e conserva o snapshot na agenda. Para usuário classificado diretamente à Sul-Americana, uma Libertadores externa completa fornece os terceiros verificados e é arquivada junto às copas locais para impedir novo sorteio histórico. Se insuficiência de dados, o caminho real não inventa terceiros; o formato simplificado sem playoff continua possível. A fase preliminar integral dos demais clubes e a execução simultânea rodada a rodada ainda não estão modeladas. O Express continua no fluxo anterior.

## Bloco 5.7 — preliminares externas Libertadores
Piloto História V2: quando o cadastro comporta 32 participantes, reserva os classificados diretos, decide as vagas restantes em duelos reais do motor (ida/volta, agregado e pênaltis quando necessário) e arquiva as fases. Aplica-se à Libertadores externa e ao clube do usuário com entrada direta; não simula a pré do próprio usuário. Composição insuficiente/incompatível mantém a política anterior, sem declarar conformidade integral. O número de fases e byes segue a política simplificada do jogo, não o regulamento oficial. Sem sorteio por força para eliminar clubes na formação do grupo quando o piloto é aplicável.

## Bloco 5.8 — grupos simultâneos e intervalo ida/volta
Novas campanhas continentais sul-americanas História V2 persistem os resultados dos oito grupos rodada a rodada, com classificação parcial derivada dos placares (sem completar rodadas futuras por consulta). Reutiliza o motor de grupos já existente em agenda IA, sem habilitar decisões automáticas incompatíveis com a UI do treinador. Ida e volta separadas por 0,24 mês de jogo, inclusive preliminar/playoff. Campanhas antigas e Express não ganham o marcador retroativamente. Edição externa ainda é processada em bloco; a sincronização das duas competições e mata-mata dos outros clubes após eliminação continuam pendentes. Testes de 6 rodadas, recarga, prova dos terceiros e intervalo.

## Bloco 5.9 — continuidade continental após eliminação
Campanhas novas com grupos sincronizados usam a máquina de rodadas IA para continuar a chave após eliminação e para o playoff que antecede as oitavas de um líder da Sul-Americana. Não definem o campeão na tela de eliminação; ida e volta externas são separadas e chaves de ação distinguem as rodadas. A repescagem do terceiro colocado é criada após confirmação da última rodada de grupos, sem esperar a final da Libertadores. A UI distingue rodada sem jogo do usuário de resultado pendente. A fase de grupos externa da Sul-Americana ainda é construída em bloco nessa transição, e Libertadores externa para usuário diretamente na Sul-Americana ainda é resolvida em bloco. Testes de calendário e continuidade; versões anteriores não recebem marcador retroativo.

## Bloco 5.10 — regressão da repescagem e ordem do calendário
A auditoria 5.9 falhou no teste antigo de repescagem, que não executava as rodadas IA agora explícitas. O teste passa a exigir avanço a cada ação, inclusive IA, e campeão somente no término. Novo teste de integração: confirmação da fase de grupos insere Sul-Americana em julho antes das oitavas da Libertadores, mantém campeão nulo, recarga determinística e rejeita chave repetida. O resolver público da copa História V2 verifica o compromisso real do calendário e bloqueia antecipação por atalho com liga anterior ou resultado pendente. Testes novos ainda sujeitos à CI.

## Bloco 5.11 — correção de regressão e longevidade
O fixture de integração da repescagem omitia forcaUsuario, exigida pelo motor: completa o dado sem relaxar a prova de terceiros. Auditoria 45 anos legado parou após 43 temporadas no limite de 40 anos de gestão de clube antigo; permite até 50 anos de atualização acumulada somente em cadastro unificado História V2. Mantém limite 40 para legado/Express e teste de idempotência/finanças previamente processadas. Reauditoria obrigatória.

## Bloco 5.12 — Libertadores externa no calendário da Sul-Americana
Quando o treinador começa diretamente na Sul-Americana com vagas verificáveis, a Libertadores externa entra como campanha IA no mesmo calendário, antes da Sula em datas empatadas. Seu representante interno não é clube do usuário; nenhuma decisão manual ou Mundial do treinador é criado por seu título. A última rodada dos grupos entrega os oito terceiros comprovados à Sula antes do fechamento de seus grupos, e o mata-mata externo prossegue por datas. Resumo externo não atribui partidas ao treinador. Preliminares externas continuam calculadas no sorteio, e o caso inverso (usuário Libertadores, Sula externa antes da repescagem) permanece pendente. Teste de seis rodadas intercaladas, recarga e prova de terceiros. Sem alteração em campanhas antigas.
