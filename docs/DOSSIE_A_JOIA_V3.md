> **Versão 3.3 — revisão de 10/12/2026.** Acrescenta 12A.5 (leitura completa das páginas oficiais). **Versão 3.2:** Acrescenta 12A.4 (o que cada referência diz e o que muda) e corrige F0.1-H. **Versão 3.1:** Acrescenta F0.1-H (teto salarial), F0.1-I (inventário de bloqueios) e F0.1-J (pesquisa sobre o FM). **Versão 3:** Esta versão mantém todo o texto da versão 2 e acrescenta: (1) o capítulo 12A, com o que foi conferido no código e o que muda no plano; (2) blocos **"Aprimoramento V3"** dentro de F0.1 e de cada fase F1–F16, que transformam as referências em regras, dados e testes concretos; (3) a seção 32.1, com a situação de cada referência. Nada de código foi alterado nesta revisão.

Versão 3 \| 10 de dezembro de 2026 (revisão da versão 2)

Treinador História v2 • expansão inspirada no Football Manager

Documento consolidado: guia do jogo, arquitetura existente, correção
prioritária de mercado, fases F0.1–F16, validação e publicação. Mantém a
identidade do A JOIA e transforma as ideias em especificações
executáveis, sem reproduzir algoritmos ou ativos proprietários.

## Base de referência

| **Fonte**                      | **Situação**                                                                                 |
|--------------------------------|----------------------------------------------------------------------------------------------|
| Dossiê A JOIA v1               | Documento original; guia e F1–F10 preservados e revisados.                                   |
| GitHub main aece458            | Linha de base da versão 1; capítulos 1–6 integrados.                                         |
| PR \#258 • 1d747313            | Primeiro bloco financeiro implementado em branch; não integrado à main na última referência. |
| Adendo ao dossiê e pesquisa FM | F0.1, complementos F1–F10, expansões F11–F16.                                                |

Consulta à CI em 10/12/2026: núcleo Treinador 2.0, auditoria de
escalação e Capítulo 1 concluídos com sucesso; Validar A JOIA ainda em
execução. Isso não equivale à homologação completa nem à publicação.

## Princípio central

Liberdade de gestão com consequências reais: permitir vendas legítimas
sem veto artificial de posição, impedir propostas sem lastro financeiro,
preservar identidade e histórico de cada atleta e responsabilizar clubes
e treinadores por suas decisões.

Escopo principal: Treinador História, independente e após aposentadoria
do jogador História. Express e demais modos são protegidos por
regressões.

Decisões de design e parâmetros numéricos propostos permanecem sujeitos
à calibração e às aprovações indicadas neste documento.

# Índice de navegação

PARTE I — Guia do jogo (linha de base)

01\. Explicação do jogo

02\. Como funciona por dentro

03\. Modos de jogo

04\. Sistema de jogo: temporada, calendário, competições e partidas

05\. Lógica de jogo e inteligência artificial

06\. Funcionalidades por modo

07\. Atributos

08\. Base de dados

09\. Sistemas dentro do jogo

10\. Como jogar

11\. Glossário

PARTE II — Roteiro mestre de execução

12\. Ponto de partida e situação atual

13\. Regras transversais e método de entrega

13A. F0.1 — Liberdade de mercado e integridade financeira

13B. F0.2 — Desempenho, armazenamento e estabilidade

14\. F1 — Ficha FM e atributos completos

15\. F2 — Desenvolvimento, base e aposentadoria

16\. F3 — Motor de partida por lances

17\. F4 — Tática no padrão FM

18\. F5 — Treino, condição e lesões

19\. F6 — Vestiário, moral e comunicação

20\. F7 — Comissão técnica, delegação e observação

21\. F8 — Mercado e IA de transferências

22\. F9 — Clube, diretoria, torcida e instalações

23\. F10 — Portal do treinador e interface final

24\. F11 — Carreira profissional do treinador

25\. F12 — Seleções nacionais

26\. F13 — Mundo vivo e IA institucional

27\. F14 — Centro de estatísticas avançadas

28\. F15 — História, recordes e legado

29\. F16 — Auditoria, equilíbrio e homologação

30\. Ordem de execução, dependências e decisões

31\. Matriz de homologação e protocolo de entrega

32\. Biblioteca de referências e rastreabilidade

Os títulos hierárquicos do Word permitem navegar pelo Painel de
Navegação.

# PARTE I — O JOGO NA LINHA DE BASE

Retrato técnico original do commit aece458, preservado como referência
anterior à implementação das fases novas. O estado específico do mercado
em PR \#258 consta na Parte II.

## 1. Explicação do jogo

O A JOIA é um simulador de carreira de futebol de campo que roda no
navegador (celular e computador). O jogador vive uma carreira inteira —
como atleta, como treinador ou os dois em sequência — dentro de um mundo
de futebol que continua andando sozinho: clubes sobem e caem, atletas
evoluem, envelhecem, mudam de clube e se aposentam, técnicos são
contratados e demitidos, e tudo isso fica registrado como história.

Três ideias guiam o jogo:

- A carreira é o centro. Cada modo conta a trajetória de uma pessoa: da
  peneira à Bola de Ouro, ou do primeiro emprego no banco à seleção
  nacional.

- O mundo é vivo e tem memória. O que acontece fica gravado (temporadas,
  títulos, transferências, recordes) e pode ser consultado na História
  do futebol, no museu e nas fichas. O jogo não inventa resultados,
  títulos ou anos que não foram simulados.

- A mesma semente gera a mesma carreira. Cada carreira tem um código. O
  mesmo código com as mesmas escolhas reproduz a mesma história.

Identidade: azul-claro de diamante, efeitos modernos com respeito a
"movimento reduzido", tudo em português, celular primeiro.

Ponto de partida do calendário: 2026. Escala de qualidade: OVR de 40 a
99 (elite mundial entre 95 e 99). Moeda: euro, em € mil (salários por
mês no mundo; anual no contrato do atleta do usuário).

## 2. Como funciona por dentro

Explicação em linguagem simples, para quem não programa.

### 2.1 Onde o jogo roda

- O jogo é um site estático (React + Vite) publicado no GitHub Pages.
  Não existe servidor: toda a simulação acontece no aparelho de quem
  joga.

- Os saves ficam no navegador (IndexedDB, com cópia de segurança no
  localStorage). Trocar de navegador ou limpar dados do site apaga as
  carreiras — por isso existe exportação de backup do Treinador
  História.

- Atualizações chegam por um service worker; o botão "Atualizar jogo ·
  manter saves" força a nova versão sem apagar carreiras.

### 2.2 Saves

| **Chave**                        | **Modo**                                                           |
|----------------------------------|--------------------------------------------------------------------|
| ajoia_rapido_v1                  | Modo História (jogador) — e o treinador que continua essa carreira |
| ajoia_treinador_v1               | Modo Treinador (começo direto como técnico)                        |
| ajoia_express_anual_v1           | Modo Express atual                                                 |
| ajoia_express_v1                 | Express antigo (só leitura/recuperação)                            |
| ajoia_save_auto, ajoia_save_1..5 | Modo Carreira completo                                             |
| ajoia_desafios_v1                | Desafios históricos                                                |
| museu e hall                     | registros próprios                                                 |

Detalhes importantes:

- O arquivo histórico (o "universo": temporadas de todos os atletas,
  edições de competições, seleções) cresce a cada ano e é gravado em
  registro separado, compactado (LZString/gzip), e só é regravado quando
  muda — no fechamento da temporada
  (src/simulacao/armazenamentoMundo.js, arquivoSave.js,
  serializacaoHistoricaIncremental.js).

- Há fila de gravação com confirmação; uma falha de gravação não perde o
  último save confirmado.

- O Treinador História tem pontos de recuperação e exportação/importação
  de backup (pontoRecuperacaoHistoria.js, validarBackupHistoria.js).

- Regra do projeto: nenhum save pode quebrar. Toda mudança de formato
  tem versão e migração testada.

### 2.3 Sorteio com semente

- comSemente(codigo, etiqueta, fn) (src/jogador/rapido.js) troca
  temporariamente o gerador aleatório por um gerador determinístico
  (mulberry32) alimentado por código\|etiqueta (ex.: jogar:2027).
  Resultado: a mesma carreira, com as mesmas escolhas, sai igual.

- O Express usa rngExpress(semente) próprio; o Treinador História usa
  geradorTecnico(...) e sementes por sessão de partida.

- Lacuna conhecida: quando o calendário do treinador é avançado pela
  tela, as partidas da liga do usuário usam Math.random
  (avancarCalendarioTecnico(c, acao, rng=sorteio) em
  src/treinador/tecnico.js). Refazer o mesmo momento pode dar outro
  placar. Correção prevista no passo 0 da F1.

### 2.4 Organização do código

| **Pasta**        | **O que tem**                                                                                                   |
|------------------|-----------------------------------------------------------------------------------------------------------------|
| src/dados/       | Cadastro: clubes, ligas, nacionalidades, posições, personalidades, atletas reais, acervos históricos, uniformes |
| src/comum/       | Biblioteca central (lib.js: OVR, mundo, Bola de Ouro, sorteios), arte, cenas, componentes visuais               |
| src/jogador/     | Modo História (jogador) e Modo Express                                                                          |
| src/treinador/   | Carreira de treinador (rápida e História v2)                                                                    |
| src/simulacao/   | Mundo vivo, economia, força de equipe, motor de partidas, arquivo histórico, ficha FM                           |
| src/competicoes/ | Regulamentos, sorteios, copas, vagas, Copa do Mundo, pênaltis                                                   |
| src/historia/    | História do futebol, recordes, rankings, ídolos, links entre entidades                                          |
| src/museu/       | Museu pessoal e permanente                                                                                      |
| src/completo/    | Modo Carreira completo (o jogo original, jogo a jogo)                                                           |
| src/desafios/    | Desafios históricos                                                                                             |
| tests/           | 343 testes de lógica (\*.test.mjs) e 96 testes de navegador (\*.spec.mjs)                                       |

## 3. Modos de jogo

O menu inicial (src/App.jsx) oferece:

### 3.1 Modo História (jogador) — o modo principal

"Da peneira à Bola de Ouro." Você cria um atleta de 16 anos e joga a
carreira temporada a temporada, decidindo nos momentos importantes.
Arquivo central: src/jogador/rapido.js (lógica) e ModoRapido.jsx
(telas).

- Criação: nome, nacionalidade (83), posição (15), personalidade (12),
  origem (12), pé, número, aparência, ritmo.

- Cada temporada: pré-temporada (cartas de treino) → temporada simulada
  com momentos jogáveis (minijogos de pênalti, falta, passe, lance
  decisivo) → copas e seleção → fechamento com prêmios → eventos e
  decisões de carreira (propostas, empresário, coletivas).

- Fim: aposentadoria a partir dos 33 (forçada em casos extremos), legado
  em 6 níveis, museu, e opção de virar treinador na mesma carreira.

### 3.2 Modo Treinador (Treinador História)

"Gestão e carreira independente." Começa direto como técnico
(ajoia_treinador_v1) ou continua o jogador aposentado do Modo História.
Arquivos: src/treinador/tecnico.js (núcleo), CarreiraTecnico.jsx e
CentroTreinador.jsx (central com 9 áreas: Visão geral, Elenco,
Transferências, Calendário, Competições, Estatísticas, Carreira, Clube,
Treinadores).

Existem duas gerações:

- Treinador rápido/legado: temporada por etapas (4 blocos de rodadas:
  10, 19, 29 e 38), cartas de decisão, reuniões de emergência.

- Treinador História v2 (modalidade:'historia' e motorTecnicoVersao:2):
  calendário contínuo com cada partida, partida manual em blocos de 15
  minutos, elenco real do mundo, mercado, base, comissão, treino,
  condição física, lesões, disciplina, convivência, olheiros, imprensa,
  finanças e central de decisões. É o alvo da Parte II.

Carreira de técnico vai até 85 anos; pode pedir demissão, ficar
desempregado, receber convites (inclusive de seleções — assumir seleção
encerra o vínculo com clube) e se aposentar.

### 3.3 Modo Express

"Uma decisão por temporada." Carreira de jogador em ritmo anual, com
motor próprio e leve (src/jogador/express/): perfil por classe (regular,
promissor, elite, geracional), papel no elenco pela diferença entre OVR
e força do clube, evolução anual, mercado, seleções, prêmios, cartas
colecionáveis e Hall da Fama. Depois da aposentadoria, há o Treinador
Express (profissão técnica anual no mesmo save). Não carrega o universo
do História.

### 3.4 Modo Carreira completo

O jogo original (src/completo/AJoiaGame.jsx, ~8.700 linhas): calendário
round-robin de verdade, partidas ao vivo lance a lance, mata-matas,
Libertadores/Champions com grupos, Copa do Mundo, nota individual por
partida, técnico do clube, vestiário. Saves próprios (5 slots +
automático). Não pode mudar de comportamento com as fases F1–F10.

### 3.5 Acervo

- Desafios históricos (src/desafios/): 3 cenários de treinador
  inspirados em temporadas reais (Santos 2002, Leicester 2016, Flamengo
  2019), com objetivo, força e orçamento.

- Meu museu (src/museu/): museu pessoal de cada carreira, com abas
  Jogador e Treinador (camisas, taças, prêmios, percurso).

- Hall da Fama (Express).

- História do futebol (dentro das carreiras): clubes, jogadores,
  treinadores, competições, prêmios, recordes e rankings, todos com
  links entre si no padrão FM.

## 4. Sistema de jogo: temporada, calendário, competições e partidas

### 4.1 A temporada

Ano civil começando em 2026. Cada temporada fecha com: estatísticas de
todos os atletas, evolução/declínio, transferências da IA,
aposentadorias, novos jovens, prêmios (Bola de Ouro, Chuteira de Ouro,
melhores por liga), acesso e rebaixamento (girarLigas), atualização do
arquivo histórico e das galerias de títulos.

### 4.2 Calendário

- Modo História (jogador): calendário contínuo com datas — rodadas da
  liga entre estadual, copa nacional e continental
  (ligasCalendarioRapido.js, copasJogador.js). Cada rodada da liga do
  seu clube é disputada; você pode jogar com estratégia (manter o plano,
  buscar a vitória, proteger) ou pular.

- Treinador História v2: agenda de compromissos (liga, copa, janelas de
  mercado intermediárias) com proximoCompromissoTecnico,
  agendaCalendarioTecnico e avancarCalendarioTecnico. O mundo avança
  junto a cada data (avancarMundoTecnico).

- Janelas de transferência por país (janelasPorLiga, JANELAS_BRASIL,
  janelas europeias).

### 4.3 Competições

22 ligas em pirâmide (PIRAMIDE_LIGAS, girarLigas):

| **Grupo**          | **Ligas (multiplicador de nível)**                                                                                                                |
|--------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| Brasil             | Brasileirão (0,80), Série B (0,62), Série C (0,51), Série D (0,44)                                                                                |
| Elite europeia     | Premier League (1,0), La Liga (1,0), Serie A (0,95), Bundesliga (0,95), Ligue 1 (0,88), Liga Portugal (0,82), Eredivisie (0,78), Süper Lig (0,74) |
| Segundas europeias | Championship (0,72), 2. Bundesliga (0,68), LaLiga 2 (0,66), Serie B Itália (0,64), Ligue 2 (0,63), Liga Portugal 2 (0,55)                         |
| Outras             | Liga Profesional Argentina (0,70), Outras Sul-Americanas (0,65), Liga Saudita (0,60), MLS (0,58)                                                  |

Copas e torneios: estaduais (Paulista com regulamento próprio), Copa do
Brasil e copas nacionais europeias, Libertadores, Sul-Americana,
Champions, Europa League, Conference, Mundial de Clubes, playoffs da
Série B, Copa do Mundo de 48 seleções, continentais de seleções (Copa
América, Eurocopa etc.), eliminatórias e amistosos. Vagas internacionais
por classificação (vagasInternacionais.js, vagasSulHistoria.js),
sorteios (sorteio.js), mata-mata com ida e volta, prorrogação e pênaltis
(formatoMataMata.js, disputaPenaltis.js). Acervo histórico real de
campeões das principais competições.

### 4.4 Os quatro motores de partida

O jogo tem quatro formas de decidir um jogo, cada uma para um uso:

| **Motor**                           | **Onde**                                                                      | **Como decide**                                                                                                                                                                                                                                                                                                                                                         |
|-------------------------------------|-------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Mundo (temporada inteira)           | simularTemporadaMundo em lib.js                                               | Não joga partida por partida: sorteia jogos, gols e assistências de cada atleta por Poisson a partir do OVR, da posição e da liga.                                                                                                                                                                                                                                      |
| Placar por força (Poisson)          | motorPartidaTecnico.js                                                        | Taxa de gols = baseGols × e^(0,025 × (ataque − defesa adversária) + mando + ritmo + forma), limitada entre 0,16 e 5,5; placar por Poisson. Usado pelo treinador e pelo Express. Sem vantagem para o usuário.                                                                                                                                                            |
| Partida História v2                 | finalizacoesHistoria.js, dinamicaPartidaHistoria.js, sessaoPartidaHistoria.js | Sobre a taxa de gols do motor acima: gera finalizações com xG (50% chances de 0,06, 35% de 0,16, 15% de 0,32), cartões, expulsões, lesões, substituições (5 trocas, 3 janelas), goleiro improvisado; autoria de gols/assistências pelos atributos; sessão manual em blocos de 15 min com decisões. Calibração por liga para Alemanha e Espanha (calibracaoHistoria.js). |
| Partida ao vivo (Carreira completa) | AJoiaGame.jsx                                                                 | Lances narrados com ações do jogador, nota por partida, contexto (minuto, placar, clima, formação).                                                                                                                                                                                                                                                                     |

O Modo História (jogador) usa a força do clube e o motor de placar para
a liga, e momentos jogáveis (minijogos) para os lances do atleta.

### 4.5 Força das equipes

avaliarForcaEquipe (src/simulacao/forcaEquipe.js) é a régua única dos
três modos:

- Os 11 titulares saem por setor: 1 GOL, 4 DEF, 3 MEI, 3 ATA (os
  melhores disponíveis; lesionados e suspensos não entram).

- Força = média dos titulares + 12% do efeito dos reservas + 12% do
  desequilíbrio entre setores + fase do clube (±1,5) + estrutura (±3) +
  bônus.

- Ataque e defesa derivam dos setores (ataque pesa ATA 70% e MEI 30%;
  defesa pesa DEF 55%, GOL 30%, MEI 15%).

- O atleta do usuário só muda a força pela diferença para o titular que
  ele substitui, proporcional ao tempo em campo — um craque nunca vale
  por onze.

## 5. Lógica de jogo e inteligência artificial

### 5.1 O mundo (todos os atletas)

gerarMundoJogadores cria o mundo no início: 1.775 atletas reais (com
nome, posição, OVR e, quando há, nascimento e nacionalidade) nos clubes
cobertos, e elencos gerados para os demais clubes conforme a força do
clube. Total ativo ≈ 9.500 atletas. Cada atleta tem: ovr, potencial,
picoIdade (26–30), traco, estilo, idade, clube, liga, contrato, salário,
valor e histórico.

A cada temporada (simularTemporadaMundo):

- Rendimento: jogos = 24–40 ajustados por OVR e idade (veteranos jogam
  menos; goleiros sofrem menos com idade); gols e assistências por
  Poisson (posição.golBase × nível × jogos, nível cai em ligas fortes);
  nota de 5,3 a 9,6; defesas e jogos sem sofrer gol para goleiros.

- Evolução: até o pico, sobe ~28% da distância até o potencial por ano
  (+0–1); depois do pico, cai 0–2 e acelera com a idade. No Treinador
  História v2 a evolução usa evolucaoIndividualHistoria (minutos
  jogados, estrutura da base, treino) e os 15 atributos evoluem junto.

- Aposentadoria: a partir dos 34, chance crescente; obrigatória aos 41
  (v2 tem regra própria).

- Contratos: diminuem 1 ano; no fim, a IA renova (titular, jovem ou
  acima da força do clube, dentro do teto salarial) ou libera.

- Transferências da IA: quem ficou bem acima da força do clube (\> +5)
  tende a subir; quem ficou bem abaixo (\< −10) tende a descer; jovens
  sem espaço em grandes são emprestados; o traço muda tudo (leal fica,
  ambicioso busca clube maior, mercenário vai a quem paga, nostálgico
  volta ao clube que o revelou, patriota prefere o próprio país). Toda
  compra exige caixa (no máximo 60% num único atleta) e cabe na folha.

- Reposição: aposentados são repostos por jovens de 16–19 anos; no v2,
  as academias dos clubes formam turmas anuais.

- Prêmios: o melhor do ano pelo scoreJogadorMundo ganha a Bola de Ouro
  do mundo.

### 5.2 IA dos clubes (Treinador História v2)

- Projeto do clube por temporada: objetivo (formação, permanência,
  recuperação, competir), setores carentes, folha e teto salarial
  (prepararProjetosClubes, financasClubesV2.js).

- Identidade institucional fixa por clube (perfilInstitucional.js):
  formador, competitivo, vendedor, econômico, ambicioso ou tradicional —
  muda paciência com o técnico, duração de contratos, idade-alvo e
  prioridade.

- Planejamento de reforços por posição mínima, folha e perfil
  (planejamentoElencosIA.js), renovações (contratosIA_V2.js),
  investimento nas academias (investimentoAcademiaHistoria.js).

### 5.3 IA dos técnicos

- Cadastro persistente de técnicos do mundo com reputação, passagens,
  demissões e contratações (mercadoTecnicosIA.js, tecnicosMundo.js,
  CentralTecnicosIA.jsx).

- Identidade tática por técnico (identidadeTaticaIAHistoria.js): estilo
  derivado do ID do técnico; redistribui ataque/defesa no motor, sem dar
  força extra.

### 5.4 IA do mercado de técnicos (sua carreira)

Propostas por mérito (temporadas concluídas e verificáveis), prestígio
do clube, afinidade com o projeto e divisão (mercadoProfissionalV2.js);
negociação com estratégia prudente/ousada e cláusula; riscos de demissão
por metas (exigenciasTecnico.js, pacto com a diretoria).

### 5.5 Bola de Ouro e prêmios

scoreBolaDeOuro: OVR, gols, assistências, nota, peso da liga e peso dos
títulos (Copa do Mundo 3, continental de seleção 2, continental de clube
2, Mundial 1,5, liga 1, copa 0,8, estadual 0,2, segunda divisão 0,1).
Top 3 registrado. Prêmios de liga, técnico do ano, artilharia.

## 6. Funcionalidades por modo

| **Área**                        | **História (jogador)**                        | **Treinador História v2**                                            | **Express**         | **Completo**    |
|---------------------------------|-----------------------------------------------|----------------------------------------------------------------------|---------------------|-----------------|
| Criação detalhada               | ✔ (posição, personalidade, origem, aparência) | ✔ (estilo; ou herda o ex-jogador)                                    | ✔ (classe sorteada) | ✔               |
| Calendário com datas            | ✔                                             | ✔                                                                    | — (anual)           | ✔               |
| Partida jogável                 | minijogos e momentos                          | sessão manual de 15 em 15 min                                        | —                   | lances ao vivo  |
| Elenco real do mundo            | atleta no elenco                              | gestão completa                                                      | catálogo leve       | elenco gerado   |
| Mercado                         | propostas, empresário, negociação             | contratar, vender, emprestar, renovar, ofertas, janela intermediária | anual               | ✔               |
| Base/academia                   | —                                             | academia v2, perfil de formação                                      | —                   | —               |
| Treino                          | cartas de pré-temporada                       | 3 planos + delegação                                                 | foco anual          | rotinas físicas |
| Condição/lesões                 | lesão da temporada                            | fadiga por calendário, departamento médico                           | lesão anual         | ✔               |
| Moral                           | moral do atleta                               | moral do time + convivência individual                               | —                   | vestiário       |
| Imprensa                        | coletivas                                     | entrevistas da imprensa local                                        | —                   | coletivas       |
| Seleções                        | convocação, Copa, continental                 | treinar seleção                                                      | ✔                   | ✔               |
| Museu / legado                  | ✔                                             | ✔                                                                    | Hall                | ✔               |
| História do futebol / fichas FM | ✔                                             | ✔                                                                    | —                   | —               |

## 7. Atributos

### 7.1 Atleta do usuário (Modo História e Completo)

- 6 atributos numéricos (NUM_ATTRS): velocidade, finalização, passe,
  drible, defesa, físico — de 40 a 99, cada um com teto próprio
  (potencial).

- 2 em estrelas: fintas e perna ruim (1–5).

- OVR (calcOVR): média ponderada pelos pesos da posição (ex.: goleiro
  pesa defesa 3,2, finalização 2,2 como "reflexo", físico 1,8…) + ajuste
  de fintas e perna ruim (mais forte em posições ofensivas). Funções
  táticas (falso 9, ala invertido, líbero, pressão, matador) mudam os
  pesos.

- Personalidade (12): define ritmo de crescimento, idade do auge,
  velocidade do declínio, risco de lesão e fama (ex.: precoce cresce
  1,7× mas cai a partir dos 26; maturado cresce 0,75× e só declina aos
  34).

- Origem (12): várzea, base de grande, futsal, herdeiro, tardio,
  prodígio, areia, escola, interior, rua, projeto social, escola de
  goleiros — muda tetos e começo.

- Traços (escolhidos aos 19, 24 e 29): finalizador, maestro, muralha,
  fenômeno, decisão, líder, ídolo, imortal, cidadão, velocista,
  holofote.

- Insígnias (14, com níveis) por manter atributos altos várias
  temporadas ou cumprir marcos.

### 7.2 Atletas do mundo

ovr, potencial (teto), picoIdade, traco (7: leal, ambicioso, mercenário,
nostálgico, patriota, aventureiro, estável), estilo (6: artilheiro,
criativo, lutador, técnico, físico, velocista), posição e posições
secundárias (newgens).

### 7.3 Perfil de atributos do Treinador História (Capítulo 3)

Já existe um perfil de 15 atributos
(src/simulacao/perfilAtletaHistoria.js):

| **Grupo** | **Atributos**                                             |
|-----------|-----------------------------------------------------------|
| Técnico   | finalização, passe, drible, desarme, cruzamento, reflexos |
| Físico    | velocidade, resistência, força, agilidade                 |
| Mental    | decisão, posicionamento, concentração, visão, compostura  |

- Escala 1–99. O OVR continua canônico: os atributos são ajustados para
  que a média ponderada pela posição devolva exatamente o OVR.

- Gerados de forma determinística pelo ID do atleta (projeção) e
  gravados compactos ('1:' + 30 caracteres) quando evoluem na simulação.

- Personalidade oculta (3): profissionalismo, determinação,
  adaptabilidade (35–90, pelo ID).

- Potencial observado em faixas (Excepcional, Destaque, Promissor, Em
  desenvolvimento, Incerto) — o teto exato não é mostrado.

- Usado para autoria de gols e assistências
  (atributosAutoriaHistoria.js) e pelo desenvolvimento.

### 7.4 Treinador

OVR de técnico (calcularOvrTecnico), reputação contextual, estilo
(ofensivo, equilibrado, defensivo), formação preferida, legado em
níveis. A comissão do rápido tem 3 cargos sem atributos (auxiliar +1
força, preparador +1 de evolução para menores de 30, olheiro +2 nos
jovens); o História tem comissão nominal (pessoas do mundo) com contrato
de uma temporada.

### 7.5 Clube

forca (nível esportivo do cadastro), liga, cor; no universo: fase,
mercado, estrutura; identidade institucional; caixa, folha, teto
salarial, dívida (v2); estrutura e reputação da academia; torcida (0–100
do atleta e diretoria/torcida do técnico).

## 8. Base de dados

| **Conjunto**                | **Tamanho**                                                                               | **Arquivo**                                        |
|-----------------------------|-------------------------------------------------------------------------------------------|----------------------------------------------------|
| Clubes                      | 407                                                                                       | src/dados/data.js (CLUBES) + extras internacionais |
| Ligas                       | 22                                                                                        | LIGAS                                              |
| Nacionalidades              | 83                                                                                        | NACIONALIDADES (nomes regionais por país)          |
| Posições                    | 15 (GOL, ZAG, LD, LE, VOL, MC, MEI, PD, PE, SA, ATA, ME, MD, ALE, ALD)                    | POSICOES                                           |
| Atletas reais               | 1.775                                                                                     | JOGADORES_REAIS_BASE + metadadosAtletasReais.js    |
| Lendas                      | 52                                                                                        | LENDAS                                             |
| Clássicos reais             | 37                                                                                        | CLASSICOS                                          |
| Personalidades              | 12                                                                                        | PERSONALIDADES                                     |
| Eventos de carreira         | 22 + 11 extras + 13 de vida + 16 de campo + 13 de aposta                                  | rapido.js                                          |
| Cartas de pré-temporada     | 103                                                                                       | CARTAS_PRETEMPORADA                                |
| Itens/investimentos da loja | 73                                                                                        | INVESTIMENTOS                                      |
| Tipos de lesão              | 10                                                                                        | TIPOS_LESAO                                        |
| Acervos históricos          | 38 lotes de clubes, atletas por país, seleções, campeões de ligas e copas, recordes reais | src/dados/acervo\*.js, \*Historica.js              |
| Uniformes, escudos, logos   | completos para clubes jogáveis                                                            | uniformes\*.js, arte/                              |

Formato do histórico de um atleta no mundo (historicoTemporadas):
\[temporada, ano, clube, liga, idadeInicial, ovrInicial, ovrFinal,
jogos, gols, assist, nota\]. No universo: \[ano, clube, jogos, gols,
assist, defesas, cleanSheets, titulos, destino, aposentou,
porCompeticao\].

Medidas de referência (Fase 0, carreira de treinador História): save
comprimido de 5,4 MB em 2026 a 16,6 MB em 2029; simulação anual de 5,6 s
a 7,2 s; memória de 49 a 104 MB.

## 9. Sistemas dentro do jogo

- Economia (economia.js): valor de mercado por curva de OVR (OVR 99 ≈ €
  200 mi; 90 ≈ € 55 mi; 80 ≈ € 14 mi; 70 ≈ € 4,5 mi; 60 ≈ € 1,5 mi),
  ajustado por idade, potencial (jovens), liga (Premier 1,0 … Série D
  0,08) e contrato restante. Salário mensal ≈ 1,5% do valor-base, com
  piso por liga.

- Contratos: duração por idade/posição na IA; para o atleta do usuário,
  papel negociado (titular garantido, rotação…), salário, luvas, multa.

- Transferências: central mundial de transferências (todas as
  movimentações), histórico por atleta (até 30 movimentos), empréstimos
  com retorno e opção de compra.

- Lesões: risco da temporada por personalidade, idade, moral e carga; no
  v2, lesões por minuto na partida, classificação por gravidade e
  reabilitação no departamento médico.

- Disciplina: cartões por minuto, suspensões por acúmulo e expulsão,
  saldo entre partidas (v2).

- Moral, torcida e fama (jogador); moral do time, diretoria, torcida e
  convivência individual (treinador).

- Eventos e decisões: janelas de evento por ritmo
  (intenso/normal/expresso), impasses, apostas, vida pessoal.

- Empresário e mercado do jogador: 4 empresários + especialistas por
  liga, afinidade por nacionalidade, sondagens.

- Loja e investimentos: itens de carreira, departamentos e bens com
  efeitos (adaptação, lesão, minutos), com tetos.

- Rivalidade: rival pessoal por faixa de OVR, retrospecto.

- Imprensa e notícias: coletivas (jogador), imprensa local (treinador),
  feed de notícias derivado de fatos reais do save, quebras de recordes.

- Recordes e ídolos: recordes reais e do universo, ídolos por clube,
  rankings.

- Museu, legado e conquistas: galerias agrupadas, vitrines, legado em
  níveis.

- Seleções: convocação por desempenho e concorrência na posição, elencos
  de seleção, títulos separados dos do clube.

## 10. Como jogar

### 10.1 Modo História (jogador)

- Menu → Começar carreira. Escolha nome, país, posição, personalidade,
  origem, pé, número, aparência e ritmo de decisões.

- Escolha o primeiro clube entre as opções da sua origem.

- Pré-temporada: escolha uma carta de treino (pode trocar as opções uma
  vez).

- Temporada: acompanhe o calendário; jogue as rodadas (estratégia) ou
  pule; resolva os momentos (minijogos) quando aparecerem.

- Copas e seleção: escolha estratégia nas fases; aceite convocações.

- Fechamento: veja números, prêmios, Bola de Ouro, evolução de OVR.

- Decisões: eventos, propostas, renovação, empresário, coletiva; escolha
  traços aos 19, 24 e 29.

- A partir dos 33, decida quando se aposentar → legado, museu e, se
  quiser, carreira de treinador.

### 10.2 Modo Treinador História

- Menu → Modo Treinador (ou "Virar treinador" no fim do História).
  Escolha estilo e clube entre os convites.

- Na Central do treinador, use a Central de decisões para o que está
  pendente (pré-temporada, preparação, mercado, partida).

- Antes de cada jogo: plano de preparação, treino, escalação (ou delegar
  ao auxiliar).

- Jogue a partida manualmente (decisões a cada 15 min, trocas, tática)
  ou deixe simular.

- Cuide do elenco: mercado nas janelas, renovações, base, convivência
  (pedidos de minutos), olheiros, departamento médico, imprensa.

- No fim do ano: balanço da diretoria, prêmios, propostas de outros
  clubes e seleções.

### 10.3 Modo Express

Crie o atleta, tome uma decisão por temporada (treino, mercado,
situações), veja o ano resolvido, colecione cartas e entre no Hall da
Fama. Depois, siga como treinador Express.

## 11. Glossário

- OVR: nota geral de 40 a 99.

- Potencial / teto: nível máximo que o atleta pode alcançar.

- CA / PA (FM): Current Ability e Potential Ability do Football Manager
  (1–200). No A JOIA, o OVR faz o papel de CA.

- Universo / arquivo histórico: registro de tudo que já aconteceu no
  save.

- Newgen: jovem gerado pelo jogo (não é atleta real).

- Semente: código que torna o sorteio reproduzível.

- xG: gols esperados de uma finalização.

- Delegar: deixar a comissão decidir algo por você.

# PARTE II — ROTEIRO MESTRE F0.1–F16

## 12. Ponto de partida corrigido

O plano da Fase 0 tratava várias áreas como "inexistentes". O
levantamento deste dossiê mostra que o Treinador História v2 já tem a
primeira versão de quase tudo. Por isso, cada fase abaixo é escrita como
evolução do que existe, reaproveitando os módulos e os formatos de save
atuais.

| **Área FM**     | **O que já existe (arquivo)**                                                                                                                         | **O que falta para o nível FM**                                                                   |
|-----------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| Atributos       | 15 atributos, personalidade oculta (3), potencial em faixas (perfilAtletaHistoria.js)                                                                 | Conjunto completo (36 + goleiro), escala 1–20, ocultos, PPMs, ficha visual                        |
| Desenvolvimento | Evolução anual com minutos, estrutura e treino (desenvolvimentoAtletaHistoria.js)                                                                     | Evolução mensal no seu elenco, por atributo, influência de mentor e personalidade                 |
| Base            | Academias v2 com turmas e potencial por faixas (baseFormacaoV2.js), perfil de formação                                                                | Peneira com data e país, youth rating, diretor da base, instalações                               |
| Partida         | Poisson + finalizações xG + cartões, lesões, trocas, sessão de 15 min (finalizacoesHistoria.js, dinamicaPartidaHistoria.js, sessaoPartidaHistoria.js) | Lances decididos pelos atributos, notas por jogador, semente fixa em todas as partidas            |
| Tática          | 3 formações, 3 estilos, 3 planos com/sem posse, escalação posicional, identidade IA                                                                   | Formações com/sem bola, funções com estrelas, instruções, entrosamento, gritos                    |
| Treino          | 3 planos de carga, fadiga por calendário, departamento médico, delegação                                                                              | Cronograma semanal, sessões, foco individual, ritmo de jogo, propensão a lesão                    |
| Vestiário       | Convivência (titular/rotação/reserva, expectativa de minutos, moral individual, pedidos de saída), imprensa                                           | Promessas com prazo, conversas, preleção, hierarquia, grupos sociais                              |
| Comissão        | 3 cargos fixos + comissão nominal + delegação (treino, escalação, olheiros)                                                                           | Atributos de staff, mercado de staff, conselhos filtrados pelo julgamento                         |
| Observação      | Créditos (12) e limite (40) de observação, faixas por bandas (scoutingHistoria.js)                                                                    | Conhecimento por jogador (%), névoa nos atributos, olheiros por região                            |
| Mercado         | Comprar, vender, emprestar com opção, inscrições, janela intermediária, central, IA por posição e folha                                               | Cláusulas, empresários, prazo final, IA por função/atributos, avaliação de pacote                 |
| Clube           | Metas, pacto com a diretoria, perfil institucional, finanças v2                                                                                       | Visão do clube, confiança por área, escada de segurança, tipos de dono, torcida, instalações 1–10 |
| Interface       | Central com 9 áreas, central de decisões, calendário, ficha FM do jogador                                                                             | Portal com pendências que travam, ritmo de avanço, histórico de navegação, tabelas configuráveis  |

## 12A. Revisão V3 — conferência no código e estado das referências

### 12A.1 O que foi conferido no código (main `aece458` + branch do PR #258)

| **Afirmação do plano** | **O que o código mostra** | **Consequência para o plano** |
|---|---|---|
| Mercado veta saída por mínimo de setor | Confirmado. `mercadoTecnico.js` linhas 282–283 (venda) e 422/506 (`MINIMO_SETOR={GOL:2,DEF:4,MEI:4,ATA:2}`, saída/empréstimo). | F0.1-F troca esses três pontos por alerta. Lista exata de pontos a alterar já é conhecida. |
| Limite universal de 30 atletas | Confirmado em 5 lugares: `mercadoTecnico.js` 189, 215, 251, 444 e no novo `financasOfertasHistoria.js` (`vagas=30-…`). | Criar **uma** constante/função `limiteElenco(clube,competicao)` antes de F8, para não espalhar o 30 de novo. |
| Partida com menos de 7 e W.O. "pendentes" | **Já existe em parte.** `dinamicaPartidaHistoria.js` (linhas 211–217) interrompe a partida quando um lado fica com menos de 7; `regrasPartidaHistoria.js` (`placarAdministrativoHistoria`) aplica placar oficial (perde por pelo menos 3–0; dupla insuficiência = 0–0) e guarda o placar de campo separado. Copas usam isso (`copasEscolha.js` 67) e a sessão manual também. | F0.1-E deixa de ser "criar do zero" e passa a ser **estender**: (a) motor do mundo e `motorPartidaTecnico` ainda não usam a regra; (b) o lado do usuário que **começa** com menos de 7 não é interrompido (condição `inicial>=7`), então falta a checagem **antes** do jogo; (c) regra por competição (hoje é uma política fixa). |
| Trocas: 5 em 3 janelas | Confirmado (`REGRA_TROCAS_HISTORIA`). **E já há +1 troca e +1 janela na prorrogação** (`REGRA_COPA_HISTORIA`). | Acompanha a prática atual das competições (Regra 3). Falta só torná-la configurável por competição em F8/F12. |
| Pênaltis | `penaltisHistoria.js` exige 7 aptos por lado. | Coerente com o mínimo. Testar W.O. durante a disputa de pênaltis em F0.1-G. |
| Teto salarial vs. folha | **Problema novo confirmado:** 82% dos clubes de um mundo novo têm folha acima do teto pela receita; a partir do 1º fechamento de temporada esse teto substitui o de folha × 1,25. | Novo subbloco **F0.1-H**, antes de tudo. |
| PR #258 (finanças) | Aberto, sem merge. `financasOfertasHistoria.js`: orçamento inicial persistido uma vez, reservas pelas ofertas pendentes, retirada de oferta inviável com motivo. CI: 14 verificações verdes e 1 pendente na consulta. | O subbloco A está bem encaminhado. Ver "Aprimoramento V3" de F0.1-A para os 5 ajustes antes do merge. |

### 12A.2 Situação das referências externas

As páginas oficiais do Football Manager, do manual da Sports Interactive e da IFAB **não abrem diretamente a partir do ambiente de trabalho** (bloqueio de rede). Na V3.2 o conteúdo delas foi obtido por busca nas próprias páginas oficiais (ver 12A.4). Por isso, nesta revisão:

- o que o dossiê diz sobre cada referência vem do **seu texto da V2 e do adendo do PR #258**, que resumem essas páginas — não foi reconferido na fonte;
- as regras do futebol (Regra 3) usadas aqui são as conhecidas e estáveis (mínimo de 7, até 5 substituições em 3 oportunidades + intervalo, 1 extra na prorrogação quando a competição adota) e **foram comparadas com o código**;
- todos os números novos (pesos, percentuais, prazos) continuam sendo **hipóteses de design do A JOIA**, marcadas como "a calibrar".

Quando a rede permitir, a seção 32.1 lista o que conferir em cada página.

### 12A.4 O que as referências dizem e o que muda no plano (V3.2)

As páginas não abrem diretamente no ambiente de trabalho, mas o conteúdo delas foi obtido por **busca na própria página oficial** (footballmanager.com, manual da Sports Interactive e theifab.com) em 10/12/2026. São descrições de funcionalidades escritas pelos desenvolvedores, não fórmulas.

| **Ref. / fase** | **O que a fonte diz (resumo)** | **Ajuste no plano do A JOIA** |
|---|---|---|
| IFAB Regra 3 (F0.1-E) | Menos de 7 em campo: a partida não começa nem continua. **Texto 2026/27:** o time responsável por ficar abaixo de 7 perde a partida por W.O., em princípio, conforme o regulamento da competição. Até 5 substituições em 3 oportunidades nas competições de topo; trocas não usadas podem ser usadas na prorrogação; trocas no intervalo da prorrogação e antes dela não contam como oportunidade; substituto adicional na prorrogação só se a competição permitir; competição define de 3 a 15 suplentes. | Confirma E: quem ficou com menos de 7 perde, e o placar oficial vem do regulamento. Adicionar ao regulamento de cada competição: `suplentes` (3–15) e `trocaAdicionalProrrogacao` (sim/não); hoje é fixo em +1. Conferir que trocas não usadas passam para a prorrogação. |
| [1] FM24 Finanças e transferências (F0.1-H, F8, F9) | Orçamento de transferências **pode ficar negativo**: a caixa de entrada avisa quanto falta recuperar e sugere vender; se não recuperar no prazo, **a diretoria assume o orçamento e vende atletas** até cobrir ou a janela fechar. Relatórios separam empréstimos de compras definitivas e calculam melhor os compromissos futuros. A IA compra pesando forma e reputação, e para reserva/rodízio dá mais peso ao potencial. Planejador de elenco mostra profundidade por posição, jovens e alvos. | H e F9: em vez de travar, o clube acima do limite recebe **prazo para se ajustar**; vencido o prazo, a diretoria vende por regra explícita e avisada. A regra da IA de F8 ganha o critério "reserva → potencial". |
| Manual SI — Finanças (F0.1-H, F9) | Tela de finanças mostra orçamento de transferências e de salários, e o **salário máximo** permitido por atleta. "Ajustar orçamentos" passa verba entre transferências e salários; **se o clube já está acima do orçamento, esse remanejamento fica restrito**. É possível pedir aumento à diretoria. | H-4 (remanejar verba) só vale para clube **dentro** do teto; clube acima usa o prazo de ajuste. Adicionar **salário máximo por atleta** (hoje só existe teto total) e pedido de aumento à diretoria (F9). |
| [2] FM26 TransferRoom (F8) | **Necessidades:** o clube publica posição, funções com e sem bola, tempo de jogo esperado, tipo de negócio e perfil de idade; o anúncio vai para todos os clubes, que respondem em poucos dias; o diretor esportivo recomenda. **Oportunidades:** lista do que outros clubes procuram, com filtro compra/empréstimo; dá para oferecer um atleta direto e acompanhar propostas. | F8 já previa isso; acrescentar **tempo de jogo esperado** na necessidade e uma aba "minhas ofertas enviadas". Resposta da IA em 1–3 dias de jogo. |
| [12] FM24 Intermediários (F8) | Intermediário é contratado pelo diretor esportivo, ganha parte da taxa (**máximo 10%**); alcance geográfico e qualidade mudam a procura; os melhores são mais rápidos e mais caros. **Ultimato:** sem ofertas, vale a primeira proposta que aparecer, com prazo de 1 mês. Usar intermediário passando por cima do empresário **pode irritar o atleta e o vestiário**. Antes, dá para perguntar ao empresário o interesse do mercado. | F8: comissão 0–10%; ultimato de 30 dias; efeito de moral (F6) se o atleta não quer sair; consulta prévia "como está o mercado para ele?" usando só clubes com lastro. |
| [3] Recruitment Revamp (F7) | Foco de recrutamento substitui as missões antigas: **prioridade máxima usa 3 olheiros, padrão usa 1**. Conhecimento em 4 níveis: nenhum, mínimo, razoável, extenso. Reuniões só quando há algo novo (alvo encontrado, recomendação forte, relatório pronto). Reunião de recrutamento cerca de **1 mês antes de cada janela**. | F7: missão com prioridade (3 ou 1 olheiro dos créditos atuais); conhecimento em 4 faixas em vez de 0–100 na tela; reunião automática 30 dias antes da janela, que alimenta a caixa de entrada (F10). |
| [4] Metas individuais (F2, F6) | Metas de treino (posição nova, função, característica, nota média), gols, assistências, jogos sem sofrer gol e atuações. Criadas ao elogiar/criticar, ao emprestar, no contrato ou ao resolver insatisfação; o atleta e o empresário podem negociar. Cumprida → elogio e eventual promessa (ex.: contrato); não cumprida → o responsável pelo vestiário explica a reação e a quem o atleta culpa; **falha por lesão é aceita**. Reações em 3 níveis de intensidade, para evitar exageros. | F6 já tinha a promessa verificável; acrescentar **metas de treino** e **3 níveis de reação** (leve, moderada, forte) em vez de efeito único na moral. |
| Manual SI — Elenco e dinâmica (F6) | Hierarquia em pirâmide: líderes, muito influentes, influentes; grupos sociais com painel de harmonia ou facções; conferir **antes de transferências**. | F6: mostrar ao vender um atleta influente o impacto previsto no grupo dele. Hierarquia em 3 níveis. |
| [5] FM26 Com e sem posse (F4) | Formação com bola e formação sem bola separadas; o jogo sugere a sem bola a partir da com bola; funções revisadas e novas funções sem bola; **as "tarefas" (ataque/apoio/defesa) foram removidas**; adequação depende de familiaridade e atributos-chave. | F4 já previa as duas formações; usar **função sem bola no lugar de tarefa** e sugerir a formação sem bola automaticamente. |
| [6] FM27 Treino e eficácia tática (F4, F5) | Eficácia tática em **4 áreas: entendimento tático, capacidade dos atletas, adesão dos atletas e informação do próximo adversário**. Complexidade: plano simples funciona logo mas tem teto baixo; plano complexo demora mas vai mais longe. Preparação de jogo com **até 3 sessões** (com bola, sem bola, bola parada). Equipe principal foca coesão e entendimento. | F4: eficácia passa de 3 para **4 fatores** (inclui informação do adversário, ligada ao analista de F7) e ganha a curva simples × complexo. F5: preparação com até 3 sessões. |
| Manual SI — Treino (F5) | Cronograma semanal com **3 sessões por dia**; prévia do jogo antes de cada partida e recuperação no dia seguinte; treino individual de posição, função e ponto fraco; intensidade normal, metade ou dobro; atenção à carga para evitar lesão. A preparação vale para o próximo jogo, não para a evolução longa. | Confirma F5. Acrescentar intensidade individual (½, 1, 2) e regra: preparação dá efeito só no próximo jogo; treino semanal dá evolução. |
| [7] FM27 Ajustes táticos e motor (F3, F4) | **Ajustes durante o jogo** sem abrir a tela tática, por equipe e por atleta (ex.: pontas trocam de lado, goleiro sobe no fim), sem limite de quantidade; a comissão sugere quando usar e quando parar. Fôlego pesa mais em arrancadas repetidas; marcação e antecipação pesam mais; gritos mexem no estado mental, não em atributos. | F3/F4: catálogo de ajustes rápidos na sessão de 15 min já existente; sugestão do auxiliar com motivo. Gritos → moral/concentração do lance (F6). |
| [8] Bola parada e treinadores (F4, F7) | Todo treinador tem atributo de **bola parada**; o especialista monta as jogadas a partir de 6 perguntas: marcação (zona, mista, individual), contra-ataque, zonas-alvo, tipo de cobrança. Papéis (ex.: ameaça aérea, ameaça na área) escolhidos **pelos atributos, não pela posição**, atualizados sozinhos. Laterais por terço do campo; pênaltis em aba própria. | F4: bola parada criada por 6 perguntas (ver 12A.5) e papéis automáticos por atributo, com lista de prioridade. F7: atributo "bola parada" em todo membro da comissão. |
| Manual SI — Staff (F7) | Tela de responsabilidades: quem cuida de cada tarefa; algumas só por pessoal qualificado; observação pode ser delegada. | Confirma a delegação existente; acrescentar a exigência de qualificação por tarefa. |
| [13] FM27 Mundo mais imersivo (F13) | Sorteio de copa e **último dia da janela** como eventos; notícias redesenhadas e central de competições; **ofertas de empresários ativas durante toda a janela**; **jovens pesam mais o tempo de jogo** ao escolher clube; percentual de revenda nos relatórios. | F13: sorteios e último dia da janela como eventos da caixa de entrada; F8: jovem decide pelo tempo de jogo prometido; percentual de revenda visível. |
| [15] FM27 Interface (F10) | Menu fixo: Portal, Elenco, Tática, Recrutamento, Treino, Clube; menos janelas sobrepostas; mensagens com cor por assunto; **várias ofertas pelo mesmo atleta numa só mensagem**; relatório do olheiro dentro da mensagem; atalhos e blocos do portal personalizáveis. Ritmo de avanço **Enxuto, Equilibrado, Completo e Personalizado**. | F10 já previa; fixar os 6 menus como estrutura da central e os 4 ritmos de avanço. |
| [16] FM26 Seleções (F12) | **Lista provisória de até 55 → lista final de 26**; planejador dentro da convocação; lista de observação nacional; avisar o atleta se tende a ser chamado; foco para **dupla nacionalidade** e jogadores ainda não definidos; perguntas da imprensa sobre convocações. | F12: números do regulamento de cada torneio (55/26 para a Copa); convite a atleta elegível por dupla nacionalidade; perguntas da imprensa já existente. |

**Correção importante para H.** Na V3.1 o remanejamento de verba aparecia como saída para quem está acima do teto. Pela fonte oficial, **no FM quem já está acima do orçamento fica restrito para remanejar**; a saída é vender dentro de um prazo, e a diretoria vende se o prazo vencer. O A JOIA segue isso: regra de transição (H-1) para o teto calibrado, prazo de ajuste para quem estoura depois, e remanejamento só dentro do teto.

### 12A.5 Leitura direta das páginas — detalhes novos (V3.3)

Com o acesso liberado, as 12 páginas do footballmanager.com e a Regra 3 da IFAB foram baixadas e lidas. O manual da Sports Interactive continua recusando acesso automático (o próprio site responde "proibido"); para ele vale o resumo por busca da 12A.4. Abaixo, só o que a leitura completa acrescentou.

**Mercado e venda de atletas (F0.1-I, F8)** — [1], [12], [2]
- **Explicar em vez de bloquear:** quando um atleta à venda não tem compradores, "o empresário explica por quê". A venda não é garantida, mas o motivo sempre aparece. Regra para o A JOIA: toda venda que não acontece mostra o motivo (preço acima do mercado, ninguém com verba, atleta não quer sair), nunca um erro seco.
- **Consultar o interesse do mercado** antes de vender, com 3 tons: urgente, interessado, curioso. O empresário devolve o valor atual e os clubes mais interessados. Se o atleta não quer sair, o empresário se recusa a ajudar; o técnico pode passar por cima (intermediário), com risco de moral e vestiário.
- **Valor consultado expira:** o preço combinado fica marcado no perfil por um prazo que depende do momento (janela aberta, último dia etc.).
- **Interesse "ativo" ou "rumor"**, com o motivo (ex.: o atleta não é o 1º alvo daquele clube na posição).
- **Listas do diretor esportivo:** "dispensáveis" (vender) e "desenvolvimento" (emprestar).
- **Intermediário:** ele apresenta uma prévia do que acha que consegue e por quanto. Se você recusar o negócio que ele trouxe, **ele e o clube comprador não voltam a oferecer por um tempo**. No último dia da janela, os prazos encurtam e intermediários fracos podem não conseguir nada.
- **A IA compra para fechar lacunas de atributos do próprio estilo** (ex.: time de pressão alta busca meio-campistas com fôlego e entrega). Para reserva de um titular firme, pesa mais o potencial.
- **Empréstimo de jovem com propósito:** a IA escolhe o destino que desenvolve o ponto fraco do atleta (ex.: falta físico → time mais físico).
- **Central de recrutamento:** objetivos de mercado da diretoria e da torcida; quadro de contratos com destaque para quem tem menos de 12 meses; ofertas também chegam fora dos anúncios.

**Planejamento de elenco (F8, F7)** — [3]
- Planejador com até **3 atletas por função**, ordenados pelo auxiliar, para a temporada atual e as **duas seguintes**; pode tirar quem será vendido e incluir alvos e jovens. É um "espaço seguro": nada ali afeta a moral.
- **Matriz de experiência:** cada atleta numa fase da carreira × importância (importante, elenco, jovem), para ver, por exemplo, uma lateral sem jovem e com veteranos demais.
- **Foco de recrutamento:** posição e função, tipo (compra, empréstimo ou ambos), domínio da função, idade, altura, potencial, chance de visto de trabalho, ou acompanhar países e ligas.

**Finanças (F0.1-H, F9)** — [1]
- Assumir um clube que já está no vermelho é um **começo mais difícil**, não uma trava: o técnico recebe a lista de quem pode vender e quanto falta. No A JOIA, como 82% dos clubes estão acima do teto por erro de cálculo, a regra de transição de H continua necessária; o prazo de ajuste vale para quem estourar depois.
- Regras do tipo fair play financeiro: perto de violar, o **orçamento de salários fica travado**; violando, sanções como limite de elenco e de gastos. Clube em recuperação judicial perde a verba e aceita propostas razoáveis; **salários atrasados = proibição de contratar** até pagar. No A JOIA, só entram se a competição tiver essa regra (F9).
- Contratos de TV com duração fixa; bilheteria e patrocínio mudam com acesso e rebaixamento.

**Desenvolvimento e metas (F2, F6)** — [1], [4]
- A IA põe jovens no banco e dá minutos **quando está vencendo ou controlando o fim do jogo**, e faz rodízio pela importância da partida.
- Evolução precoce (cresce rápido na adolescência e chega cedo ao teto) e **"desenvolvimento tardio"** como perfis distintos — confirma o perfil de maturação proposto.
- Meta pode estar **ligada a tempo de jogo**: ex.: atingir X gols nesta temporada → titular na próxima; cumprida, o clube tem que honrar.
- Emprestados chegam com metas do clube dono; respeitar as condições do empréstimo ajuda o atleta.
- Ao falhar, o atleta pode citar outros números a favor (ex.: assistências). Várias falhas ao mesmo tempo → conversa em grupo.

**Treino e tática (F4, F5)** — [6]
- Cada equipe (principal, sub-23, base) tem **um propósito**; a principal foca preparação, coesão e entendimento tático, sem abandonar o treino individual.
- Cronogramas podem ser copiados; a tela mostra a **carga das próximas semanas**, não só do próximo jogo.
- Complexidade tática = **quantidade de instruções** (de equipe, individuais e sobre o adversário). Estilos sofisticados podem ser complicados demais para divisões baixas.
- Eficácia tática aparece também nos **relatórios de observação**: se o reforço se encaixa no seu sistema agora ou vai precisar de tempo.

**Tática, motor e bola parada (F3, F4, F7)** — [5], [7], [8]
- Ao montar o plano, o jogo **sugere 3 formações sem bola** que combinam com a formação com bola; a comissão avisa quando a ideia é arriscada. Visões "com bola", "sem bola", "lado a lado" e "combinada"; visualizador em 9 zonas do campo.
- Dribles especiais dependem de **talento e drible**; o fôlego pesa nas arrancadas repetidas e na queda de condição ao longo dos 90 min; atletas mais inteligentes se posicionam melhor.
- Bola parada: o especialista faz **6 perguntas** (não 4, como dizia a 12A.4): marcação (zona, mista, individual), quanto contra-atacar, onde mirar (1º pau, 2º pau, centro) e tipo de cobrança (fechada ou aberta). Papéis escolhidos pelos atributos, com **lista de prioridade**: se um atleta é o melhor em dois papéis, fica no mais prioritário. **Familiaridade com as jogadas** cresce com o treino.

**Mundo, interface e seleções (F10, F12, F13)** — [13], [15], [16]
- Notícias por fase da temporada (prévias, meio de temporada, especulação de técnicos, reta final). Tela do clube com identidade, história, técnico, artilheiros e últimas contratações; tela da competição com campeão atual, líderes de estatística e seleção da rodada.
- Cada área do menu tem um **painel de ações principais** no topo (ex.: elenco → reunião, delegar; recrutamento → ajustar verba, ver conselhos).
- **No FM26 é possível treinar clube e seleção ao mesmo tempo.** Isso afeta a decisão da V2 "vínculo exclusivo por padrão": o FM permite acumular. A decisão continua sendo sua; a recomendação passa a ser **permitir como opção**, desligada por padrão.

**Regra 3 da IFAB, texto integral (F0.1-E)** — [IFAB]
- Menos de 7 jogadores: a partida não começa nem continua. **O time responsável por isso perde por W.O., conforme o regulamento da competição.** O A JOIA já faz isso dentro da partida.
- Se o time fica com menos de 7 porque jogadores **saíram de propósito**, o jogo não recomeça depois que a bola sair.
- Um titular que se machuca **antes do início** pode ser trocado por um reserva relacionado **sem gastar substituição**; reserva expulso antes do jogo não pode ser reposto.
- Até 5 substituições em 3 oportunidades (mais o intervalo); as não usadas valem na prorrogação; trocas no intervalo da prorrogação e antes dela não contam como oportunidade. Substituto adicional na prorrogação depende da competição. A competição define de 3 a 15 suplentes; amistosos de seleção principal podem relacionar até 15.

**Mudanças no plano a partir desta leitura**
1. **F0.1-I:** toda negociação que não fecha mostra o **motivo**, inclusive "nenhum clube com verba se interessou".
2. **F0.1-E:** troca de titular machucado antes do jogo sem gastar substituição; o W.O. vale para o lado responsável.
3. **F8:** consulta de interesse do mercado com 3 tons, valor com prazo de validade, interesse ativo/rumor com motivo, listas "dispensáveis" e "desenvolvimento", carência do intermediário e do clube após uma recusa, IA compra para cobrir lacunas do estilo.
4. **F2:** empréstimo com destino escolhido pelo ponto fraco; meta ligada a tempo de jogo na temporada seguinte.
5. **F5/F4:** carga projetada por semanas; complexidade pela quantidade de instruções; eficácia nos relatórios de observação.
6. **F9:** trava de salários e proibição de contratar por salário atrasado, só onde a competição tiver regra.
7. **F4/F7:** sugestão automática de 3 formações sem bola, bola parada com 6 perguntas, lista de prioridade e familiaridade com as jogadas.
8. **F12 (decisão sua):** permitir clube + seleção ao mesmo tempo, como opção.

### 12A.3 Como ler os blocos "Aprimoramento V3"

Cada bloco responde a cinco perguntas, sempre no mesmo formato: **o que a referência inspira**, **como vira regra no A JOIA**, **dados que entram no save**, **testes obrigatórios**, **o que não fazer**.

## 13. Regras que valem para todas as fases

- Escopo: só o Treinador História v2 (modalidade:'historia' e
  motorTecnicoVersao:2). Express (jogador e técnico), Modo História do
  jogador e Modo Carreira completo não mudam de comportamento.

- Chave de ativação FM: c.tecnico.fm = {versao: N, desde: ano}; fases de
  expansão F1–F16 ativadas por versão/flags. F0.1 e F0.2 são manutenção
  do História v2, independentes da flag FM. Sem essa chave, demais
  funcionalidades novas não se ativam.

- Carreiras em andamento: recomendar ativação padrão em carreiras novas
  somente após homologação; migração opcional para v2 existentes com
  backup e restauração verificáveis; antigas intactas. F0.1 é correção
  de manutenção do História v2, não depende da ativação das futuras
  fases FM.

- Saves: toda mudança de formato ganha versão e passa por migrarFM(c) em
  src/treinador/fm/migracoes.js, com teste que carrega saves reais de
  cada versão anterior. Campos novos são opcionais na leitura.

- Semente: todo sorteio novo usa semente composta
  codigo\|ano\|data\|contexto. Nenhum Math.random novo.

- Não inventar história: nada de títulos, placares, anos ou estatísticas
  que não foram simulados. Dado ausente aparece como "—".

- Desempenho: medir antes e depois com node --expose-gc
  scripts/medir-treinador-historia.mjs. Limites: save +5% por fase e
  +20% no total; tempo de temporada +10% por fase; partida do usuário ≤
  30 ms no computador.

- Testes: npm run test:rapido, npm test e as specs Playwright em 390 px
  e 1366 px. Cada fase acrescenta testes de lógica e de navegador.

- Uma branch e um PR por fase. Merge só com CI verde. Atualizar
  CHANGELOG.md, docs/MODO_TREINADOR_2_0.md,
  docs/RESUMO_PARA_CONTINUAR.md e este dossiê (seção da fase: "estado").

- Relato honesto: separar "implementado", "testado localmente", "CI
  verde" e "publicado e conferido".

- Mudanças cirúrgicas: reaproveitar módulos existentes; uma fase não
  reescreve o que a anterior entregou.

- Valores de design: números do FM servem de referência; todos os
  coeficientes ficam em tabelas versionadas e marcados como "a
  calibrar".

Formato das fases: objetivo, justificativa, módulos, sequência de
execução, comportamento, save/migração, interface, IA, testes, medição,
critérios de pronto, riscos e estado. Os complementos da versão 2
prevalecem sobre premissas anteriores em caso de conflito.

## 13A. F0.1 — Liberdade de mercado, reposição e integridade financeira

PRIORIDADE CRÍTICA • manutenção antes de F1–F10

**Objetivo.** Eliminar os bloqueios artificiais de saída e as ofertas
financeiramente inviáveis sem comprometer a simulação. O problema é do
clube que vende; o treinador deve poder aceitar uma oferta válida pelo
último atleta de uma posição. A IA planeja e pode recusar por mérito,
não por veto universal.

**Diagnóstico confirmado no código.** mercadoTecnico.js veta saída por
mínimos de setor e posição, consultando cobertura de origem em compras e
vendas intermediárias. gerarOfertasTecnico usa caixa ou estimativa;
contraproposta pode aumentar valor sem checar saldo;
aplicarNegociacaoMundo valida caixa real. destinoDaVenda pode liberar
terceiros para abrir espaço; escalacaoPosicionalTecnico.js não improvisa
sem aptidão. forcaEquipe.js preenche vagas sem dados com referência
artificial, inadequada quando elenco completo conhecido.

| **Subbloco**      | **Entrega e dependência**                                                                                              | **Estado de referência**           |
|-------------------|------------------------------------------------------------------------------------------------------------------------|------------------------------------|
| A • Finanças      | Regra única, caixa, folha, reservas de ofertas, venda direta/intermediária, contraproposta, sem dispensas artificiais. | Branch PR \#258; CI parcial verde. |
| B • Escalação     | Elegibilidade, posições, OVR efetivo, elenco reduzido.                                                                 | Pendente                           |
| C • Base          | Convocação temporária por ID, retorno e estatísticas.                                                                  | Pendente                           |
| D • IA            | Reposição e carência como risco, não veto.                                                                             | Pendente                           |
| E • W.O.          | Regulamento, liga/copa, classificação e histórico.                                                                     | Pendente                           |
| F • Mercado livre | Remover guardas após B–E, conciliar memória e regras.                                                                  | Pendente                           |
| G • Homologação   | Integração, migração, testes, publicação.                                                                              | Pendente                           |

### A. Orçamento e ofertas — sequência de implementação

- Inventariar todos os fluxos: compra, venda direta, aceite, recusa,
  contraproposta, empréstimo, rescisão, venda intermediária, IA↔IA.
  Criar uma função de viabilidade reutilizável
  (financasOfertasHistoria.js na branch), sem mutar o save em consultas.

- Materializar orçamento inicial do universo uma única vez pela régua
  econômica existente e persistir caixa/teto; zero conhecido nunca é
  substituído por estimativa. Dados financeiros desconhecidos de
  carreira antiga exigem conciliação, não oferta. Reconciliar fontes
  divergentes com precedência documentada; caixa, orçamento de
  transferência e folha são conceitos distintos.

- Calcular disponível = verba autorizada e caixa aplicáveis − reservas e
  compromissos; margem salarial = teto − folha contratual − comissão −
  reservas. Considerar taxa, luvas, comissão, parcelas, empréstimo e
  capacidade de inscrição. A primeira implementação usa caixa/teto e
  vagas; orçamento separado e parcelas globais são extensão F8/F9.

- Gerar somente ofertas compatíveis com capacidade real; reservas por
  negócio e clube, contabilizadas uma vez, considerando todas as
  propostas em aberto. Uma sondagem sem recursos pode existir, mas não é
  oferta formal. Propostas simultâneas não disputam o mesmo dinheiro.
  Contraproposta substitui a reserva original e revalida; se inviável,
  recusar ou propor valor compatível.

- Aceite revalida o estado imediatamente antes do fechamento; falha não
  altera atleta, dinheiro, histórico ou estatística. Oferta
  desatualizada deve ser retirada de forma persistente e explicada, não
  permanecer como opção quebrada. Recusa, expiração e fechamento liberam
  reserva; aceitar um negócio encerra outros do mesmo atleta.

- Remover dispensa gratuita de terceiros no fluxo História. Comprador
  lotado precisa abrir vaga legitimamente; ao separar cadastro e
  inscritos em F8, clube pode ter atleta contratado fora da lista, de
  acordo com regulamento. Manter contrato e indenização em rescisão.

- Estender reserva a todos os negócios IA/múltiplas janelas; expiração
  explícita e compromissos de parcela serão validados com F8/F9.
  Verificar consistência após troca de clube e recarga.

| **Exemplo**                    | **Resultado esperado**                                      |
|--------------------------------|-------------------------------------------------------------|
| Caixa 20 mi; proposta de 15 mi | Reserva 15 mi; sobra 5 mi para nova oferta.                 |
| Outra proposta de 8 mi         | Não enviada; pode sondar ou oferecer até o limite viável.   |
| Contraproposta de 22 mi        | Recusa ou novo valor viável; sem aceite artificial.         |
| Empréstimo 50% do salário      | Consome a margem mensal correspondente e respeita contrato. |
| Oferta antiga sem caixa real   | Retirada; sem movimentação de atleta ou dinheiro.           |

**Aprimoramento V3 — subbloco A (ajustes no PR #258 antes do merge)**

1. **Teto de vagas:** trocar o `30` fixo em `disponivel()` por `limiteElenco()` (12A.1), para não duplicar a regra.
2. **Ordem de conciliação:** `conciliarOfertasFinanceirasHistoria` mantém as primeiras ofertas da lista e retira as seguintes. Definir e testar a prioridade explícita (mais antiga primeiro, ou maior valor primeiro) e registrar a escolha.
3. **Livro-caixa (ledger) mínimo:** cada reserva vira um item `{id, clube, tipo:'reserva', valor, folhaMensal, origem:ofertaId, criadaEm, liberadaEm, motivo}`. Hoje a reserva é recalculada a partir das ofertas; o ledger é o que F8/F9 vão precisar para parcelas e auditoria. Pode entrar já, como campo opcional e versionado.
4. **Carreira antiga sem caixa conhecido:** hoje fica `null` e nenhuma oferta formal é gerada. Mostrar isso na interface ("clube sem dados financeiros conciliados") para não parecer bug de mercado parado.
5. **Teste extra:** empréstimo com 50% do salário + compra no mesmo clube, na mesma janela, somando dentro do teto de folha.

### B. Escalação de emergência e OVR efetivo

Criar função canônica de resolução de escalação, usada antes de liberar
vetos. Entradas: elenco, academia, posição/ formação, elegibilidade,
condição, disciplina e competição. Saídas: titulares por ID, banco,
vagas vazias, OVR efetivo, motivo e status de legalidade. A mesma regra
vale para usuário e IA.

- Filtrar aposentados, suspensos, lesionados indisponíveis e não
  inscritos conforme regulamento. Um ID só ocupa uma vaga. Tentar
  posições naturais e secundárias; comparar formações válidas; usar
  jovens elegíveis e improvisar quando necessário.
  Contratação/empréstimo de reposição só se permitido e financeiramente
  viável.

- OVR natural permanece no cadastro; OVR efetivo = arredondar(OVR
  natural × (1 − penalidade posicional)) antes dos demais efeitos de
  condição, moral e tática, com limites e calibração. Não alterar
  permanentemente o OVR só por jogar fora da posição. Aprendizado reduz
  penalidade com treino e minutos; especialização segue F1/F2.

- Não preencher vaga conhecida com força de atleta inexistente. Força de
  equipe, posse, transições, defesa e ataque devem usar os atletas
  escalados e número real em campo. Goleiro improvisado possível quando
  elegível, com penalidade maior. Mostrar o OVR efetivo e a razão na
  escalação, ficha de partida e relatório do auxiliar.

| **Familiaridade (hipótese de design)** | **Penalidade inicial** |
|----------------------------------------|------------------------|
| Natural / muito familiar               | 0% / 2%                |
| Competente / adaptável                 | 5% / 10%               |
| Improvisado / desconhecida             | 18% / 30%              |
| Jogador de linha no gol                | 45–65%                 |

Exemplo: LD de OVR 82 improvisado na LE com 10% de redução joga com OVR
efetivo 74. Os percentuais não são valores oficiais do FM; calibrar
empiricamente.

### C. Convocação temporária da academia

- Manter o vínculo do atleta com a academia e identidade original. Criar
  estado de convocação temporária por clube/competição/data, distinto de
  promoção permanente. Permitir escolha do treinador e sugestão da
  comissão; IA considera qualidade e risco de desenvolvimento.

- Atleta elegível entra em lista de jogo, ocupa uma vaga real e ganha
  minutos, gols, assistências, defesas e conquistas comprovadas. Evitar
  dupla escalação simultânea na base e profissional, remuneração ou
  identidade duplicada. Retorno manual ou no fim do período; promoção
  definitiva é operação independente.

- Persistir vínculo e histórico por ID; se atleta ainda não integra
  cadastro mundial, resolver referência da academia sem cloná-lo.
  Validar inscrições, idade e elegibilidade. Caso não exista jovem apto,
  seguir contingência sem gerar jogador artificial.

### D. IA de reposição e liberdade de saída

Transformar podeLiberarPosicaoIA e diagnósticos de mínimos em sinal de
prioridade/risco. A decisão esportiva do vendedor pode ser recusar por
importância, preço, projeto ou interesse do atleta; não veto universal.
Usuário recebe aviso explícito e pode confirmar. Não impedir dispensa
legítima por posição; respeitar custo e vínculo.

| **Ordem de contingência (flexível)** | **Ação**                                                                    |
|--------------------------------------|-----------------------------------------------------------------------------|
| 1 • Elenco                           | Titular/reserva apto; revisar esquema.                                      |
| 2 • Academia                         | Convocar temporariamente ou promover mediante decisão.                      |
| 3 • Mercado                          | Contratação, empréstimo ou agente livre, com janela, inscrição e orçamento. |
| 4 • Improvisação                     | Usar atleta elegível em posição diversa e aplicar OVR efetivo.              |
| 5 • Elenco reduzido                  | Escalar número legal de atletas; desempenho menor.                          |
| 6 • W.O.                             | Somente se não puder iniciar/continuar legalmente.                          |

A urgência e o perfil institucional podem mudar a ordem: clube formador
prioriza base, clube rico busca reposição e clube endividado pode
improvisar. Carência não garante compra nem jovem novo.

### E. Partida incompleta e resultado administrativo

Regra 3 da IFAB: menos de sete atletas impede iniciar ou continuar a
partida, observadas as situações temporárias previstas. Regulamento da
competição define resultado e sanção; 0–3 é exemplo, não regra
universal. Entre sete e dez elegíveis, jogar reduzido quando o
regulamento permitir; registrar ausências e efeito real no motor.

| **Elegíveis**          | **Regra de simulação**                                                      |
|------------------------|-----------------------------------------------------------------------------|
| 11+                    | Onze titulares; banco conforme competição.                                  |
| 7–10                   | Partida reduzida se permitida; penalidade proporcional ao número e setores. |
| 0–6                    | Não iniciar/continuar; aplicar resultado administrativo da competição.      |
| Ambos abaixo do mínimo | Aplicar regra própria; sem inventar vitória ou artilharia.                  |

Resultado administrativo: marcador de W.O., placar oficial quando
previsto, classificação, avanço/eliminação, pontos da partida, eventual
dedução adicional prevista, multa e efeitos na diretoria/torcida. Sem
autor de gol ou minutos/xG fictícios. Testar liga, grupo, mata-mata
ida/volta, prorrogação, final e cenário em jogo após expulsões/lesões.

**Aprimoramento V3 — subbloco E (partir do que já existe)**

- **Reaproveitar** `encerramento` e `placarAdministrativoHistoria`; não criar segundo sistema de W.O.
- **Antes do jogo:** nova função `verificarMinimoAntesDoJogo(escalacao, regra)` — com menos de 7 aptos, a partida nem começa e vai direto ao resultado administrativo. Corrige o caso `inicial<7` hoje não tratado.
- **Regra por competição:** `regraAdministrativa = {placarMinimo:{pro:3,contra:0}, duplaInsuficiencia:'0-0'|'derrota-dupla', deducaoPontos:0, multa:0}` guardada no regulamento da competição; o padrão atual vira o valor inicial, sem mudar resultados antigos.
- **Mundo e motor técnico:** `motorPartidaTecnico` e o Poisson do mundo passam a consultar o número real de aptos do clube; sem aptos suficientes, mesmo resultado administrativo. Sem isso, IA e usuário teriam regras diferentes (viola a regra de igualdade).
- **Estatística:** gols do placar oficial **não** contam para artilharia, xG nem minutos; só o placar de campo conta (já é assim na dinâmica — testar no histórico e na ficha FM).
- **Testes novos:** começar com 6; ficar com 6 aos 70'; ambos com 6; W.O. no jogo de volta (agregado); W.O. durante pênaltis; recarregar o save no meio.

### F. Remoção dos vetos e preservação de memória

Só depois de B–E homologados, remover mínimos como veto na venda direta,
aceite, janela intermediária, empréstimo, dispensa e planejamento IA.
Compra de titular essencial passa por negociação legítima. Manter
validações de contrato, janela, inscrição e atleta; aviso de risco com
confirmação. Tratar lesão, recuperação, fadiga e disciplina entre
calendários por ID e data, sem apagar cartões nem exigir artificialmente
que jogador esteja descansado para ser transferido. A restrição
temporária por memória só sai quando houver conversão testada; suspensão
segue regras da competição. Limite de 30 permanece provisório até regras
de inscrição em F8.

**Arquivos principais.** src/treinador/mercadoTecnico.js;
src/simulacao/elencoUnificado.js; financasOfertasHistoria.js;
financasClubesV2.js; planejamentoElencosIA.js;
escalacaoPosicionalTecnico.js; src/simulacao/escalacaoApta.js;
forcaEquipe.js; baseFormacaoV2.js; inscricoesMercadoHistoria.js;
sincronizarMercadoHistoria.js; src/comum/lib.js; motores, calendário e
histórico. Novos módulos devem ser versionados e isolados do Express.

### G. Testes, medição e definição de pronto

| **Caso obrigatório**               | **Critério verificável**                                                                |
|------------------------------------|-----------------------------------------------------------------------------------------|
| Vender último LE/ATA/GOL           | Oferta válida concluída; alerta não impede; ID e taxa registrados.                      |
| Comprar de clube com carência      | IA pode negociar por mérito; não veto fixo.                                             |
| Zero de caixa / folha              | Nenhuma proposta formal incompatível.                                                   |
| Duas ofertas / contraproposta      | Soma de reservas dentro de capacidade; recusa libera.                                   |
| Comprador lotado                   | Nenhuma dispensa artificial; sem transferência inconsistente.                           |
| Improvisação / base                | OVR efetivo menor; natural intacto; ID único; retorno à base.                           |
| 7/6 elegíveis, dupla insuficiência | Motor e resultado conforme regulamento; sem estatística fantasma.                       |
| Lesão, cartões, troca de liga      | Memória preservada; bloqueios só por elegibilidade real ou limitação ainda documentada. |
| Recarregar e 30/45 temporadas      | Sem saldo/IDs duplicados, liga e copa estáveis, saves recuperáveis.                     |

Portão: passar unitários, integração, navegador e CI; validar
manualmente carreira antiga e nova nas duas janelas; publicar somente
após revisão de diff e verificação no jogo. A etapa financeira já tem
testes adicionados; não declarar F0.1 concluída enquanto os demais
subblocos não forem entregues.

**Aprimoramento V3 — subblocos B, C e D**

- **Função única** `resolverEscalacao({elenco, academia, regra, formacao, data})` devolve `{titulares, banco, vagasVazias, ovrEfetivo:{id:valor}, motivos:{id:texto}, legal:true|false}` e é usada por usuário, auxiliar e IA. Arquivos que hoje escolhem titulares por conta própria (`escalacaoPosicionalTecnico.js`, `escalacaoApta.js`, `forcaEquipe.js`) passam a chamá-la.
- **Familiaridade** guardada por atleta e posição em 0–20 (casa com a escala de F1): 20 natural, 15–19 muito familiar, 10–14 competente, 5–9 improvisado, 0–4 desconhecida. A tabela de penalidades da V2 passa a ser lida a partir desse número. Aprendizado: +1 a cada ~6 jogos completos na posição ou treino de posição (F5), até o limite do perfil — hipótese a calibrar.
- **Convocação temporária (C):** registro `{atletaId, origem:'academia', clube, desde, ate, competicoes:[…]}` em `c.tecnico.convocacoesBase`; o atleta continua com o mesmo ID e volta sozinho quando `ate` passa. Estatísticas ficam na ficha FM com a marca "pela equipe principal".
- **IA de reposição (D):** a carência vira número `riscoPosicao(clube, setor)` 0–100 usado para ordenar prioridades de compra/empréstimo e para pedir preço maior na venda — nunca para recusar automaticamente.

### H. Teto salarial coerente com a folha (V3.1 — prioridade máxima)

**Problema relatado.** Ao abrir uma carreira e passar por 10 clubes, em todos a folha atual estava acima do teto salarial, o que trava compras, renovações, empréstimos e comissão.

**Medição no código (mundo gerado pelo próprio jogo, seed fixa; reproduzir com `node scripts/medir-folha-teto.mjs`).** Usando `prepararFinancasClubesV2` sobre um mundo novo: **334 de 407 clubes (82%) já começam com folha maior que o teto**; razão folha/teto mediana **1,29** (10% dos clubes até 0,87; 10% acima de 1,61). Exemplos: América-MG 2,21×, Ceará 1,65×, Juventude 1,14×, Bahia 1,01×, Palmeiras 0,99×; só gigantes ficam folgados (Flamengo 0,68×, Real Madrid 0,64×).

**Causa.** Duas réguas que nunca foram calibradas entre si:
- o **teto** vem da receita comercial (`financasClubesV2.js` linha 49: (TV + bilheteria + patrocínio) × 0,66 ou 0,76 ÷ 12), que depende da força institucional;
- a **folha** vem do salário de cada atleta pela curva de OVR mais o piso da liga (`economia.js`, `salarioMensalEuro`), somado em 25–30 atletas.

No primeiro ano a gestão usa folha × 1,25 (por isso a carreira nova parece normal), mas **a partir do primeiro fechamento de temporada** `finalizarFinancasClubesV2` sobrescreve o teto de todos os clubes pelo valor da receita, e `mercadoTecnico.js` linha 371 aplica esse teto ao assumir um clube. Por isso, ao trocar de clube, o problema aparece em quase todos.

**O plano anterior não cobria isso.** F0.1-A trata a margem (teto − folha − reservas), mas supõe um teto correto. Este subbloco vem **antes** de A.

**Correção proposta (mínima e com migração):**
1. **Regra de transição:** teto aplicado = maior entre o teto pela receita e a folha atual × 1,10. Depois, a cada temporada, o teto anda 1/3 do caminho em direção ao valor pela receita. O clube nunca começa travado, e a pressão para ajustar a folha continua existindo.
2. **Recalibrar o teto pela receita** para que, num mundo novo, a razão folha/teto mediana fique entre 0,85 e 0,90. Teste automático: pelo menos 90% dos clubes começam com folha ≤ teto.
3. **Folha acima do teto não é bloqueio total** e abre um **prazo de ajuste** (ex.: até o fim da próxima janela), como o orçamento negativo do FM24; vencido o prazo, a diretoria vende pela regra de F9, com aviso prévio: vender, emprestar para fora, rescindir e renovar com redução são sempre permitidos. Compra, renovação com aumento e empréstimo de entrada são permitidos se a folha depois da operação não passar do teto, **ou** se a folha líquida não aumentar (operação casada com uma saída na mesma janela).
4. **Remanejar verba** (só para clube dentro do teto, como no FM — ver 12A.4): permitir passar verba de transferências para salários e vice-versa. Proposta: € 36 de verba de transferência viram € 1 de teto mensal, por 3 temporadas (hipótese a calibrar). Fica registrado no livro-caixa.
5. **Tela:** "Folha € X acima do teto. Você pode vender, emprestar ou remanejar verba; compras só se não aumentarem a folha."
6. **Migração:** saves existentes recalculam o teto na próxima carga pela regra de transição. Saldos e históricos antigos não são mexidos. Teste com um save de 10+ temporadas.

**Testes:** mundo novo com ≥ 90% dentro do teto; assumir clube na temporada 5 sem travamento; clube acima do teto consegue vender e comprar com a folha líquida igual; a migração não altera o saldo.

### I. Inventário completo dos bloqueios de mercado (V3.1)

Levantamento de todas as mensagens que hoje impedem uma negociação (`mercadoTecnico.js` e `elencoUnificado.js`), com a decisão para cada uma.

| **Bloqueio (linha)** | **Decisão** | **Substituído por** |
|---|---|---|
| "A venda deixaria o setor sem jogadores suficientes" (283) | **Remover** | Alerta + confirmação; escalação de emergência (B), base (C), W.O. (E) |
| "A saída compromete a cobertura mínima do elenco" (305) | **Remover** | Idem |
| "A saída deixaria o setor sem jogadores…" (506) e "…cobertura mínima por posição" (509) | **Remover** | Idem, ao aceitar proposta recebida |
| "O clube precisa manter cobertura suficiente nesta posição" (543) e "O vendedor não possui cobertura suficiente…" (180) | **Remover como veto** | A IA vendedora pede preço maior (risco da posição, subbloco D) ou recusa por decisão esportiva explicada |
| "O clube vendedor não aceita negociar este titular" (176) e "não negocia titular com clube de menor porte" (214) | **Trocar** | Preço maior por titular + interesse do próprio atleta (já existe: "não está interessado") |
| "O clube interessado atingiu o limite de elenco" (511) / "não possui margem salarial" (513) / "Caixa insuficiente do comprador" (`elencoUnificado` 179) / "Nenhum clube apresentou proposta viável" (140) | **Nunca chegar ao usuário** | Clube sem verba, sem margem ou sem vaga **não faz oferta** (PR #258). Se a situação mudar até o aceite, a oferta é retirada com motivo, não mostrada como erro |
| "O salário ultrapassa o teto" (190, 219, 340, 355, 545, 566, 589) | **Manter, depois de H** | Teto coerente + regra da folha líquida + remanejamento |
| "Limite de 30 jogadores" (189, 215, 544, 565, 587 e no novo arquivo do PR #258) | **Manter por enquanto** | Uma única função `limiteElenco()`; regras por competição em F8 |
| Orçamento/caixa insuficiente do **próprio** clube (193, 218, 306, 339, 354, 588) | **Manter** | Legítimo: sem dinheiro não há compra |
| Jogador não interessado (188), janela fechada (137), já negociado na janela (302), contrato de empréstimo (540) | **Manter** | Regras legítimas |
| "O clube só empresta jovens que não são titulares" (559) | **Manter como política** | Varia pelo perfil institucional |

**Regra de ouro do mercado:** o usuário só vê bloqueios que dependem **dele** (dinheiro, teto, janela, vontade do atleta). Problema do **outro** clube é resolvido antes, gerando apenas ofertas viáveis. Problema **esportivo** do próprio clube (ficar sem posição) vira aviso e consequência em campo, nunca proibição.

### J. Como o FM trata posição improvisada e falta de atletas (pesquisa V3.1)

- **Familiaridade de posição em 1–20:** natural 19–20, muito boa 13–17, competente 10–12, improvisado (*unconvincing*) 6–8/9 e desconfortável (*awkward*) 1–5. O manual oficial diz que o conforto na posição modifica diretamente o rendimento.
- **Tamanho da perda:** o FM não publica a fórmula. A estimativa da comunidade (fm-arena, não oficial) é de cerca de 10% a menos para "muito boa", 20% para improvisado e 35% para desconfortável. A tabela da V2 (5–30%, goleiro 45–65%) fica coerente com isso. Proposta final para o A JOIA: natural 0%, muito boa 5%, competente 10%, improvisado 20%, desconfortável 35%, linha no gol 50% — a calibrar.
- **Aprendizado:** o FM indica de 6 a 9 meses para treinar uma posição nova e cerca de 12 meses para ela virar natural, mais rápido com boa comissão e posições parecidas. Para o A JOIA: +1 de familiaridade a cada 4 jogos completos na posição ou por mês de treino de posição (F5), até 20.
- **Atributos importam mais que o rótulo:** um improvisado com atributos melhores pode render como um natural. Por isso o OVR efetivo deve vir do encaixe dos atributos (F1) e não só de um percentual fixo, quando F1 existir.
- **Falta de atletas:** não achei regra do FM específica para isso. A referência usada é a regra real: menos de 7 jogadores impede iniciar ou continuar a partida (IFAB, Regra 3), e o W.O. vale como derrota por 3–0 (Código Disciplinar da FIFA). O A JOIA já faz isso dentro da partida; falta antes do jogo e nos outros motores (ver E). Perda de pontos extra só se o regulamento da competição previr.
- **Teto salarial:** no FM a diretoria define o orçamento de salários, existe um controle que passa verba entre transferências e salários, e a oferta só consome o orçamento depois de enviada. Inspirou os itens 3 e 4 de H.

**Ordem revisada de F0.1:** H (teto) → A (finanças/ofertas, PR #258 com ajustes) → I (aplicar o inventário) junto com B, C, D e E → F (remoção final dos vetos) → G (homologação). H e A resolvem os travamentos mais sentidos; B–E garantem que vender o último jogador da posição tenha consequência em campo em vez de proibição.

## 13B. F0.2 — Desempenho, armazenamento e estabilidade

PRIORIDADE CRÍTICA • transversal a todas as fases

**Base de referência.** O plano original mede 407 clubes em 22 ligas e
aproximadamente 9,5 mil atletas ativos. O documento
CAPITULO6_CENTRAL_HISTORIA.md registra carreiras de 45 temporadas nas
duas origens, arquivo gzip em torno de 149/146 MB e consumo elevado no
Chromium, sem validação em aparelho físico. Não confundir tamanho
comprimido, JSON, heap e arquivo de backup.

- Inventariar estrutura do save, registro principal, universo,
  temporadas, eventos, cache, checkpoint e metadados; medir 4/10/30/45
  anos por origem e seed. Registrar hardware, commit, tempo de abertura,
  simulação, serialização, gravação, parse, tamanho comprimido, heap e
  bundle.

- Segmentar arquivo histórico por temporada e entidade, índices leves
  por ID, carregar só dados consultados, evitar duplicações entre
  histórico e súmula; gzip e armazenamento IndexedDB existente com
  transação atômica. Cache invalidado por versão; exportação e
  importação mantêm identidade de slot e hash.

- Avaliar Web Workers para cálculo pesado sem bloquear UI, limites de
  mensagens/copias, processamento em lotes e pausa/retomada. Não
  prometer ganho antes de benchmark. Manter histórico completo, sem
  apagar conquistas para economizar memória.

- Migrações idempotentes, campo novo opcional, checkpoint anterior,
  backup independente e restauração testada; falha de quota não
  sobrescreve principal. Testar save órfão, corrupção, reload, transação
  interrompida e recuperação.

- Preservar orçamentos do dossiê original: save +5% por fase e +20%
  acumulado, tempo anual +10% por fase e +25% acumulado, mundo JSON +7%
  por fase/+15% total, heap após 10 anos +8%/+20% total, motor detalhado
  alvo 30 ms desktop. Revisar limites somente mediante evidência e
  decisão explícita, não redefinir baseline a cada fase.

- A cada bloco, executar npm test, npm run test:rapido, build, specs
  390/1366 e workflow apropriado; medir em aparelho móvel físico antes
  de homologar. Testar acessibilidade e fluidez com carreira longa.

**Pronto quando.** Comparativo antes/depois por 4/10/30/45 temporadas,
restauração funcional, sem regressão de histórico ou outros modos, metas
de desempenho documentadas e teste físico concluído. A fase segue
transversal após publicação.

**Aprimoramento V3 — F0.2**

- **Orçamento de desempenho como teste automático:** um script `medir:save` grava em `docs/medicoes/` um JSON por fase com tamanho, tempo anual e heap nas marcas de 4/10/30/45 temporadas (seed fixa). A CI compara com o arquivo anterior e falha se passar dos limites desta seção.
- **Primeiro alvo concreto:** separar o arquivo de histórico por temporada (um registro IndexedDB por ano) antes de F1, porque F1 aumenta o tamanho de cada atleta (de 32 para 44 caracteres codificados por atleta).
- **Aparelho físico:** registrar modelo, navegador e tempo para abrir uma carreira de 30 anos; sem esse registro a fase não é homologada.

## 14. F1 — Ficha FM e atributos completos

Objetivo. Todo atleta do Treinador História passa a ter o conjunto de
atributos do FM (técnicos, mentais, físicos e de goleiro em escala
1–20), ocultos, personalidade descrita em palavras e movimentos
preferidos (PPMs), mostrados numa ficha no padrão FM. A força dos times
não muda nesta fase.

Por quê. Todas as fases seguintes (evolução, partida, tática, treino,
olheiros, mercado) precisam de atributos detalhados. Hoje são 15
atributos 1–99, que não diferenciam, por exemplo, um zagueiro rápido de
um zagueiro bom no jogo aéreo.

Onde.

- Novo: src/treinador/fm/atributosFM.js (lista, pesos por posição,
  geração, codificação), src/treinador/fm/migracoes.js (migrarFM),
  src/treinador/fm/personalidadeFM.js.

- Alterar: src/simulacao/perfilAtletaHistoria.js (ler o formato novo e o
  antigo), src/simulacao/fichaJogadorFM.js e FichaJogadorFM.jsx (aba
  Atributos), src/treinador/GestaoElenco.jsx (colunas de atributo),
  src/treinador/tecnico.js (passo 0 de semente).

### Passo 0 — semente em todas as partidas

avancarCalendarioTecnico(c, acao, rng=sorteio) recebe Math.random da
tela. Trocar o padrão por geradorTecnico({ano}\|{chaveDoCompromisso}),
para que refazer o mesmo momento dê o mesmo resultado. Teste: avançar
duas vezes a partir do mesmo save dá placares idênticos.

### Passo 1 — o conjunto de atributos

Escala técnica exibida e guardada: 1 a 20; OVR 40–99 preservado como
indicador público.

| **Grupo**                                     | **Atributos (linha)**                                                                                                                                                                                  |
|-----------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Técnicos (14)                                 | Cabeceio, Cruzamento, Desarme, Drible, Escanteios, Finalização, Lançamento longo (arremesso lateral fica fora), Marcação, Passe, Pênaltis, Primeiro toque, Chutes de longe, Cobrança de falta, Técnica |
| Mentais (14)                                  | Agressividade, Antecipação, Bravura, Compostura, Concentração, Decisões, Determinação, Talento (flair), Liderança, Sem bola, Posicionamento, Trabalho em equipe, Visão, Empenho                        |
| Físicos (8)                                   | Aceleração, Agilidade, Equilíbrio, Impulsão, Forma natural, Velocidade, Resistência, Força                                                                                                             |
| Goleiro (11, substituem os técnicos de linha) | Alcance aéreo, Comando de área, Comunicação, Excentricidade, Manejo, Chute, Um contra um, Socos, Reflexos, Saídas, Reposição com as mãos                                                               |
| Ocultos (8)                                   | Consistência, Jogos importantes, Propensão a lesão, Versatilidade, Pressão, Profissionalismo, Ambição, Temperamento                                                                                    |

Goleiro guarda 11 + Passe + Primeiro toque + 14 mentais + 8 físicos =
35; linha guarda 36.

### Passo 2 — geração e coerência com o OVR

- Molde por posição: cada posição tem pesos 1–5 por atributo (tabela
  abaixo). Ex.: ATA pesa Finalização 5, Sem bola 5, Compostura 4,
  Primeiro toque 4, Aceleração 4, Cabeceio 3…

- Base determinística: valor = molde + variação pelo ID
  (hash(id\|atributo)), mais o estilo do mundo (artilheiro sobe
  Finalização/Sem bola; velocista sobe Aceleração/Velocidade; físico
  sobe Força/Impulsão/Cabeceio; criativo sobe Visão/Passe/Talento;
  técnico sobe Técnica/Primeiro toque/Drible; lutador sobe
  Empenho/Agressividade/Bravura).

- Ajuste ao OVR: o mesmo método binário que já existe em
  ajustarAtributosAoOvr desloca todos os valores até a média ponderada
  pela posição devolver o OVR (convertido: OVR ≈ 35 +
  média_ponderada_1a20 × 3,2, a calibrar com a tabela da seção 14.1).

- Idade: abaixo de 21, mentais −1 a −2; acima de 31, físicos −1 a −3
  (Aceleração e Velocidade primeiro), mentais +1.

- Ocultos: pelo ID e pelo traço (leal → Ambição baixa e lealdade alta;
  mercenario → Ambição alta; estavel → Temperamento alto).
  Profissionalismo e Determinação reaproveitam os valores atuais de
  personalidadeAtletaHistoria (35–90 → 1–20).

- CA/PA: usar conversão revisada na especificação F1. OVR 40–99
  permanece como identidade; CA/PA 1–200 e estrelas relativas (0,5 a 5),
  com PA observado em faixa.

### 14.1 Pesos iniciais por posição (1 = pouco, 5 = essencial; a calibrar)

| **Atributo**                      | **GOL** | **ZAG** | **LAT/ALA** | **VOL** | **MC** | **MEI** | **PONTA** | **ATA/SA** |
|-----------------------------------|---------|---------|-------------|---------|--------|---------|-----------|------------|
| Cabeceio                          | –       | 5       | 2           | 3       | 2      | 1       | 1         | 4          |
| Cruzamento                        | –       | 1       | 4           | 1       | 2      | 3       | 4         | 1          |
| Desarme                           | –       | 5       | 4           | 5       | 3      | 1       | 1         | 1          |
| Drible                            | –       | 1       | 3           | 2       | 3      | 4       | 5         | 4          |
| Finalização                       | –       | 1       | 1           | 1       | 2      | 3       | 4         | 5          |
| Marcação                          | –       | 5       | 4           | 4       | 2      | 1       | 1         | 1          |
| Passe                             | 2       | 3       | 3           | 4       | 5      | 5       | 3         | 2          |
| Primeiro toque                    | 2       | 2       | 3           | 3       | 4      | 5       | 4         | 4          |
| Técnica                           | –       | 2       | 3           | 3       | 4      | 5       | 4         | 3          |
| Chutes de longe                   | –       | 1       | 1           | 2       | 3      | 4       | 3         | 3          |
| Antecipação                       | 4       | 5       | 3           | 4       | 3      | 3       | 3         | 4          |
| Compostura                        | 3       | 3       | 2           | 3       | 4      | 4       | 3         | 4          |
| Concentração                      | 5       | 5       | 3           | 4       | 3      | 2       | 2         | 2          |
| Decisões                          | 4       | 4       | 3           | 5       | 5      | 5       | 3         | 3          |
| Posicionamento                    | 5       | 5       | 4           | 5       | 3      | 2       | 1         | 1          |
| Sem bola                          | –       | 1       | 3           | 1       | 3      | 4       | 4         | 5          |
| Visão                             | 1       | 2       | 2           | 3       | 5      | 5       | 3         | 2          |
| Trabalho em equipe                | 2       | 3       | 3           | 4       | 4      | 3       | 2         | 2          |
| Empenho                           | 1       | 2       | 4           | 4       | 4      | 2       | 3         | 2          |
| Aceleração                        | 2       | 2       | 4           | 2       | 2      | 3       | 5         | 4          |
| Velocidade                        | 1       | 3       | 4           | 2       | 2      | 3       | 5         | 4          |
| Agilidade                         | 4       | 2       | 3           | 2       | 3      | 4       | 4         | 3          |
| Força                             | 2       | 4       | 2           | 4       | 2      | 1       | 1         | 3          |
| Impulsão                          | 3       | 4       | 1           | 2       | 1      | 1       | 1         | 3          |
| Resistência                       | 1       | 2       | 4           | 4       | 4      | 3       | 3         | 2          |
| Reflexos, Um contra um, Manejo    | 5       | –       | –           | –       | –      | –       | –         | –          |
| Alcance aéreo, Comando de área    | 4       | –       | –           | –       | –      | –       | –         | –          |
| Comunicação, Saídas, Chute, Socos | 3       | –       | –           | –       | –      | –       | –         | –          |

Atributos fora da tabela pesam 1 (ou zero onde está "–"). LAT/ALA = LD,
LE, ALD, ALE; PONTA = PD, PE, ME, MD.

### Passo 3 — personalidade e PPMs

- Personalidade descrita pela combinação de ocultos (como no FM): Modelo
  de profissional, Profissional, Determinado, Ambicioso, Leal,
  Equilibrado, Temperamental, Pouco profissional, Mercenário etc. Regra
  por faixas (ex.: Profissionalismo ≥ 18 e Determinação ≥ 18 → "Modelo
  de profissional").

- PPMs (2 a 4 por atleta, deterministas pelo estilo e atributos): "Tenta
  chutes de longe", "Corta para dentro pela direita/esquerda", "Arranca
  com a bola", "Tenta passes em profundidade", "Fica atrás o tempo
  todo", "Vai à área adversária nas bolas paradas", "Gosta de driblar"…
  Na F1 são só informação; viram comportamento na F3.

### Save e migração

- Campo atributosHistoria ganha versão nova, com um caractere por valor
  1–20; comprimento calculado a partir do catálogo de linha/goleiro e
  ocultos, incluindo lealdade. Formato antigo '1:' preservado na
  leitura. Recalcular tamanho com codec final e medir, em vez de assumir
  44 caracteres.

- Só grava quem já tem atributos gravados hoje (evoluídos) e o seu
  elenco; os demais continuam como projeção pelo ID (zero bytes).

- migrarFM converte '1:' → '2:': mapeia os 15 antigos para os novos
  (finalização → Finalização e Chutes de longe; passe → Passe; drible →
  Drible e Técnica; desarme → Desarme e Marcação; cruzamento →
  Cruzamento; reflexos → Reflexos; velocidade → Velocidade e Aceleração;
  resistência → Resistência e Forma natural; força → Força e Impulsão;
  agilidade → Agilidade e Equilíbrio; decisão → Decisões; posicionamento
  → Posicionamento e Antecipação; concentração → Concentração; visão →
  Visão; compostura → Compostura), escala v20 = round((v99 − 1) × 19 /
  98 + 1), completa os demais pelo molde e reajusta ao OVR.

- Aposentado pode ter o pacote ativo removido após arquivar snapshot
  final e agregados de evolução necessários à ficha e ao legado; não
  apagar informação histórica já registrada.

### Interface

- Aba Atributos na ficha FM do jogador (FichaJogadorFM.jsx): três
  colunas (Técnicos, Mentais, Físicos — ou Goleiro), números coloridos
  (1–5 vermelho, 6–10 laranja, 11–15 amarelo/verde, 16–20
  verde-escuro/azul-diamante), gráfico de radar por grupo, CA/PA em
  estrelas, personalidade, PPMs, posições com nível (Natural,
  Competente, Improvisado) num mini-campo.

- Atletas não observados (fora do seu clube) mostram faixas (ex.:
  "12–16") — a névoa completa vem na F7; na F1 a faixa usa o
  conhecimento atual do scouting (observado = valor exato).

- Elenco: colunas configuráveis com atributos-chave da posição.

### IA

Sem mudança de comportamento (a força continua do OVR).

### Testes

- tests/fm-atributos.test.mjs: média ponderada reproduz o OVR (todas as
  posições, 1.000 atletas); geração determinística;
  codificar/decodificar; idade e estilo alteram o perfil no sentido
  certo.

- tests/fm-migracao.test.mjs: save v2 sem fm abre igual; '1:' vira '2:'
  sem mudar OVR; carreira antiga não é tocada.

- tests/fm-semente-calendario.test.mjs: passo 0.

- tests/fm-ficha-atributos.spec.mjs: aba Atributos em 390 e 1366 px, sem
  rolagem horizontal.

- Regressão: todas as specs atuais do treinador passam sem mudança de
  placar (a força não muda).

### Medição

Save, tempo de abertura da ficha (≤ 16 ms para montar), tempo da
temporada (≤ +3%).

### Pronto quando

Ficha mostra os 36 atributos de qualquer atleta; OVR idêntico
antes/depois para todos; saves antigos abrem; medições dentro do limite;
CI verde; publicado e conferido.

### Riscos

- Divergência OVR × atributos se a fórmula de conversão for mal
  calibrada → teste de igualdade para todos os atletas.

- Valores "estranhos" (zagueiro com Finalização 18) → limites por molde
  (máximo 3 acima do molde para atributos de peso 1).

### Fora do escopo

Atributos mudarem o resultado das partidas (F3) e a evolução por
atributo (F2).

### Complementos integrados da versão 2

**Contrato de dados e compatibilidade.** Definir um catálogo único com
ID, grupo, escala, pesos por função, versão e origem de cada atributo.
Manter OVR natural 40–99 como referência pública do A JOIA; atributos
técnicos em 1–20 e CA/PA internos em 1–200. Para exibição, usar
CA=1+round((OVR−40)×199/59) e inversa 40+round((CA−1)×59/199) como
hipótese inicial, limitada aos domínios. A conversão deve preservar o
OVR de origem; o orçamento de atributos e os pesos precisam de
calibração separada, sem prometer equivalência ao CA proprietário do FM.
Não alterar retrospectivamente os registros.

**F1.1 — Identidade e adequação.** Adicionar pé dominante, qualidade do
pé não dominante, altura, peso, versatilidade, liderança, familiaridade
por posição e função, adaptabilidade, consistência, jogos decisivos e
propensão a lesão. Diferenciar dado cadastral, projeção de simulação e
dado observado; não inventar medidas biográficas de atletas reais.
Lealdade entra no catálogo de ocultos juntamente com os atributos
previstos; ajustar codificador para quantidade efetiva por perfil,
incluindo goleiros. Guardar esquema por versão e não assumir tamanho
fixo de 44 caracteres.

**F1.2 — Ficha e pesquisa.** Estender a nova ficha FM existente, não
criar uma segunda ficha. Abas Geral, Atributos, Histórico, Estatísticas,
Transferências, Troféus, Seleção e Adversários; gráfico por grupo,
mini-campo, pé, papel tático, personalidade, movimentos preferidos,
histórico de evolução e comparação de até quatro atletas. Escalações e
mercado usam OVR efetivo já introduzido em F0.1 e a familiaridade
detalhada. Potencial e atributos de terceiros aparecem em intervalos
conforme scouting; estrelas são relativas ao elenco e à função, não
pontuação absoluta.

**F1.3 — Implementação e aceitação.** Criar catálogo e codec com testes
de ida/volta para todos os atributos e posições; migrar por ID sem
alterar contratos, títulos ou dados históricos; ligar seletor de ficha;
testar extremos 40/99, CA 1/200, goleiros, dados ausentes, atributos
ocultos e 1.000 perfis por posição. Testar determinismo de calendário
com avanço segmentado versus direto. OVR natural inalterado nesta fase;
efeitos táticos entram em F3/F4. Registrar estado de cada subentrega no
PR.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F1**

- **CA/PA interno (corrigir a ponte com o OVR):** usar uma função monotônica e testada nas pontas — proposta `CA = round(1 + (OVR-40)/59 × 199)` para OVR 40–99 (OVR 40 → 1, OVR 99 → 200). PA usa a mesma régua sobre o potencial. Teste: OVR crescente ⇒ CA crescente; 40 → 1; 99 → 200; ida e volta (OVR→CA→OVR) sem perder mais que 1 ponto.
- **Pé, altura e versatilidade:** campos `pe:'D'|'E'|'ambos'`, `pePior:1–20`, `alturaCm` e `familiaridade` (ver F0.1-B). Para atletas reais sem dado conhecido, guardar `null` e exibir "não informado" — nunca inventar altura.
- **Adequação com e sem bola:** a ficha mostra duas notas de função (com bola / sem bola), calculadas pelos mesmos pesos da tabela 14.1, para conversar com F4.
- **Comparação de atletas:** tela de comparação usa a mesma função de pesos; nenhum cálculo novo só para a tela.

## 15. F2 — Desenvolvimento, base e aposentadoria

Objetivo. Atletas evoluem atributo por atributo, com ritmo guiado por
idade, distância até o potencial, personalidade, minutos jogados, treino
e estrutura; jovens chegam por uma peneira anual com data e país;
aposentadorias são anunciadas antes; ex-jogadores podem virar técnicos
ou staff.

Por quê. Hoje a evolução é anual e começa pelo OVR; os atributos só
acompanham. No FM, o que cresce são os atributos — o OVR (CA) é
consequência. Isso torna cada jogador único (um ponta perde velocidade
aos 31 mas ganha decisões).

Onde.

- Alterar: src/simulacao/desenvolvimentoAtletaHistoria.js
  (evolucaoIndividualHistoria passa a chamar a função por atributo),
  perfilAtletaHistoria.js (evoluirAtributosHistoria),
  src/treinador/baseFormacaoV2.js (peneira), src/comum/lib.js
  (simularTemporadaMundo, ramo desenvolvimentoHistoria),
  src/treinador/mercadoTecnicosIA.js (ex-jogadores).

- Novo: src/treinador/fm/desenvolvimentoFM.js,
  src/treinador/fm/peneiraFM.js, src/treinador/fm/aposentadoriaFM.js.

### Como funciona

- Orçamento de CA. Cada passo calcula ΔCA (pode ser negativo):

- fator idade: +1,0 até 20; +0,7 de 21 a 23; +0,35 de 24 a 26; 0 de 27 a
  29; −0,4 de 30 a 32; −0,9 a partir de 33 (goleiros: tudo deslocado +3
  anos);

- folga até o PA: (PA − CA) / PA;

- personalidade: 0,6 + 0,4 × (Profissionalismo + Determinação) / 40;

- minutos: 0,5 (sem jogar) a 1,2 (titular em nível alto); empréstimo em
  clube mais fraco conta minutos;

- treino (F5) e estrutura de treino do clube (F9): até ±20%;

- sorte com semente: ±15%.

- Distribuição pelos atributos. O ΔCA vira pontos distribuídos: primeiro
  nos atributos do foco de treino (F5), depois nos da posição (pesos da
  14.1), com limite de +2 por atributo por ano. Declínio: físicos
  primeiro (Aceleração, Velocidade, Agilidade, Resistência), mentais
  quase nunca caem antes dos 34.

- Novo OVR = recalculado pelos atributos (fórmula da F1). Esse é o único
  ponto em que o OVR passa a ser consequência; nas demais regras do
  jogo, o OVR continua sendo o número lido.

- Ritmo. Seu elenco: um passo por mês do calendário (datas do calendário
  em meses de 28 dias, como no departamento médico). Resto do mundo: um
  passo anual equivalente (soma dos 12 passos numa conta só), para não
  pesar.

- Mentor. Um jogador de 28+ anos com Profissionalismo ≥ 15 do mesmo
  grupo de posição, se atribuído como mentor (F6), transfere 1 ponto/ano
  de Profissionalismo ou Determinação para até 3 jovens.

### Peneira (newgens)

- Data por país: Brasil em março, Argentina em março, Inglaterra em
  março, Espanha e Portugal em março/abril, Itália em abril, Alemanha em
  abril, França em março (tabela em peneiraFM.js, a calibrar).

- Youth rating por país (1–200, ex.: Brasil 175, França 170, Espanha
  165, Argentina 165, Inglaterra 160, Alemanha 160, Portugal 155,
  Holanda 155, Itália 150…): eleva a faixa de PA dos jovens.

- Instalações de base e recrutamento de jovens (F9, 1–10) e diretor da
  base (F7): mudam quantidade, faixa de PA e personalidade (o diretor
  passa traços de personalidade e posição preferida aos garotos).

- A turma continua usando atualizarAcademiasV2 (3–5 por ano, pool de
  12); identidade canônica também disponível para convocação temporária
  sem promoção definitiva. Muda a data e os fatores.

- Excepcionais (PA ≥ 170) continuam raros; nenhum clube tem garantia.

### Aposentadoria anunciada

- No meio da temporada, decisão por idade, nível, minutos e lesões
  (regra atual de aposentarAtletaHistoria adaptada); grava vaiAposentar:
  {ano}; notícia no feed; o atleta não renova; aposenta no fechamento.

- Ex-jogadores com Liderança + Determinação + Decisões altos (soma ≥ 45)
  entram no cadastro de técnicos IA ou de staff (F7) com atributos
  iniciais derivados dos mentais.

### Save e migração

- Seu elenco: atributos gravados (F1). Campo novo por atleta do seu
  elenco: fm.dev = {mes, saldo} (resto fracionário do ΔCA, para não
  perder evolução em passos pequenos). ~20 bytes × 30.

- Mundo: sem campos novos (passo anual).

- vaiAposentar só em quem vai sair (dezenas por ano).

- migrarFM v2: nada a converter; inicia saldo = 0.

### Interface

- Ficha: gráfico de evolução de atributos (setas verdes/vermelhas desde
  o início da temporada, como no FM), linha do CA.

- Relatório mensal "Desenvolvimento" na caixa de entrada (F10, antes
  disso no feed): quem cresceu e quem estagnou.

- Base: data da próxima peneira, relatório do diretor da base ("um dos
  melhores da história", "boa turma").

### IA

Clubes da IA promovem jovens pela mesma regra; clubes formadores (perfil
institucional) recebem +1 nível nas instalações de base no cálculo.

### Testes

- Distribuição de evolução em 30 anos de mundo: média de OVR por idade,
  % de atletas acima de 90 e de newgens excepcionais dentro de faixas
  definidas (comparar com a linha de base atual; tolerância ±10%).

- Seu elenco: evolução mensal igual à anual equivalente (±
  arredondamento).

- Determinismo: mesmo save, mesma evolução.

- Aposentadoria: anúncio antes do fechamento; nenhum aposentado sem
  anúncio no v2-FM.

### Medição

Tempo do fechamento anual (≤ +10%), save (≤ +5%).

### Pronto quando

Atributos mudam de forma coerente ao longo de 10 temporadas simuladas;
OVR do mundo mantém distribuição; peneira na data certa; aposentadorias
anunciadas; CI verde.

### Riscos

Inflação ou deflação de OVR no longo prazo → teste de 30 anos com
limites; custo de tempo → passo anual equivalente no mundo.

### Complementos integrados da versão 2

**F2.1 — Evolução contínua e exceções.** Separar crescimento e declínio:
crescimento limitado pela folga positiva de PA, declínio físico
independente da folga (inclusive CA=PA). Acumular frações internamente e
distribuir pontos por idade, posição e foco; não arredondar cada mês
antes de acumular. Potencial dinâmico apenas em eventos excepcionais,
com limites, motivo persistido e calibração por geração. Perfis
precoces, tardios, estagnação, lesão grave, recuperação, mudança de país
e oportunidade de jogar. Não garantir que toda promessa alcance o
potencial.

**F2.2 — Academia, empréstimos e sucessão.** Turmas por país e qualidade
de recrutamento, com sub-17/sub-20/reservas em simulação leve quando
houver cadastro; convocação temporária já tratada em F0.1 usa o ID
existente. Gravar minutos reais no profissional, evitando dupla contagem
entre base e time principal. Empréstimos com meta de minutos, posição,
nível de competição e revisão periódica; permitir retorno somente
conforme contrato. Planejar sucessor por idade e encerramento
contratual, incluindo jovens dispensados que se destacam em outro clube.

**F2.3 — Transição de carreira e validação.** Anunciar aposentadoria,
permitir despedida de ídolos e criar relação ex-atleta→staff com
identidade persistente e currículo, sem recriar pessoa. Idade máxima do
técnico preservada em 85 e saída voluntária. Antes de F5/F7/F9, usar
interfaces neutras para treino, staff e instalações; integrar
posteriormente. Benchmark de 10/30/45 temporadas: distribuição etária,
minutos juvenis, taxa de elite, declínio de atletas no teto, promoção
temporária e permanente, empréstimo, ausência de inflação de atributos e
aposentadoria determinística.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F2**

- **Metas de empréstimo** (inspiração: metas individuais [4]): ao emprestar, registrar `{minutosAlvo, nivelLiga, avaliacao}`; o relatório mensal do emprestado compara meta × realizado. Meta não cumprida por decisão do clube de destino reduz a confiança nele para próximos empréstimos.
- **Perfil de maturação:** cada atleta tem `pico:{inicio, fim}` sorteado com seed (precoce 22–26, normal 24–29, tardio 27–31 — hipótese). O declínio começa ao fim do pico, independentemente da distância até o potencial.
- **Minutos de baixo risco:** a IA só coloca jovem em campo quando a vantagem no placar ou a importância baixa da partida permitirem (regra explícita, testável), sem favorecimento aleatório.
- **Ex-atleta → staff:** ao aposentar, gerar oferta de cargo de comissão com base em personalidade e carreira, ligada a F7.

## 16. F3 — Motor de partida por lances

Objetivo. As partidas do seu time passam a ser decididas por momentos de
jogo que usam os atributos dos jogadores em campo, a tática e o estado
(condição, moral); resultado com estatísticas completas e nota por
jogador. O mundo usa Poisson como fallback transitório e migra para
modelo agregado calibrado, conforme complemento F3.

Por quê. Hoje a força do time decide a taxa de gols e os atributos só
escolhem quem fez o gol. No FM, a tática e os atributos produzem as
chances. Sem isso, F4 (tática) e F5 (treino) não teriam efeito visível.

Onde.

- Novo: src/treinador/fm/motorLancesFM.js (motor),
  src/treinador/fm/notasFM.js, src/treinador/fm/calibracaoMotorFM.js.

- Alterar: sessaoPartidaHistoria.js (usar o motor FM quando fm.versao ≥
  3), dinamicaPartidaHistoria.js (cartões/lesões/trocas continuam),
  finalizacoesHistoria.js (formato da finalização reaproveitado),
  PainelPartidaHistoria.jsx.

### Como funciona

- Estrutura: 90 minutos divididos em ~180 posses (2 por minuto). Cada
  posse tem um dono (time A ou B) e uma zona de início (defesa, meio,
  ataque) e passa por até 3 etapas: construção → progressão →
  finalização.

- Cada etapa é um duelo entre o jogador mais envolvido do ataque
  (escolhido pela função tática e pela zona) e o do adversário:
  P(sucesso) = logística(β × (atributos_ataque − atributos_defesa) +
  ajustes_táticos + ajuste_de_mando).

- construção: Passe, Primeiro toque, Visão, Compostura × Pressão
  (Empenho, Antecipação, Trabalho em equipe);

- progressão: Drible/Aceleração/Técnica ou Passe/Visão (conforme PPM e
  instrução) × Desarme, Marcação, Posicionamento, Velocidade;

- finalização: Finalização, Compostura, Chutes de longe ou Cabeceio ×
  Posicionamento + goleiro (Reflexos, Um contra um, Manejo).

- Chance criada → xG. O xG sai da situação (distância, cabeça/pé,
  contra-ataque, bola parada) usando a mesma escala de
  finalizacoesHistoria (0,06 / 0,16 / 0,32 / pênalti 0,76).

- Bolas paradas: escanteios (Escanteios, Cabeceio, Impulsão × Alcance
  aéreo, Comando de área), faltas (Cobrança de falta), pênaltis
  (Pênaltis × Reflexos).

- Estado dinâmico: condição cai por minuto (Resistência, Forma natural,
  instruções de pressão); moral e entrosamento ajustam a compostura e o
  trabalho em equipe (neutros até F5/F6).

- Calibração obrigatória: depois do motor, um fator de escala por liga
  ajusta as taxas para que a média de gols, empates, vitórias do
  mandante e goleadas fique dentro das faixas medidas
  (calibracaoHistoria.js + Volume 2: 1.372 partidas de Bundesliga e La
  Liga). O motor nunca pode dar vantagem ao usuário.

- Notas por jogador: começam em 6,5; somam ações (passes-chave, dribles
  certos, desarmes, finalizações, defesas, gols, assistências, erros que
  geram chance, cartões); limitadas 3,0–10,0.

- Semente: codigo\|ano\|data\|partida; a sessão manual guarda a semente
  e o minuto — recarregar no minuto 30 gera o mesmo restante do jogo se
  nada mudou.

### Save e migração

- Súmula da partida do usuário ganha: finalizações com autor, xG e
  minuto (já existe), notas (11 + reservas, 1 byte cada), estatísticas
  de time (posse, passes certos %, desarmes, faltas, escanteios). ~80
  bytes por partida × ~60 partidas/ano.

- Partidas antigas não são recalculadas.

### Interface

- Painel da partida: placar, minuto, campo 2D com os lances (pontos de
  finalização e xG), estatísticas ao vivo, notas parciais.

- Pós-jogo: estatísticas, mapa de finalizações, melhor em campo, notas.

- Aba Estatísticas da ficha passa a ter notas reais por jogo.

### IA

Adversário usa as mesmas regras com a tática da sua identidade (F4).

### Testes

- Calibração: 10.000 partidas simuladas entre times de força igual e
  desigual: médias dentro das faixas (gols por jogo, % vitória mandante,
  % empate, distribuição de placares). Teste falha se sair da faixa.

- Nenhuma vantagem ao usuário: trocar os lados dá a mesma distribuição.

- Determinismo e recarga no meio da partida.

- Tempo: ≤ 30 ms por partida (computador).

### Pronto quando

Partidas do usuário usam os atributos, distribuição de placares
calibrada, notas por jogador, sem regressão em
copas/pênaltis/prorrogação; CI verde.

### Riscos

O mais alto do plano (calibração). Mitigação: fator de escala por liga e
testes estatísticos automáticos; a F3 pode ser publicada atrás de uma
opção "motor FM (beta)" dentro do fm.

### Complementos integrados da versão 2

**F3.1 — Eventos como fonte única.** Definir eventos com ID de partida,
minuto, equipe, atleta, zona, tipo, resultado, contexto e semente.
Geração de posse → construção → progressão → duelo → chance →
finalização → resultado. Distinguir qualidade da chance (xG) da execução
(atributos, pressão, goleiro). Registrar erros, duelos aéreos,
transição, contra-ataque, faltas, impedimentos, bolas paradas e
substituições. Mando, clima e arbitragem são ajustes moderados e
calibráveis; nunca premiar o usuário por ser usuário.

**F3.2 — Motor único, níveis de detalhe.** Usuário e IA devem
compartilhar os mesmos princípios e distribuição competitiva. Manter
Poisson como fallback/nível compacto inicialmente; calibrar a
equivalência e migrar progressivamente para um motor agregado derivado
das mesmas regras. Não usar a diferença de detalhe como vantagem
sistemática. Não inventar jogador para preencher vaga conhecida.
Penalizar desfalques e improvisações (F0.1), tratar 7–10 jogadores e
W.O., disciplina, prorrogação e pênaltis. Um resultado administrativo
não gera autor de gol, xG ou minutos fictícios.

**F3.3 — Sessão manual e apresentação.** Sessão determinística com
estado e índice de evento, retomada no mesmo minuto; mudanças de
estratégia afetam apenas eventos futuros. Campo 2D com movimento e
replay baseado no evento registrado; narração, linha do tempo, posse,
xG, finalizações, notas e súmula. Ritmo completo, melhores momentos,
jogo rápido ou simulação delegada usam a mesma lógica. Não iniciar com
3D; separar renderização do cálculo, respeitar redução de movimento.

**F3.4 — Calibração e homologação.** Rodar 10.000+ partidas por cenários
de igualdade/desigualdade, estilos, mando e número de atletas; comparar
gols, empates, goleadas, chances, xG e cartões por liga com amostras de
referência. Verificar simetria por troca de lados, estabilidade de seed,
retomada no minuto 30/70, aplicação única de estatística, substituição,
lesão e W.O. Publicar beta opcional somente após regressão, comparar
modo rápido/manual e desempenho móvel; virar padrão após homologação
explícita.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F3**

- **Registro de evento mínimo** (base para F14): `{min, seg, tipo, timeId, atletaId, de:{x,y}, para:{x,y}, sucesso, xg?, causa}` com x/y em 0–100. Só métricas que derivam desses campos podem aparecer em F14.
- **Mesma regra para IA:** o motor recebe as duas equipes pelo mesmo formato; o detalhamento visual pode variar, a decisão não.
- **Replays:** reproduzem a lista de eventos já gravada; nunca simulam de novo (resultado único — teste: reproduzir 100 vezes e comparar o placar).
- **Calibração:** a cada liga de `calibracaoHistoria.js`, médias de gols, finalizações e cartões dentro da faixa já usada hoje antes de virar padrão.

## 17. F4 — Tática no padrão FM

Objetivo. Montar táticas como no FM26/27: formação com bola e sem bola,
funções por posição com estrelas de adequação, instruções de equipe e
individuais, entrosamento e gritos durante a partida; a IA dos técnicos
escolhe postura de forma coerente.

Por quê. Hoje há 3 formações (que só mudam o peso de cada setor), 3
estilos e 3 planos de preparação. Com o motor da F3, a tática passa a
mudar quem participa de cada lance e como.

Onde.

- Novo: src/treinador/fm/taticaFM.js (formações, funções, instruções,
  adequação), src/treinador/fm/entrosamentoFM.js,
  src/treinador/TaticaFM.jsx (tela).

- Alterar: taticasTecnico.js (continua para o modo não-FM),
  preparacaoHistoria.js (planos viram presets de instruções),
  escalacaoPosicionalTecnico.js e alocacaoSetoresTecnico.js (encaixe por
  função), identidadeTaticaIAHistoria.js (IA escolhe tática FM),
  motorLancesFM.js (consome as instruções).

### Como funciona

- Formações (12 iniciais): 4-4-2, 4-4-2 losango, 4-3-3, 4-2-3-1,
  4-1-4-1, 4-3-1-2, 4-5-1, 3-5-2, 3-4-3, 3-4-2-1, 5-3-2, 5-4-1. Cada uma
  com a forma sem bola (bloco) e com bola (ex.: 4-2-3-1 vira 2-3-5
  atacando, com laterais subindo e volante entre os zagueiros).

- Funções por posição (exemplos): Goleiro (goleiro, goleiro líbero);
  Zagueiro (zagueiro, zagueiro construtor, líbero); Lateral (lateral,
  ala, lateral invertido); Volante (volante de contenção, construtor
  recuado, segundo volante); Meia central (meia box-to-box, meia
  organizador, mezzala); Meia ofensivo (meia avançado, enganche, shadow
  striker); Ponta (ponta, ponta invertido, extremo); Atacante
  (centroavante, falso 9, pivô, atacante de área, atacante de pressão).

- Estrelas de adequação (0–5) = média ponderada dos atributos-chave da
  função (tabela por função em taticaFM.js, partindo dos pesos da 14.1).

- Instruções de equipe:

- Com bola: mentalidade (muito defensiva → muito ofensiva), largura,
  passe (curto ↔ direto), ritmo, construção (pelo goleiro curto/longo),
  foco do ataque (centro, lados), cruzamentos, chutes de longe,
  contra-ataque.

- Transição: contrapressão ou recompor; contra-ataque ou segurar.

- Sem bola: altura da linha defensiva, linha de engajamento (pressão
  alta/média/baixa), intensidade de pressão, armadilha de impedimento,
  marcação mais apertada, forçar para dentro/fora.

- Individuais: marcar fulano, pressionar mais/menos, chutar mais,
  driblar mais, ficar mais aberto.

- Efeito no motor (F3): cada instrução mexe em probabilidades limitadas
  (ex.: pressão alta: +recuperações no ataque, −Resistência mais rápido,
  +risco de bola nas costas contra Velocidade adversária).

- Entrosamento tático (0–100, por grupo: defesa, meio, ataque, e geral):
  sobe com treino tático (F5) e jogos na mesma tática; cai com muitas
  trocas de tática/escalação e chegada de reforços. Baixo entrosamento
  reduz Decisões e Trabalho em equipe efetivos no motor.

- Gritos na partida (sessão manual): exigir mais, incentivar, acalmar,
  elogiar, demonstrar decepção, focar — efeito na moral de jogo por
  personalidade (F6; até lá, efeito pequeno e neutro).

- IA: cada técnico IA tem formação preferida e mentalidade pela
  identidade tática; ajusta a mentalidade pelo placar e pela diferença
  de força (mais ofensiva quando perde em casa no fim; recua quando
  vence fora contra mais forte).

### Save e migração

- Seu time: até 3 táticas salvas (fm.taticas\[\]: formação, funções 11,
  instruções em bits, ~60 bytes cada) e entrosamento (4 números).

- IA: nada salvo (derivado da identidade).

- migrarFM v4: converte formação/estilo/plano atuais na tática FM mais
  próxima (ex.: 4-3-3 + ofensivo + "pressão alta" → 4-3-3 com
  mentalidade positiva e linha alta).

### Interface

Tela de tática com campo (com/sem bola lado a lado), arrastar jogadores,
estrelas por função, painel de instruções em abas, aviso de adequação
ruim, comparação com o adversário (F7 relatórios).

### Testes

Adequação calculada; instruções mudam estatísticas na direção esperada
em 2.000 partidas (pressão alta → mais desarmes no campo de ataque e
mais cansaço); calibração da F3 continua dentro da faixa com as táticas
mais extremas; IA muda postura no fim de jogo.

### Pronto quando

Tática FM completa jogável no celular e no computador, efeitos medidos,
sem quebrar a calibração; CI verde.

### Complementos integrados da versão 2

**F4.1 — Formações e papéis.** Editor de posições dentro de limites
válidos, duas estruturas vinculadas (com e sem bola) e transições por
função; disponibilizar 12 formações iniciais mais editor, tática
principal/alternativa/emergencial. Funções e instruções individuais
devem considerar pé, atributos e familiaridade. Exemplos: 4-4-2 sem bola
→ 2-3-5 com bola; lateral invertido, volante entre zagueiros, ponta por
dentro, falso nove. Validar 11 IDs únicos (ou elenco legalmente
reduzido), um goleiro, banco e elegibilidade.

**F4.2 — Eficácia e complexidade.** Separar qualidade, adequação,
compreensão, entrosamento, adesão, preparação para adversário e condição
física. Eficácia não é OVR do clube nem bônus fixo; entra no cálculo de
probabilidade de execução dos eventos. Tática complexa requer treino e
atributos adequados. Definir penalidade limitada por mudanças bruscas e
recuperar com sessões e minutos. Presets de posse, gegenpressing,
contra-ataque, bloco baixo e jogo direto; nenhum preset universalmente
superior.

**F4.3 — Instruções contextuais e bola parada.** Analisar dados
registrados (corredores explorados, pressão, duelos, progressões) e
sugerir intervenções específicas. Alterações de linha, amplitude, ritmo,
marcação e postura conforme placar; delegar sob autorização. Escanteio
ofensivo/defensivo, faltas, pênaltis, laterais e transição; escolher
cobradores, alvos, marcação mista/individual/zona e substitutos por
atributos. Rotinas copiáveis e exportáveis com versão; especialista
opcional em F7.

**F4.4 — Testes.** Simular táticas incompatíveis/compatíveis no mesmo
elenco; provar efeito em métricas coerentes (pressão aumenta recuperação
alta e custo físico; bloco baixo altera zonas). Testar mudanças apenas
após decisão, adaptação adversária sem conhecimento impossível,
substituição de cobrador, formações editadas, importação inválida e
desktop/mobile. Evitar multiplicação de bônus entre F3/F4/F5.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F4**

- **Duas formações por plano** (com bola / sem bola) [5], cada função com um rótulo para cada fase. Formato salvo: `{comBola:{formacao, funcoes:[…]}, semBola:{formacao, funcoes:[…]}, instrucoes:{…}}`.
- **Eficácia tática** [6,7] como número 0–100 por plano: `compreensao` (treino tático, semanas com o plano) × `adequacao` (atributos dos escalados às funções) × `adesao` (moral/hierarquia). Plano complexo com compreensão baixa perde eficácia — sem bônus por "escolher a tática certa".
- **Bola parada** [8]: rotina com papéis (cobrador, alternativo, alvo, rebote, cobertura) e responsável na comissão (F7). Cobrador ausente → alternativo; sem alternativo → melhor atributo de cruzamento/bola parada.
- **Ajuste reativo da IA:** a IA pode mudar um corredor de ataque/defesa no intervalo quando a diferença de finalizações por lado passar de um limite — regra explícita e igual para o auxiliar do usuário.

## 18. F5 — Treino, condição e lesões

Objetivo. Cronograma semanal de treinos, foco individual por atributo ou
função, condição física e ritmo de jogo por atleta, lesões por
propensão, carga e histórico — só no seu elenco; o mundo continua
abstrato.

Por quê. Treino é o principal motor de desenvolvimento (F2) e de
preparação para o jogo (F3/F4). Hoje são 3 planos de carga com bônus
pequeno.

Onde.

- Alterar: treinamentoHistoria.js (planos atuais viram cronogramas
  prontos), condicaoFisicaHistoria.js (condição + ritmo),
  departamentoMedicoHistoria.js (propensão), delegacaoHistoria.js
  (treino delegado ao staff com atributos na F7).

- Novo: src/treinador/fm/treinoFM.js, src/treinador/TreinoFM.jsx.

### Como funciona

- Semana com 3 períodos por dia × 7 dias; partidas ocupam o dia e o
  seguinte (recuperação).

- Sessões (cada uma com carga e efeito): físico (resistência, força,
  velocidade), técnico (passe, finalização, drible), tático
  (entrosamento, posicionamento, instruções), bolas paradas, preparação
  para o adversário (bônus pequeno no jogo seguinte), recuperação,
  descanso, coletivo, jogo-treino.

- Cronogramas prontos: equilibrado, intenso, recuperação, foco tático,
  foco físico (pré-temporada) — os 3 atuais continuam como presets.

- Foco individual: um atributo ou uma função por atleta (ex.:
  "Finalização" ou "ponta invertido"): metade do ganho da F2 vai para
  ele.

- Carga (0–100) por atleta: acumula pelas sessões e minutos; acima de 70
  aumenta lesão; condição (0–100%) cai com jogo e treino e sobe com
  descanso (fórmula atual de fadiga por calendário, mais o efeito das
  sessões); ritmo de jogo (0–20) cai sem jogar e sobe com minutos e
  jogos-treino — baixo ritmo reduz Decisões/Compostura efetivos.

- Lesões: probabilidade por minuto e por sessão = base × propensão a
  lesão (oculto F1) × carga × idade × histórico (lesão recente no mesmo
  lugar). Tipos e durações do departamento médico atual. Retorno com
  condição baixa e ritmo baixo.

- Qualidade do treino = estrelas da comissão (F7) × instalações de
  treino (F9): multiplica o efeito das sessões (0,7 a 1,3).

### Save e migração

Por atleta do seu elenco (~30): carga, condição, ritmo, foco (4 bytes) +
histórico de lesões (já existe compacto). Cronograma: 21 slots (1 byte).
migrarFM v5: condição atual mantida; ritmo inicial pelo número de jogos
recentes; foco vazio.

### Interface

Calendário semanal arrastável, presets, relatório semanal (quem
melhorou, carga alta, risco de lesão), ícones de condição/ritmo na
escalação.

### Testes

Carga alta aumenta lesões (estatístico); descanso recupera; ritmo cai
sem jogar; foco concentra evolução; nada muda no mundo nem nos outros
modos; desempenho da semana ≤ 5 ms.

### Pronto quando

Treino semanal com efeito mensurável no desenvolvimento e na partida,
lesões coerentes; CI verde.

### Complementos integrados da versão 2

**F5.1 — Planejamento semanal e individual.** Adicionar pré-temporada,
amistosos, calendário congestionado, três blocos por dia com presets e
delegação. Preparar próximo jogo com/sem bola e rotinas de bola parada;
treino de posição e função, carga personalizada, descanso, ritmo e
minutagem. Planejamento por atleta e grupo, recuperação pós-jogo e
treinos de baixa intensidade quando houver sequência de compromissos.

**F5.2 — Médico e retorno.** Relatório apresenta condição, risco
estimado, lesão, prazo incerto e restrições. Reabilitação gradual,
liberação médica, minutos limitados e risco de recaída; opção de
acelerar retorno dentro de limites de segurança esportiva simulada.
Transportar lesão/fadiga em transferências via F0.1, preservando
identidade e datas. Comissões e instalações entram por interfaces
versionadas (neutras antes de F7/F9).

**F5.3 — Aceitação.** Validar semana com 1/2/3 jogos, treino delegado,
lesão durante transferência, efeito de descanso, retorno de longo prazo,
ganho por foco, adaptação e jogo-treino. Nenhuma sessão produz bônus
automático de vitória; ganhos são nos mecanismos de execução e
desenvolvimento. Preservar sessão do usuário ao recarregar.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F5**

- **Semana em blocos:** 3 blocos por dia de treino (manhã, tarde, extra) com tipos: físico, técnico, tático, bola parada, recuperação, preparação do próximo jogo, descanso [9]. Presets copiáveis por calendário (1 jogo/semana, 2 jogos/semana).
- **Preparação do adversário:** dá bônus pequeno de eficácia (F4) apenas no jogo seguinte; não garante resultado.
- **Retorno de lesão:** fases "liberado com restrição" (minutos máximos) antes de "apto", aproveitando o departamento médico atual.
- **Teste de congestionamento:** 3 jogos em 7 dias com e sem rotação, medindo fadiga e lesões com seed fixa.

## 19. F6 — Vestiário, moral e comunicação

Objetivo. Moral individual com causas visíveis, promessas com prazo,
conversas individuais e em grupo, preleção e intervalo, coletivas com
efeito, hierarquia do elenco (líderes) e grupos sociais.

Por quê. No FM, gerir pessoas é metade do jogo. Hoje existe a
convivência (papel, expectativa de minutos, moral individual simples,
pedidos de saída) e uma moral única do time (t.moral).

Onde.

- Alterar: convivenciaHistoria.js (base de tudo), imprensaHistoria.js,
  sessaoPartidaHistoria.js (preleção/intervalo/gritos), tecnico.js
  (t.moral vira média).

- Novo: src/treinador/fm/moralFM.js, promessasFM.js, hierarquiaFM.js,
  ConversasFM.jsx.

### Como funciona

- Moral individual (péssima, ruim, normal, boa, muito boa, excelente;
  interna 0–100) com lista de causas (minutos × status prometido,
  resultados, desempenho, contrato, conversas, promessas, interesse de
  outros clubes, entrada de concorrente na posição).

- Status no elenco: jogador-chave, titular, rotação, reserva, jovem
  promissor, reserva emergencial (amplia os 3 papéis atuais). Vem do
  contrato e da conversa.

- Promessas com prazo: dar mais minutos, contratar reforço numa posição,
  deixar sair por proposta razoável, renovar, subir para o time
  principal. Cumprida → moral e confiança sobem; quebrada → moral cai,
  influência negativa no grupo, pedido de saída.

- Conversas individuais: elogiar desempenho/treino, criticar, cobrar,
  discutir status, falar sobre interesse de outro clube. Resultado pela
  personalidade (Temperamento, Pressão, Profissionalismo) e pela
  confiança no técnico.

- Preleção e intervalo: tom (calmo, assertivo, apaixonado, agressivo) +
  mensagem (esperar vitória, sem pressão, faça orgulhar…), efeito por
  jogador conforme personalidade e situação; gritos (F4) durante o jogo.

- Coletivas: antes e depois de jogos importantes; respostas alteram
  moral do elenco, relação com a diretoria e com a torcida (F9), e a do
  técnico adversário.

- Hierarquia: influência (líder da equipe, muito influente, influente)
  por Liderança, tempo de clube, idade, status e reputação; capitão e
  vice escolhidos pelo técnico; líderes espalham sua moral.

- Grupos sociais: núcleo, por nacionalidade/idioma, por idade e por
  tempo de clube; atletas isolados ficam com moral mais instável.

- Dinâmica: satisfação geral do grupo com o técnico (ótima a crítica) —
  entra na escada de segurança (F9).

### Save e migração

Por atleta do seu elenco: moral (1 byte), status (1), confiança no
técnico (1), promessas ativas (lista curta com prazo), últimas 8 causas
(já há janela de 8 partidas). Elenco: hierarquia e grupos são derivados
(não salvos). migrarFM v6: moral inicial = moral individual atual;
t.moral passa a ser calculada (compatível).

### Interface

Aba Vestiário/Dinâmica (hierarquia, grupos, satisfação), ficha do atleta
com causas da moral, conversa em diálogo com opções, tela de preleção
antes da partida.

### Testes

Quebrar promessa reduz moral; líder com moral baixa contamina o grupo;
moral afeta compostura no motor (limitado); nenhum efeito fora do
Treinador FM.

### Pronto quando

Moral explicada por causas, promessas e conversas funcionando, preleção
com efeito; CI verde.

### Complementos integrados da versão 2

**F6.1 — Metas e promessas negociadas.** Expandir para metas
mensuráveis: minutos, gols, assistências, nota de treino, nova posição e
desenvolvimento no empréstimo. Prazo, papel, oportunidade, lesão,
participação elegível e recompensa; distinguir meta aspiracional de
promessa vinculante. Não punir por meta tornada impossível por lesão ou
calendário sem revisar a promessa. Registrar resolução única e causa da
moral.

**F6.2 — Relações e acontecimentos.** Líderes, capitão/vice, grupos por
idioma, nacionalidade e tempo de clube; apoio/contestação ao treinador,
perda de titularidade, ambição de jogar competição continental, salário,
premiação, folga, retorno ao país, conflito e reconciliação. Criar
eventos a partir de fatos do save; cooldown e relevância evitam
repetição. Conversas, entrevistas e preleções devem ter efeito limitado
e contextual, não escolhas mágicas de moral.

**F6.3 — Aceitação.** Simular jovem sem minutos, promessa
cumprida/quebrada/revisada, líder insatisfeito, despedida de ídolo,
transferência e empréstimo. Recalcular grupo sem contaminar novo clube
com promessa anterior; preservar histórico pertinente. Testar relação
entre moral e decisão no jogo sem duplicar ajuste de tática e forma.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F6**

- **Promessa como contrato verificável** [4]: `{tipo:'minutos'|'gols'|'assistencias'|'posicao'|'emprestimo'|'renovacao', alvo, prazo, criadaEm, estado:'ativa'|'cumprida'|'quebrada'|'suspensa', motivoSuspensao}`. Lesão longa suspende a promessa automaticamente — o atleta não cobra o impossível.
- **Explicação da moral:** a ficha mostra as 3 maiores causas da moral atual (ex.: "+ titular nos últimos jogos", "− promessa quebrada") a partir do registro de eventos, sem texto inventado.
- **Grupos e líderes** [10]: grupos formados por idade, nacionalidade e tempo de clube; líder = maior influência (personalidade + tempo + status). Decisão contra o líder afeta o grupo dele.

## 20. F7 — Comissão técnica, delegação e observação

Objetivo. Staff com atributos (como o FM), mercado de staff,
responsabilidades delegáveis com conselhos filtrados pelo julgamento de
quem aconselha; olheiros com região, custo e relatórios; névoa de
atributos para atletas de fora até serem observados.

Por quê. Hoje há 3 cargos de bônus fixo e uma comissão nominal; o
scouting tem créditos e faixas, mas não há conhecimento acumulado por
atleta.

Onde.

- Alterar: comissaoTecnico.js, comissaoNominalHistoria.js,
  comissaoIAHistoria.js, delegacaoHistoria.js, scoutingHistoria.js,
  contratoScoutingHistoria.js, ScoutingHistoria.jsx.

- Novo: src/treinador/fm/staffFM.js, conhecimentoFM.js, StaffFM.jsx.

### Como funciona

- Cargos: auxiliar técnico, treinadores (ataque, defesa, físico,
  goleiros, base), preparador físico, fisioterapeuta, médico, olheiros
  (até N por orçamento), chefe de scouting, analista de desempenho,
  diretor da base.

- Atributos de staff (1–20): Treino (Ataque, Defesa, Físico, Goleiros,
  Mental, Tático, Técnico, Trabalho com jovens); Conhecimento (Avaliar
  habilidade, Avaliar potencial, Conhecimento tático); Médico
  (Fisioterapia, Ciência esportiva); Mental (Adaptabilidade,
  Determinação, Disciplina, Gestão de pessoas, Motivação). Gerados para
  ex-jogadores (F2) e para o cadastro de técnicos IA.

- Estrelas de treino por categoria = média dos atributos dos treinadores
  responsáveis, multiplicam a qualidade do treino (F5).

- Delegação: treino, preleção em jogos menores, coletivas, amistosos,
  renovações da base, negociações de saída — cada uma com o responsável
  e um conselho cuja qualidade depende do Julgamento.

- Conhecimento por atleta (0–100%): começa pelo nível de conhecimento da
  região/liga do olheiro e da sua; sobe com observação (relatórios),
  jogos contra e tempo; atributos aparecem como faixas que estreitam com
  o conhecimento (ex.: 30% → faixa de 6 pontos; 100% → valor exato).

- Relatórios: nota de habilidade e de potencial em estrelas (erro
  conforme Avaliar habilidade/potencial do olheiro), prós e contras,
  recomendação (contratar, observar mais, não vale).

- Limites: conhecimento guardado só para quem foi observado (limite de
  ~400 atletas, descartando os mais antigos), para não inchar o save.

### Save e migração

Staff contratado (~15 pessoas × atributos 18 bytes); conhecimento: {id:
%} até 400 entradas (~2,4 KB). migrarFM v7: cargos atuais viram staff
com atributos equivalentes (auxiliar 12–14…); créditos de scouting
atuais convertidos em conhecimento inicial.

### Interface

Aba Staff (lista, atributos, contratos, responsabilidades), mercado de
staff, aba Scouting com mapa de regiões, relatórios em cartões, faixas
nos atributos da ficha.

### Testes

Qualidade de treino segue as estrelas; olheiro ruim erra mais
(estatístico); névoa some com 100%; limite de conhecimento respeitado;
save dentro do limite.

### Pronto quando

Staff com atributos influenciando treino e relatórios, névoa
funcionando; CI verde.

### Complementos integrados da versão 2

**F7.1 — Comissão e carreira de profissionais.** Adicionar diretor
esportivo, analista de adversários, analista de desempenho, especialista
em bolas paradas, diretor de base, preparador, médico, fisioterapeuta e
treinador de goleiros. Cadastro único de profissionais, contratos,
salários, funções, reputação, histórico e disponibilidade. Comissão
pessoal pode acompanhar o treinador, mediante interesse e liberação
contratual; não teleportar profissionais nem duplicar vínculo.

**F7.2 — Scouting por missões.** Missões contínuas por região, idade,
função com/sem bola, atributos, orçamento, salário, tipo de negócio,
prioridade e prazo. Relatórios graduais com faixa de habilidade e
potencial, confiança, recomendação, pontos fortes/fracos, encaixe tático
e alternativas quase compatíveis. Lista de monitoramento, comparação de
até quatro, alertas contratuais e delegação com mandato financeiro. O
conhecimento da IA também é limitado; não expor atributos ocultos ou
potencial exato indevidamente.

**F7.3 — Aceitação.** Testar recrutamento com olheiros de capacidades
distintas, expiração/revisão de relatório, custo/folha da comissão,
vínculo único, saída do técnico, orçamento delegado e preservação dos
alvos favoritos. Integrar relatório do adversário à preparação F5 e
análise F14; reutilizar pesquisa global atual.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F7**

- **Missão de observação** [3]: `{funcao, atributosMinimos:{…}, idadeMax, regiao, tipoNegocio, custoMax, prioridade, observador, inicio}`. O observador entrega relatórios gradualmente; cada relatório tem `conhecimento` 0–100 e faixa de erro nos atributos que encolhe com o conhecimento.
- **Lista "recomendados" e "quase lá":** quase lá = falta um critério, mostrado com o critério que falhou.
- **Cargos novos** [8,11]: diretor esportivo, analista de desempenho, treinador de bola parada — cada um com 3–5 atributos que entram em regras específicas (ex.: analista melhora a preparação de F5).
- **Comissão pessoal:** contratos de staff com cláusula "acompanha o treinador", usada em F11.

## 21. F8 — Mercado e IA de transferências

Objetivo. Negociações completas (cláusulas, parcelas, bônus,
empresários, prazo final da janela), pedidos de saída ligados à moral, e
uma IA que contrata pelo que falta no elenco por função e atributos,
avaliando sempre o pacote total do negócio.

Por quê. O mercado atual já é sólido (compra, venda, empréstimo com
opção, inscrições, central, IA por posição e folha), mas negocia só
valor e salário, e a IA escolhe pelo OVR.

Onde.

- Alterar: mercadoTecnico.js, centralTransferencias.js,
  planejamentoElencosIA.js, contratosIA_V2.js, emprestimoHistoria.js,
  janelaRecrutamentoHistoria.js, inscricoesMercadoHistoria.js, lib.js
  (IA do mundo).

- Novo: src/treinador/fm/negociacaoFM.js, clausulasFM.js,
  empresariosFM.js, iaRecrutamentoFM.js.

### Como funciona

- Dois valores: valor de transferência (pedido pelo clube) e valor do
  contrato (salário × anos + luvas + bônus). O clube vendedor pede mais
  a rivais, a clubes ricos e quando o atleta é essencial ou tem contrato
  longo.

- Cláusulas de transferência: parcelas (até 3 anos), bônus por
  jogos/gols/títulos, percentual de revenda, opção de recompra, cláusula
  de rebaixamento, empréstimo com opção ou obrigação de compra,
  contribuição salarial no empréstimo.

- Cláusulas de contrato: multa rescisória (geral, para clubes
  estrangeiros, para clubes maiores), aumento anual, bônus de
  assinatura, bônus por gol/jogo/clean sheet, cláusula de minutos
  (ligada ao status da F6), opção de extensão.

- Empresários: cada atleta tem um empresário (agência do cadastro,
  determinística) com traços (ganancioso, cooperativo, influente) que
  puxam a comissão e o salário pedido.

- Pacote total: a decisão (sua e da IA) compara custo total em 3 anos
  (taxa + salários + bônus prováveis + comissão) com o orçamento e a
  folha — evita a brecha de "taxa baixa e salário absurdo".

- Prazo final (Dia D): últimos dias da janela com mais propostas e
  decisões rápidas; negócios em aberto caem quando a janela fecha.

- IA de recrutamento: cada clube calcula lacunas por função (pela tática
  da identidade do técnico, F4) e procura atletas com adequação alta
  dentro do orçamento, idade-alvo (perfil institucional) e conhecimento
  (a IA também tem névoa: escolhe pelo que "sabe", com erro).

- Pedidos de saída: ligados à moral (F6), ao status, à ambição e ao
  interesse de clubes maiores; o atleta pode forçar a saída se a
  promessa foi quebrada.

### Save e migração

Cláusulas, bônus e obrigações financeiras ficam nos contratos/negócios
de todos os clubes afetados até liquidação; empresário derivado do ID
quando possível. Negociações em andamento têm estado e expiração de
janela. migrarFM v8: contratos atuais viram contratos FM sem inventar
cláusulas.

### Interface

Tela de negociação em etapas (proposta ao clube → termos pessoais com o
empresário), contra-propostas, histórico do negócio, painel do Dia D,
ficha com cláusulas do contrato.

### Testes

IA contrata por lacuna de função (cenários fixos); pacote total impede
contratos absurdos; parcelas e bônus debitados nas datas certas; mercado
mundial mantém volume e distribuição de transferências (comparação com a
linha de base, ±15%).

### Pronto quando

Negociações com cláusulas e empresários, IA por função, Dia D, sem
quebrar finanças; CI verde.

### Complementos integrados da versão 2

**F8.1 — Central de necessidades e oportunidades.** Inspirado no
TransferRoom (FM26): cada clube publica necessidade esportiva por
função, idade, nível, prazo, faixa de taxa e salário, tipo de negócio e
urgência. Atualizar após venda, lesão longa, aposentadoria, mudança
tática ou contratação. O usuário pode oferecer atleta compatível,
acompanhar sondagens e receber propostas concorrentes. Interesse não é
oferta formal; apenas oferta com reserva e condições verificáveis
aparece como negociável.

**F8.2 — Planejamento de três temporadas.** Reaproveitar
planejamentoElencoHistoria e busca mundial. Projetar temporada atual +
duas seguintes por posição/função, idade, contrato, empréstimo, base,
aposentadoria provável, orçamento e tática. Cenários hipotéticos de
compra/venda não alteram o mundo; alertas explicam lacunas sem vetar
transferências. IA usa a mesma lógica, com políticas de clube formador,
vendedor, elite, endividado, recém-promovido, tradicional ou ambicioso.

**F8.3 — Negociação e vida do negócio.** Lista persistente de
transferência/empréstimo, preço pedido livre, oferecimento direcionado,
empresário e intermediário com comissão explícita, motivo de falta de
ofertas, sondagem, propostas espontâneas ao longo da janela, leilão e
contraproposta livre. Fluxo: sondagem → proposta ao clube → aceite →
termos pessoais → inspeção médica/inscrição → conclusão, recusa ou
expiração. Permitir trocas de jogadores, pré-contrato, cláusulas, bônus,
parcelas e opção/obrigação; considerar desejo de jogar, projeto, idioma
e salário. Nenhuma compra garantida.

**F8.4 — Integridade financeira global.** F0.1 é fundação; ampliar
reserva canônica para todos os clubes, inclusive IA↔IA, não apenas
ofertas do usuário. Separar caixa, orçamento autorizado, folha,
obrigações futuras, comissão e reserva. Identidade do negócio e
idempotência; reservar compromisso parcelado por vencimento, validar
termos e liberar reserva por rejeição, expiração ou fechamento.
Obrigações permanecem no clube após troca de treinador; nunca guardar
parcelas apenas no clube controlado. Não duplicar taxa, receita, luvas
ou salário. Dia D agrupa ofertas por atleta e apresenta prazos; usar
horários do calendário simulado.

**F8.5 — Inscrição e mobilidade.** Eliminar o limite universal de 30
após modelar regulamento por competição (tamanho do elenco contratado ≠
lista de inscritos); titular essencial pode ser negociado mediante
decisão do vendedor e atleta. Não bloquear venda por posição; usar
alerta, planejamento e consequências F0.1. Conciliar lesões, fadiga,
cartões e regras de elegibilidade; não inventar autorização de
inscrição. Tratar calendário fiscal e mudanças internacionais. Validação
cruzada com mercado, finanças, histórico, tabela de inscritos,
competições e saves.

**F8.6 — Testes.** Cenários de orçamento zero, folha zero, ofertas
simultâneas, contra-oferta, parcela futura insuficiente, recarga durante
negociação, transferência internacional, empréstimo 50/100%,
pré-contrato, troca, rescisão, comissão, rejeição pelo atleta, janela
fechada, clube lotado e venda do último atleta. Testar ID único,
débito=crédito da taxa (com despesas separadas), sem dispensas
artificiais, sem duplicação de reserva e sem movimentação em falha.
Comparar distribuição de volume e valores após 30/45 temporadas.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F8**

- **Necessidade publicada** [2]: `{clube, funcaoComBola, funcaoSemBola, idade:[min,max], tipo:'compra'|'emprestimo'|'livre', verbaMax, salarioMax, expira}`. Outros clubes (IA) respondem oferecendo atletas que atendem; o usuário vê o "mercado de necessidades" e pode oferecer os seus.
- **Oferecer atleta ao mercado** [12]: valor pedido + intermediário opcional com comissão (% do negócio) e prazo; a IA só responde com proposta formal se tiver lastro (F0.1-A).
- **Planejador de elenco 3 temporadas** [1]: grade por posição × temporada com contratos que vencem, idade e jovens da base; alvos hipotéticos não mexem em moral nem no elenco real.
- **Prazo final (deadline day):** propostas e respostas mais rápidas nos últimos dias da janela; alertas agrupados por atleta.
- **Inscrição × contrato:** com `limiteElenco()` por competição, o 30 universal sai.

## 22. F9 — Clube, diretoria, torcida e instalações

Objetivo. Visão do clube em partes com níveis de obrigação, confiança
por área (notas A+ a F), escada de segurança no cargo, pedidos à
diretoria, tipos de dono, torcida em grupos e instalações 1–10 que mexem
no treino e na base.

Por quê. Hoje há metas por tamanho do clube, pacto com a diretoria,
perfil institucional, finanças v2 e notas 0–100 de diretoria e torcida —
funciona, mas não explica por que você seria demitido nem deixa
negociar.

Onde.

- Alterar: exigenciasTecnico.js (metas → visão), perfilInstitucional.js
  (base dos tipos de dono e da visão), financasClubesV2.js (orçamentos),
  tecnico.js (risco de demissão), FinancasClubeV2.jsx.

- Novo: src/treinador/fm/visaoClubeFM.js, confiancaFM.js,
  instalacoesFM.js, torcidaFM.js, ClubeFM.jsx.

### Como funciona

- Visão do clube (gerada pelo perfil institucional e pelo tamanho):
  objetivos de curto prazo (competição na temporada), médio prazo (5
  anos: subir, estabilizar, ganhar a liga) e cultura (jogar ofensivo,
  usar jovens da base, contratar jovens para revender, manter as
  finanças). Cada um com nível: obrigatório, importante, desejável.

- Confiança por área, com nota de A+ a F: resultados da liga, copas,
  contratações, finanças, estilo de jogo, desenvolvimento de jovens,
  relação com a torcida, vestiário (F6). Média → confiança geral.

- Escada de segurança: muito segura → segura → estável → insegura →
  muito insegura → demissão; cada degrau tem gatilhos (sequências de
  derrotas, objetivo obrigatório falhando, coletivas ruins). Reunião com
  a diretoria antes da demissão (já existe a reunião de emergência).

- Pedidos à diretoria: mais orçamento, melhorar instalações, filiar
  clube (parcerias de empréstimo), contratar staff, mudar o objetivo —
  aceita conforme confiança, caixa e tipo de dono.

- Tipos de dono: benfeitor, investidor, associativo (sócios), empresário
  (lucro), estatal — mudam paciência, orçamento e reação a pedidos.

- Torcida em grupos (fanáticos, tradicionais, casuais, modernos, de
  longe): cada grupo valoriza coisas diferentes (vencer clássicos,
  jovens da casa, contratações de impacto, estilo); a nota da torcida
  entra na confiança.

- Instalações (1–10): treino, base (instalações e recrutamento), estádio
  (capacidade e receita). Mexem na qualidade de treino (F5), no PA dos
  jovens (F2) e nas finanças; melhoram por pedido e levam meses/anos.

### Save e migração

Visão e nível por clube derivados (0 bytes); confiança do seu clube por
área (8 bytes); instalações por clube: derivadas do perfil e força,
salvas só quando mudam (lista curta); pedidos em andamento. migrarFM v9:
notas atuais de diretoria/torcida viram confiança inicial; pacto atual
vira o objetivo de curto prazo.

### Interface

Aba Clube: visão, confiança com notas por área e explicação, escada de
segurança, dono, torcida, instalações e pedidos.

### Testes

Demissão sempre precedida de degraus; objetivo obrigatório pesa mais;
instalações alteram treino/base na direção certa; clubes da IA demitem
técnicos com a mesma régua.

### Pronto quando

Você sabe exatamente por que está seguro ou ameaçado e pode negociar com
a diretoria; CI verde.

### Complementos integrados da versão 2

**F9.1 — Economia institucional.** Separar caixa e orçamento autorizado;
ledger por clube com receitas de TV, bilheteria, patrocínio, premiações,
produtos e transferências; folha, comissão, manutenção, dívida, juros,
amortização, obras e custos de aquisição. Projeções de 12 meses e anos
futuros incluem parcelas, salário, cláusulas contingentes e cenário de
promoção/rebaixamento. Sem criação artificial de recursos; eventuais
créditos seguem regra explícita e dívida registrada. Regras de
sustentabilidade por competição somente quando modeladas e documentadas.

**F9.2 — Estrutura e identidade.** Estádio, CT, academia, recrutamento,
médico; obras com custo, prazo, capacidade e impacto real. Parcerias de
empréstimo e desenvolvimento, mudança de presidente/proprietário,
políticas de contratação e objetivos plurianuais. A IA continua
administrando depois que o usuário sai; clubes podem ascender, declinar
ou entrar em crise conforme os resultados e finanças, sem prender força
à base inicial.

**F9.3 — Diretoria e torcida.** Separar confiança por resultados,
estilo, jovens, finanças, mercado e vestiário, preservando rigor
proporcional ao tamanho do clube. Reunião, pedido, recusa fundamentada,
prazo e decisões de segurança no cargo. Risco de demissão por má gestão,
W.O. e crises, sem demissão arbitrária por um único evento. Exceções de
conquistas e metas preservadas conforme regras atuais. Punições
adicionais só quando expressamente previstas.

**F9.4 — Aceitação.** Testar projeção versus realizado, saldo
antes/depois, parcelas após troca de clube, rebaixamento, investimento
com obra em curso, diretoria negativa, dívida, grupos de torcida e uso
da base. Comparar equilíbrio dos clubes em 30/45 temporadas; proibir
saldo negativo por proposta inválida, mas permitir déficit operacional
devidamente registrado.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F9**

- **Projeção de 12 meses** [1,14]: receitas por fonte, folha, parcelas a pagar e a receber, saldo previsto mês a mês, lido do ledger de F0.1-A (mesma fonte, sem cálculo paralelo).
- **Orçamento negativo:** a diretoria envia aviso; após prazo, pode autorizar venda de atletas acima de um valor — regra explícita e avisada antes.
- **Regras de custo de elenco** por competição (ex.: teto de folha em % da receita) só onde o regulamento existir no jogo; sem punição inventada.

## 23. F10 — Portal do treinador e interface final

Objetivo. Unificar tudo numa experiência FM: caixa de entrada com
mensagens que pedem ação e travam o avanço quando obrigatórias, botão
Continuar com ritmos de avanço, histórico de navegação (voltar/avançar),
tabelas configuráveis e atalhos.

Por quê. Cada fase entrega sua parte da interface; a F10 consolida para
o jogo fluir sem procurar decisões em várias abas.

Onde.

- Alterar: CentroTreinador.jsx, CentralDecisoesHistoria.jsx,
  centralDecisoesHistoria.js, feedHistoria.js, CarreiraTecnico.jsx.

- Novo: src/treinador/fm/portalFM.js, CaixaEntradaFM.jsx,
  navegacaoFM.js, TabelaConfiguravelFM.jsx.

### Como funciona

- Caixa de entrada: mensagens geradas pelos sistemas (lesão, relatório
  de olheiro, proposta, pedido de conversa, reunião da diretoria, fim de
  prazo de promessa, peneira, relatório mensal de desenvolvimento,
  convite de seleção). Prioridade e categoria. Algumas exigem resposta e
  bloqueiam o Continuar.

- Continuar: avança até o próximo compromisso ou pendência; ritmo
  configurável (parar em todo dia, só em jogos, só em decisões
  importantes) e opção de delegar o que não for decidido.

- Navegação: todo nome é link (já existe), voltar/avançar entre telas
  com histórico, busca global.

- Tabelas configuráveis: escolher colunas no elenco, no mercado e no
  scouting (atributos, condição, moral, contrato, valor), salvar visões.

- Celular primeiro: barra inferior, gestos, tabelas roláveis com
  primeira coluna fixa.

### Save e migração

Mensagens não lidas e pendências (lista curta, podada por idade);
preferências de ritmo e de colunas. migrarFM v10: pendências atuais da
central de decisões viram mensagens.

### Testes

Pendência obrigatória bloqueia o Continuar; ritmo respeitado;
acessibilidade (teclado, leitores de tela); specs em 390 e 1366 px sem
rolagem horizontal.

### Pronto quando

Uma temporada inteira jogável só pelo Portal e Continuar, sem precisar
procurar abas; CI verde.

### Complementos integrados da versão 2

**F10.1 — Portal antecipado.** Iniciar esqueleto na F0.1/F1, consolidar
em F10. Reaproveitar CentralDecisoesHistoria e feed; caixa de entrada
com prioridade, categoria, ID, origem, prazo, estado lido/pendente e
ação. Agrupar propostas do mesmo atleta e notícias repetidas. Apenas
decisão obrigatória bloqueia Continuar; opcional pode ser delegada ou
vista depois. Mostrar próximo compromisso e resumo do clube.

**F10.2 — Ritmos e acessibilidade.** Simplificado, equilibrado, completo
e personalizado são configurações do Treinador História, não modos
separados nem substitutos do Express. Definir interrupções por jogo,
janela, proposta, notícia, promessa, lesão, contrato e reunião. Resumo
de ações automáticas com justificativa. Barra inferior móvel, navegação
desktop, busca global, voltar/avançar, favoritos, tabelas configuráveis,
primeira coluna fixa quando apropriado, foco de teclado, contraste,
redução de movimento.

**F10.3 — Critérios.** Jogar temporada completa por Continuar sem buscar
pendência escondida; decisão obrigatória pausa uma única vez, delegada
não repete, retomada mantém contexto, grupo de ofertas permite comparar
e recusar/aceitar sem perder filtros. Medir tempo de abertura, scroll,
carga inicial e interação em desktop, celular físico e 390/1366 px. Não
bloquear usuário com modais de informação facultativa.

Estado da expansão: planejada; exige implementação, testes, CI e
homologação. As funções existentes citadas no capítulo são a linha de
base, não entregas novas.

**Aprimoramento V3 — F10**

- **Caixa de entrada agrupada** [15]: uma conversa por assunto (atleta, negociação, lesão) com as ações dentro dela.
- **Avançar até a próxima decisão obrigatória:** só param o tempo itens com `obrigatoria:true` (proposta com prazo, escalação de jogo, renovação vencendo); o resto entra no resumo.
- **Busca global e favoritos** começam junto com F1 (ficha FM já tem navegação por entidade).
- **Acessibilidade:** teclado e contraste testados com Playwright em 390 e 1366 px a cada fase.

## 24. F11 — Carreira profissional do treinador

ESTADO: PLANEJADO • nova expansão da versão 2

**Objetivo.** Gestão da própria carreira, sem reduzir prestígio a um OVR
único.

**Dependências.** F6, F7, F9; interfaces F10.

**Onde implementar.** mercadoTecnico.js, mercadoTecnicosIA.js,
exigenciasTecnico.js, tecnico.js, SituacaoProfissionalHistoria.jsx,
CentralTecnicosIA.jsx; novos carreiraProfissionalFM.js, licencasFM.js e
contratosTecnicosFM.js (nomes propostos).

### Sequência de execução e regras de negócio

**F11.1 Licenças e especialização.** Criar trajetória de licenças e
cursos, especialização em tática, gestão, jovens, mídia e preparação.
Experiência e ex-carreira de atleta influenciam elegibilidade inicial,
não garantem elite. Cursos custam tempo/recursos e podem acontecer no
desemprego; efeitos limitados, explicáveis e auditáveis.

**F11.2 Mercado profissional.** Vagas reais da IA, busca ativa,
entrevistas e apresentação de projeto, empresário, interesse,
concorrência, reputação por país/continente, títulos e mérito
contextual. Promoção de divisão e conquistas valorizam oportunidades
proporcionais. Campeão da França não deve receber somente propostas de
segunda divisão brasileira sem motivo plausível. Manter desemprego e
possibilidade de esperar vaga.

**F11.3 Contratos e legado.** Salário, duração, bônus, multa, rescisão,
demissão, renovação, término e convite à seleção. Comissão pessoal
acompanha apenas com consentimento e contrato. Perfil público com
currículo, especialidades, reputação e ranking histórico; OVR técnico se
necessário permanece interno. Preservar teto de 85 anos e aposentadoria
voluntária.

**Save e migração.** Contrato e ID do técnico persistem em cadastro
mundial; histórico de emprego e partidas por ID, sem criar nova pessoa
na mudança de clube. Migração preserva passagens, conquistas, reputação
e idade.

**Interface.** Central de vagas, perfil profissional, entrevista,
negociação, comissão pessoal e linha do tempo.

**IA.** IA usa vagas e critérios análogos; clubes não criam cargos
ocupados nem demitem para acomodar usuário sem motivo.

### Testes, medição e definição de pronto

Teste de acesso, campeão continental, desemprego, candidatura, contrato,
mudança, vínculo único, demissão, aposentadoria e recarga. Medir
distribuição de propostas e tempo de consulta. Pronto quando ofertas
proporcionais, contratos e histórico consistentes; CI e homologação.

Riscos: crescimento do save, dados incompletos, duplicação de lógica e
regressões entre modos. Mitigação: contratos versionados, testes de
invariantes, benchmark F0.2, flag de ativação e portões de homologação.
Fora do escopo: alterações não aprovadas nos modos protegidos.

**Aprimoramento V3 — F11**

- **Reputação por região** (0–100 por confederação) e **currículo** gerado do histórico real (passagens, títulos, % de vitórias). Entrevista: perguntas sobre metas do perfil institucional; respostas mudam as expectativas no contrato.
- **Multa rescisória** paga pelo clube contratante ao clube atual, lançada no ledger.

## 25. F12 — Seleções nacionais

ESTADO: PLANEJADO • nova expansão da versão 2

**Objetivo.** Gestão internacional completa vinculada ao universo
existente.

**Dependências.** F1, F3, F4, F7, F11; F10.

**Onde implementar.** selecoesTecnico.js, selecoesAtletas.js,
copasCarreiraTecnico.js, calendarioCopas.js, tecnico.js; novos
convocacaoFM.js e selecoesFM.jsx (propostos).

### Sequência de execução e regras de negócio

**F12.1 Elegibilidade e convocação.** Lista de observação, elegibilidade
por nacionalidade e regras de representação, dupla nacionalidade, lista
preliminar, convocação definitiva 23/26 ou número regulamentar,
suplentes por lesão e papel. Seleção por forma, minutos em clubes,
idade, atributos, função e relação com o treinador; não convocar
aposentado ou inelegível.

**F12.2 Ciclo competitivo.** Amistosos, eliminatórias por confederação,
continentais, Copa do Mundo e, futuramente, olímpica/base quando
cadastradas. Calendário e regulamentos versionados por edição; verificar
formato real antes de alterar (incluindo Copa de 48); evitar duplicar
competição. Ranking dinâmico, renovação geracional e preparação curta
com treino e tática.

**F12.3 Vínculo e histórico.** Manter vínculo exclusivo clube/seleção
atual como padrão. Acúmulo excepcional é decisão de design pendente, só
com autorização dos empregadores e calendário viável. Registrar
convocações, jogos, minutos e conquistas comprovadas; desempate e título
vinculados à edição e atleta participante.

**Save e migração.** Cadastro por ID de país e atleta; listas por
edição/data, regulamento, histórico e vínculos. Não reescrever
convocações antigas.

**Interface.** Centro de seleção, observação, lista
preliminar/definitiva, calendário, histórico, objetivos da federação.

**IA.** IA convoca com mesmos critérios de elegibilidade e adequação;
atualização de geração sem favorecer o usuário.

### Testes, medição e definição de pronto

Testar dupla nacionalidade, lesão, substituição, limites, formato por
edição, transição clube/seleção, classificação, pênaltis e títulos; sem
conflito de agenda ou duplicidade.

Riscos: crescimento do save, dados incompletos, duplicação de lógica e
regressões entre modos. Mitigação: contratos versionados, testes de
invariantes, benchmark F0.2, flag de ativação e portões de homologação.
Fora do escopo: alterações não aprovadas nos modos protegidos.

**Aprimoramento V3 — F12**

- **Calendário FIFA** como datas reservadas no calendário de clubes; atletas convocados ficam indisponíveis para o clube nessas datas (lesão na seleção volta ao clube).
- **Lista prévia → final** com prazos e limite de atletas por torneio guardados no regulamento; a seleção usa a mesma `resolverEscalacao()` e as mesmas regras de troca (incluindo a extra na prorrogação, já existente).
- O código atual já tem `selecoesTecnico.js` e `selecoesDinamicasV2.js`: evoluir esses arquivos, não criar outro sistema.

## 26. F13 — Mundo vivo e IA institucional

ESTADO: PLANEJADO • nova expansão da versão 2

**Objetivo.** Universo autônomo com clubes, ligas, técnicos e atletas
que evoluem ao longo de décadas.

**Dependências.** F2, F3, F8, F9, F11, F12.

**Onde implementar.** mundoVivo.js, agendaUniversoHistoria.js,
feedHistoria.js, lib.js, planejamentoElencosIA.js,
perfilInstitucional.js, financasClubesV2.js; novos reputacaoMundoFM.js e
ciclosClubesFM.js (propostos).

### Sequência de execução e regras de negócio

**F13.1 Reputação e ciclos.** Calcular reputação de clube e liga por
resultados recentes e históricos, desempenho continental, qualidade e
formação, receitas e estabilidade; memória de longo prazo com
decaimento. Coeficiente continental e ranking versionados; evitar
circularidade (reputação→dinheiro→força→reputação) por tetos, atraso e
choques moderados.

**F13.2 IA autônoma.** Perfil institucional evolui com dono, gestão,
dívida, promoção, rebaixamento e títulos. Recrutamento por lacunas,
orçamento, função e desenvolvimento, comissão e troca de técnico por
mérito. Permitir ascensão de clube pequeno, declínio de gigante e
gerações nacionais fortes somente como consequência de sistemas.
Contratações não obrigatórias, liberdade de saída com contingência F0.1.

**F13.3 Notícias e continuidade.** Feed causal por eventos: crise,
sequência, jovem revelado, recorde, transferência, título, técnico
campeão. Gravar referência ao ID e edição; não criar manchete sem fato.
História continua quando usuário troca de clube; níveis de detalhe e
cache por liga, sem recalcular todo o universo ao abrir ficha.

**Save e migração.** Armazenar eventos canônicos e agregados anuais por
entidade, deltas de reputação e situação financeira. Arquivar por
temporada, compactar e carregar sob demanda.

**Interface.** Central mundial, rankings de clubes/ligas, notícias
filtráveis, visão de evolução econômica e esportiva, páginas de
dirigentes e treinadores.

**IA.** IA compartilha regras de mercado, escalação, finanças e
competições. Nenhum clube recebe dinheiro ou atletas artificiais para
impedir crise.

### Testes, medição e definição de pronto

Simular 30/45 anos com várias seeds; verificar ausência de concentração
absurda, insolvência persistente artificial, duplicação de ID, elencos
fantasma e inconsistência de ranking; benchmark móvel.

Riscos: crescimento do save, dados incompletos, duplicação de lógica e
regressões entre modos. Mitigação: contratos versionados, testes de
invariantes, benchmark F0.2, flag de ativação e portões de homologação.
Fora do escopo: alterações não aprovadas nos modos protegidos.

**Aprimoramento V3 — F13**

- **Notícias por fase da temporada** (pré-temporada, janela, reta final, premiação) geradas só a partir de fatos do save.
- **Treinadores da IA** com carreira, demissão e contratação pelas mesmas regras de F11.
- **Ranking de ligas/clubes** calculado dos resultados continentais reais do save, por temporadas (janela de 5 anos — hipótese).

## 27. F14 — Centro de estatísticas avançadas

ESTADO: PLANEJADO • nova expansão da versão 2

**Objetivo.** Transformar eventos em análise utilizável para decisão
esportiva.

**Dependências.** F3, F4, F7, F13.

**Onde implementar.** estatisticasMundo.js, fichaJogadorFM.js,
finalizacoesHistoria.js, SumulaLiga.jsx, PainelPartidaHistoria.jsx;
novos metricasFM.js e CentroAnaliseFM.jsx (propostos).

### Sequência de execução e regras de negócio

**F14.1 Dicionário de métricas.** Definir xG, xA, passes
progressivos/chave, PPDA (passes adversários por ação defensiva em zona
definida), duelos, defesas, gols evitados, ações por 90, posse,
recuperações e grandes chances. Explicitar unidade, denominador,
cobertura e versão. xA usa qualidade da chance criada por passe, não
valor arbitrário. Não calcular métrica se eventos necessários ausentes.

**F14.2 Visualização.** Mapa de finalizações com localização/xG e
resultado, rede de passes com volume, mapa de calor, zonas de pressão,
comparação tática, desempenho por jogador e clube. Filtros por
temporada, competição, posição, minutos mínimos, mando e intervalo.
Comparar até quatro jogadores de mesma função e contexto, com amostra
exibida.

**F14.3 Aplicação.** Relatórios de adversário e auxiliar com tendências
baseadas nos eventos, diagnóstico de desempenho versus xG, oportunidades
de mercado por perfil e análise pós-jogo. Nenhuma sugestão usa
estatística inventada. Estender ficha atual, não criar histórico
paralelo.

**Save e migração.** Eventos recentes detalhados, agregados históricos
por atleta/competição/temporada e metadados de cobertura. Não duplicar
súmula e eventos; cache invalidado na gravação.

**Interface.** Centro de análise, gráficos, mini-campos, tabelas e
comparações desktop/mobile; dados ausentes exibidos como —.

**IA.** IA usa métricas disponíveis e incerteza, sem acessar informação
que não observou.

### Testes, medição e definição de pronto

Teste de agregação a partir de fixture conhecida, denominador zero,
minutos parciais, W.O. sem estatística, recarga, filtros e desempenho.
Somatórios conciliam com placares e súmulas.

Riscos: crescimento do save, dados incompletos, duplicação de lógica e
regressões entre modos. Mitigação: contratos versionados, testes de
invariantes, benchmark F0.2, flag de ativação e portões de homologação.
Fora do escopo: alterações não aprovadas nos modos protegidos.

**Aprimoramento V3 — F14**

- Cada métrica tem ficha: nome, fórmula, eventos de F3 usados e motor mínimo. Sem os eventos, a métrica aparece como "indisponível neste motor" — nunca estimada.
- Primeiras métricas viáveis já com o motor atual: finalizações, xG por finalização, gols, cartões, minutos, notas. Mapas de passe/calor só com F3.

## 28. F15 — História, recordes e legado

ESTADO: PLANEJADO • nova expansão da versão 2

**Objetivo.** Preservar e enriquecer o acervo de todo o universo, não
apenas do atleta do usuário.

**Dependências.** F11, F12, F13, F14.

**Onde implementar.** historicoConquistas.js, historicoJogadorMundo.js,
historiaFutebol.js, fichaJogadorFM.js, museu.js, leituraMuseu.js; novos
rankingsHistoricosFM.js e recordesFM.js (propostos).

### Sequência de execução e regras de negócio

**F15.1 Registros e rankings.** Recordes por clube, seleção, liga e
competição: gols, assistências, defesas, jogos, invencibilidade,
títulos, maiores transferências, jovens revelados e confrontos. Ranking
de jogadores e técnicos com metodologia transparente (mérito,
longevidade, qualidade da competição e contribuição), período e
desempate. Não confundir nota de ranking com fato.

**F15.2 Gerações e dinastias.** Seleções históricas por clube, país e
década, respeitando posições e minutos; dinastias por ciclos de títulos
documentados. Histórico entre treinadores, rivais e ex-jogadores que
viraram profissionais. Comparação entre gerações exibe contexto e
cobertura, sem somar estatísticas de períodos não registrados.

**F15.3 Museu e consulta.** Museus pessoais separados de jogador e
treinador, museu de clube, galerias de taças, camisas, campanhas,
prêmios top 3 e histórico de transferências. Nomes linkáveis por ID;
nenhum troféu por mera associação ao campeão. Permitir consulta após
aposentadoria, inclusive clube antigo e atleta retirado.

**Save e migração.** Agregados de conquistas com evidência de
participação, chave única edição/atleta/clube/tipo; histórico preservado
em arquivo segmentado. Campos ausentes não preenchidos retroativamente.

**Interface.** Galerias, tabelas de recordes, filtros por época, fichas
e comparação, museu responsivo.

**IA.** IA e usuário recebem conquistas pelo mesmo critério de registro;
não atribuir a sucessor de técnico campeão.

### Testes, medição e definição de pronto

Teste de atleta transferido/aposentado, homônimo, título de seleção,
W.O., duplicação de temporada, recorde quebrado, recarga 45 anos e
acervo legado. Consultas sob demanda.

Riscos: crescimento do save, dados incompletos, duplicação de lógica e
regressões entre modos. Mitigação: contratos versionados, testes de
invariantes, benchmark F0.2, flag de ativação e portões de homologação.
Fora do escopo: alterações não aprovadas nos modos protegidos.

**Aprimoramento V3 — F15**

- Seleção da década e rankings com metodologia escrita na própria tela (ex.: "nota média × jogos, mínimo 60 jogos").
- Recordes guardados como índice leve (F0.2) com recálculo por temporada, para não reler 45 anos de dados.

## 29. F16 — Auditoria, equilíbrio e homologação

ESTADO: PLANEJADO • nova expansão da versão 2

**Objetivo.** Concluir o projeto com estabilidade, regressão e evidência
verificável.

**Dependências.** Todas as fases; portões intermediários obrigatórios.

**Onde implementar.** tests/, scripts/, .github/workflows/,
CHANGELOG.md, docs/MODO_TREINADOR_2_0.md, docs/RESUMO_PARA_CONTINUAR.md;
auditorias de backup e armazenamento existentes.

### Sequência de execução e regras de negócio

**F16.1 Matriz e dados.** Testar História treinador direto e pós-atleta,
saves novos, v2 existentes, legado, Express jogador/técnico, História
jogador, Completo. Desktop 1366 px, mobile 390 px, aparelho físico de
memória limitada e navegação offline quando suportada. Seeds fixas e
amostras amplas; fixtures sintéticas claramente marcadas.

**F16.2 Invariantes e benchmark.** IDs únicos, vínculo único, caixa e
folha coerentes, reservas liberadas, tabela e placar, inscrições,
suspensões, resultados administrativos, títulos e histórico
consistentes. 4/10/30/45 temporadas em origens distintas; tempo, heap,
save, abertura, serialização, IndexedDB, bundle e interação. Limites
cumulativos não são reiniciados por fase. Registrar hardware e versão.

**F16.3 Publicação.** PR por bloco; revisão de diff, testes unitários,
integração, Playwright, build, CI verde, backup e migração testados,
publicação com tag/commit e verificação da versão realmente entregue.
Plano de rollback sem apagar carreiras; corrigir causa antes de reabrir
rollout. Registrar riscos remanescentes e evidência, sem porcentagem
fictícia.

**Save e migração.** Exportar backup e ponto de recuperação antes de
migração; validar hash e identidade de slot, transação atômica,
recuperação após falha/quota; não sobrescrever save em erro.

**Interface.** Diagnóstico de erro, recuperação, acessibilidade,
indicadores de processamento, testes de interface e fluxos completos.

**IA.** Auditoria de simetria e sustentabilidade econômica/esportiva sem
favorecimento do jogador.

### Testes, medição e definição de pronto

Pronto somente quando matriz aprovada, CI verde, testes em aparelho
físico documentados, publicação conferida e regressões resolvidas ou
explicitamente aceitas.

Riscos: crescimento do save, dados incompletos, duplicação de lógica e
regressões entre modos. Mitigação: contratos versionados, testes de
invariantes, benchmark F0.2, flag de ativação e portões de homologação.
Fora do escopo: alterações não aprovadas nos modos protegidos.

**Aprimoramento V3 — F16**

- **Invariantes automáticos** rodando a cada temporada em teste longo: caixa nunca negativo sem dívida registrada; um ID por atleta; um clube por atleta; soma de gols do placar de campo = gols atribuídos; reservas liberadas ao fim da janela.
- **Painel de homologação** em `docs/` gerado pela CI com o estado de cada fase (planejado → conferido) da seção 31.2.

## 30. Ordem de execução, dependências e decisões

A sequência abaixo substitui a antiga estimativa de 15–22 janelas de 5
horas, que abrangia apenas F1–F10. Não reutilizar essa estimativa como
prazo do escopo ampliado. Cada onda recebe estimativa revisada após
medir o diff, a complexidade e a capacidade de testes; não avançar
dependência crítica incompleta.

| **Onda / ordem**      | **Escopo**              | **Dependências e portão**                                                   |
|-----------------------|-------------------------|-----------------------------------------------------------------------------|
| 01 • Correção urgente | F0.1 A→G + F0.2 inicial | PR \#258 financeiro; escalação/base/W.O. antes de remover vetos; CI e jogo. |
| 02 • Fundação         | F1, F2; iniciar F10     | F0.2, dados e seeds; interfaces neutras para F5/F7/F9.                      |
| 03 • Núcleo esportivo | F3 beta, F4, F5         | F1; F3 e F4 coevoluem; equivalência IA, testes estatísticos.                |
| 04 • Gestão humana    | F6, F7                  | F1/F2/F5; moral e comissão integradas.                                      |
| 05 • Mercado e clube  | F8, F9, F11             | F0.1/F7; contratos globais e finanças antes de expandir IA.                 |
| 06 • Mundo e análise  | F12, F13, F14, F15      | Motor, mercado, instituição, carreira e eventos consistentes.               |
| 07 • Consolidação     | F10 final, F16          | Portal já acompanha todos os blocos; homologação completa.                  |

### 30.1 Dependências técnicas e execução paralela

F0.2 é contínua. F1 habilita F2, F3, F6 e F7; F3 fornece eventos a F4 e
F14; F4/F5 integram preparo e eficácia. F6/F7 habilitam metas e
recrutamento; F8 e F9 compartilham ledger e contratos; F11 depende de
governança e mercado profissional; F12 usa motor e elegibilidade; F13
depende da consistência dos subsistemas; F15 consome registros de todos.
F10 evolui a cada entrega. F16 é portão de todas as ondas e auditoria
final.

Trabalho paralelo permitido: interface e testes sobre contratos
estáveis, documentação, benchmarks e módulos independentes. Não publicar
duas alterações concorrentes de save/mercado sem integração e CI
combinadas. Dividir cada fase em PRs pequenos quando necessário,
mantendo um marco de integração por fase.

### 30.2 Decisões de produto

| **Decisão**           | **Diretriz / condição**                                                                                                                             |
|-----------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| Escopo                | Treinador História v2 direto e pós-atleta; proteger Express e demais modos.                                                                         |
| Mercado               | Liberdade de venda, alertas, consequência esportiva; proposta somente com lastro. Aprovado como direção pelo usuário.                               |
| Atributos             | Recomendação: escala 1–20 na ficha técnica, OVR 40–99 preservado; CA/PA internos.                                                                   |
| Migração              | Recomendação: opcional para carreiras existentes com checkpoint; novas após homologação; legadas intactas. F0.1 manutenção independente da flag FM. |
| Motor F3              | Recomendação: beta opcional antes de padrão; mesmo mérito competitivo entre IA e usuário.                                                           |
| F9/F10                | Não reduzir por conveniência; entregar progressivamente.                                                                                            |
| Vínculo clube/seleção | Exclusivo por padrão; acúmulo excepcional permanece proposta a decidir.                                                                             |
| Interface             | Identidade azul-diamante própria; não copiar interface/ativos FM.                                                                                   |
| Ritmo                 | Simplificado, equilibrado, completo e personalizado no História; Express preservado.                                                                |

As recomendações acima não equivalem à aprovação individual de todos os
coeficientes, fórmulas, exceções regulamentares ou decisões pendentes.
Alterações de design significativas devem ser registradas no capítulo
correspondente.

## 31. Matriz de homologação e protocolo de entrega

Nenhuma fase é considerada concluída apenas por constar no GitHub. O
status deve registrar evidências em níveis distintos: planejado →
implementação na branch → testes locais → CI verde → merge → publicação
→ conferência prática.

| **Dimensão**       | **Cenários mínimos**                                                                                    | **Evidência exigida**                                              |
|--------------------|---------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------|
| Mercado / finanças | Oferta sem recursos, reservas simultâneas, compra/venda/contraproposta, empréstimo, rescisão, parcelas. | Testes unitários e integração; ledger conciliado; sem perda de ID. |
| Escalação          | 11, 10, 7, 6 elegíveis; improvisação, base temporária, lesão e cartão.                                  | Súmula, tabela, histórico e OVR efetivo corretos.                  |
| Motor              | Liga/copa, ida/volta, prorrogação, pênaltis, seed, recarga.                                             | Benchmark por liga e simetria; resultado único.                    |
| Progressão         | 10/30/45 anos, newgen, aposentadoria, ex-atleta→staff.                                                  | Distribuição estável; métricas etárias e de PA.                    |
| Carreira / mundo   | Treinador direto, legado pós-atleta, mudança de clube, desemprego, seleção.                             | Passagens e conquistas preservadas; vínculo único.                 |
| Saves              | Novo, v2 antigo, legado, importação, quota, corrupção, checkpoint.                                      | Backup, migração idempotente, restauração verificada.              |
| Desempenho         | 4/10/30/45 temporadas, 390/1366 px, aparelho físico.                                                    | Tempo, heap, tamanho, bundle, serialização e interação.            |
| Regressão          | Express jogador/técnico, História jogador, Completo, acervo.                                            | Testes existentes e novos; nenhum comportamento não autorizado.    |
| Interface          | Portal, busca, filtros, volta, caixa de entrada, teclado, contraste.                                    | Playwright + conferência manual; sem modais escondidos.            |

### 31.1 Modelo de execução de cada bloco

- Abrir issue/registro da fase com objetivo, requisitos, escopo,
  arquivos, dependências, critérios, riscos e fixtures; consultar estado
  real da main e branch, evitando sobrescrever trabalho paralelo.

- Medir linha de base; preparar testes de regressão reproduzindo o bug
  ou requisito. Implementar primeiro contratos de dados e regras puras,
  depois integração e interface. Usar seed e IDs canônicos.

- Rodar testes específicos, npm test, npm run test:rapido, build e
  navegador; registrar comandos, resultados e falhas. Corrigir problemas
  antes do merge. Não confundir teste escrito com teste executado.

- Atualizar documentação: CHANGELOG, MODO_TREINADOR_2_0,
  RESUMO_PARA_CONTINUAR e status do dossiê. Revisar efeitos de migração,
  segurança e acessibilidade.

- Abrir PR com diff, motivação, cenários e métricas; confirmar CI verde
  e compatibilidade. Publicar somente após revisão; conferir versão
  entregue desktop e mobile, salvar logs e evidência.

- Se falhar em produção, interromper rollout, preservar backups,
  investigar causa, corrigir e homologar novamente. Não apagar carreiras
  ou reescrever estatísticas para mascarar erro.

### 31.2 Registro de controle de fases

| **Campo**        | **Preenchimento obrigatório**                                          |
|------------------|------------------------------------------------------------------------|
| Fase / subbloco  | Identificador, título e versão.                                        |
| Estado           | Planejado / branch / local / CI / merge / publicado / conferido.       |
| Evidência        | Data, commit, PR, workflow e resultado; link de teste/artefato.        |
| Validação        | Cenários aprovados, falhas, cobertura e métricas antes/depois.         |
| Migração / risco | Versões afetadas, backup, rollback, dependências, pendências.          |
| Próximo passo    | Subbloco imediatamente executável, bloqueios e condição de fechamento. |

### 31.3 Estado inicial consolidado — 10/12/2026

Capítulos 1–6 do Treinador História e ficha FM integrados em aece458.
Correção financeira F0.1 A na branch
fix/mercado-f01-integridade-financeira, PR \#258, head 1d747313 na
consulta. Três workflows concluídos com sucesso e Validar A JOIA em
execução na consulta (runs 48541366159, 48541366121, 48541366299 e
48541366236). O PR ainda não foi publicado na referência usada. F0.1
B–G, F0.2 ampliada e F1–F16 são planos, não funcionalidades
integralmente implementadas. Nenhuma edição de código foi efetuada nesta
consolidação do documento.

## 32. Biblioteca de referências e rastreabilidade

Referências técnicas do projeto e materiais oficiais utilizados nas
pesquisas anteriores. Os artigos FM descrevem funcionalidades; não
fornecem algoritmos proprietários completos. As fórmulas, percentuais,
arquitetura, nomes de arquivos novos e critérios de execução deste
dossiê são propostas do A JOIA, sujeitas a calibração. Links oficiais
abaixo são a base bibliográfica da pesquisa, não prova de implementação
no A JOIA.

**GitHub — commit de referência**

[<u>https://github.com/bravolucas/A-Joia/commit/aece4589959ba7d8214640fe53d792a6b1be19c5</u>](https://github.com/bravolucas/A-Joia/commit/aece4589959ba7d8214640fe53d792a6b1be19c5)

**GitHub — PR \#258**

[<u>https://github.com/bravolucas/A-Joia/pull/258</u>](https://github.com/bravolucas/A-Joia/pull/258)

**Adendo original**

[<u>https://github.com/bravolucas/A-Joia/blob/fix/mercado-f01-integridade-financeira/docs/ADENDO_DOSSIE_A_JOIA_FM.md</u>](https://github.com/bravolucas/A-Joia/blob/fix/mercado-f01-integridade-financeira/docs/ADENDO_DOSSIE_A_JOIA_FM.md)

**Plano técnico FM**

[<u>https://github.com/bravolucas/A-Joia/blob/main/docs/PLANO_TREINADOR_FM.md</u>](https://github.com/bravolucas/A-Joia/blob/main/docs/PLANO_TREINADOR_FM.md)

**Capítulo 6 — Central e desempenho**

[<u>https://github.com/bravolucas/A-Joia/blob/main/docs/CAPITULO6_CENTRAL_HISTORIA.md</u>](https://github.com/bravolucas/A-Joia/blob/main/docs/CAPITULO6_CENTRAL_HISTORIA.md)

**Changelog**

[<u>https://github.com/bravolucas/A-Joia/blob/main/CHANGELOG.md</u>](https://github.com/bravolucas/A-Joia/blob/main/CHANGELOG.md)

**Sports Interactive — manual geral FM24**

[<u>https://community.sports-interactive.com/sigames-manual/football-manager-2024/</u>](https://community.sports-interactive.com/sigames-manual/football-manager-2024/)

**FM24 — Smarter Transfers, Squad Building and Finance (F0.1/F8/F13)**

[<u>https://www.footballmanager.com/features/smarter-transfers-squad-building-and-finance</u>](https://www.footballmanager.com/features/smarter-transfers-squad-building-and-finance)

**FM26 — TransferRoom Recruitment Revamp (F8)**

[<u>https://www.footballmanager.com/fm26/features/powered-transferroom-fm26s-recruitment-revamp</u>](https://www.footballmanager.com/fm26/features/powered-transferroom-fm26s-recruitment-revamp)

**FM — Recruitment Revamp / planejamento (F7/F8)**

[<u>https://www.footballmanager.com/features/recruitment-revamp</u>](https://www.footballmanager.com/features/recruitment-revamp)

**FM24 — Intermediaries and Offloading Players (F8)**

[<u>https://www.footballmanager.com/features/introducing-intermediaries-and-offloading-players</u>](https://www.footballmanager.com/features/introducing-intermediaries-and-offloading-players)

**FM24 — Individual Player Targets and Interaction Logic (F2/F6)**

[<u>https://www.footballmanager.com/features/individual-player-targets-and-interaction-logic</u>](https://www.footballmanager.com/features/individual-player-targets-and-interaction-logic)

**FM26 — In Possession, Out of Possession (F4)**

[<u>https://www.footballmanager.com/fm26/features/possession-out-possession-fm26s-new-tactical-evolution</u>](https://www.footballmanager.com/fm26/features/possession-out-possession-fm26s-new-tactical-evolution)

**FM27 — Training and Tactical Effectiveness (F3/F4/F5)**

[<u>https://www.footballmanager.com/fm27/features/fm27-training-and-tactical-effectiveness</u>](https://www.footballmanager.com/fm27/features/fm27-training-and-tactical-effectiveness)

**FM27 — Tactical Tweaks and Match Engine Upgrades (F3/F4)**

[<u>https://www.footballmanager.com/fm27/features/fm27-tactical-tweaks-and-match-engine-upgrades</u>](https://www.footballmanager.com/fm27/features/fm27-tactical-tweaks-and-match-engine-upgrades)

**FM24 — Set Pieces Refresh and Coaches Debut (F4/F7)**

[<u>https://www.footballmanager.com/features/set-pieces-refresh-and-coaches-debut</u>](https://www.footballmanager.com/features/set-pieces-refresh-and-coaches-debut)

**SI — Treinamento (F5)**

[<u>https://community.sports-interactive.com/sigames-manual/football-manager-2024/training-r4961/</u>](https://community.sports-interactive.com/sigames-manual/football-manager-2024/training-r4961/)

**SI — Elenco e dinâmica (F6)**

[<u>https://community.sports-interactive.com/sigames-manual/football-manager-2024/your-squad-team-report-and-dynamics-r4957/</u>](https://community.sports-interactive.com/sigames-manual/football-manager-2024/your-squad-team-report-and-dynamics-r4957/)

**SI — Staff (F7)**

[<u>https://community.sports-interactive.com/sigames-manual/football-manager-2024/staff-r4959/</u>](https://community.sports-interactive.com/sigames-manual/football-manager-2024/staff-r4959/)

**SI — Finanças (F9)**

[<u>https://community.sports-interactive.com/sigames-manual/football-manager-2024/finances-r4964/</u>](https://community.sports-interactive.com/sigames-manual/football-manager-2024/finances-r4964/)

**FM27 — Deeper, More Immersive World (F13/F14/F15)**

[<u>https://www.footballmanager.com/fm27/features/deeper-more-immersive-world</u>](https://www.footballmanager.com/fm27/features/deeper-more-immersive-world)

**FM27 — Clearer Interface, Smoother Navigation (F10)**

[<u>https://www.footballmanager.com/fm27/features/fm27-clearer-interface-smoother-navigation</u>](https://www.footballmanager.com/fm27/features/fm27-clearer-interface-smoother-navigation)

**FM26 — International Management (F12)**

[<u>https://www.footballmanager.com/fm26/features/chase-fifa-world-cup-2026tm-glory-international-management-arrives-fm26</u>](https://www.footballmanager.com/fm26/features/chase-fifa-world-cup-2026tm-glory-international-management-arrives-fm26)

**IFAB — Law 3: The Players (F0.1)**

[<u>https://www.theifab.com/laws/latest/the-players/</u>](https://www.theifab.com/laws/latest/the-players/)


### 32.1 Situação de acesso e uso das referências (V3)

| **Ref.** | **Fase** | **Acesso nesta revisão** | **Tema consultado** |
|---|---|---|---|
| Commit aece458, PR #258, adendo | F0.1 | Lido via GitHub (código e texto) | — |
| [1] Smarter Transfers / Finance | F0.1, F8, F9 | Lido na íntegra (10/12) | Planejador de elenco, orçamento, projeção financeira |
| [2] TransferRoom / Recruitment FM26 | F8 | Lido na íntegra (10/12) | Formato das "necessidades" publicadas e respostas dos clubes |
| [3] Recruitment Revamp | F7, F8 | Lido na íntegra (10/12) | Campos de uma missão de observação |
| [4] Individual Player Targets | F2, F6 | Lido na íntegra (10/12) | Tipos de meta e o que acontece ao cumprir/quebrar |
| [5] In/Out of Possession FM26 | F4 | Lido na íntegra (10/12) | Separação com/sem bola e funções |
| [6] Training & Tactical Effectiveness FM27 | F4, F5 | Lido na íntegra (10/12) | Componentes da eficácia tática |
| [7] Tactical Tweaks & Match Engine FM27 | F3, F4 | Lido na íntegra (10/12) | Ajustes reativos e eventos do motor |
| [8] Set Pieces & Coaches | F4, F7 | Lido na íntegra (10/12) | Papéis da bola parada e treinador especialista |
| [9]–[11], [14] Manual SI (treino, elenco, staff, finanças) | F5, F6, F7, F9 | Site recusa acesso automático (403); conteúdo por busca na página oficial | Blocos de treino, dinâmica do vestiário, cargos, relatórios financeiros |
| [12] Intermediaries & Offloading | F8 | Lido na íntegra (10/12) | Comissão e prazo do intermediário |
| [13] Deeper World FM27 | F13–F15 | Lido na íntegra (10/12) | Notícias, competições, ranking |
| [15] Clearer Interface FM27 | F10 | Lido na íntegra (10/12) | Caixa de entrada e navegação |
| [16] International Management FM26 | F12 | Lido na íntegra (10/12) | Lista prévia/final e calendário |
| IFAB Regra 3 | F0.1 | Lido na íntegra, inclusive o texto 2026/27 | Texto atual da regra sobre mínimo de 7 e substituições |

Nenhuma fórmula proprietária foi usada. Todo número novo nos blocos "Aprimoramento V3" é hipótese do A JOIA, a calibrar com testes.

Documento de trabalho: Dossiê A JOIA v1 (10/12/2026) e conversas de
validação de mercado e expansão FM. A versão 2 substitui a ordem
anterior de execução e mantém a Parte I como linha de base.

**Fontes complementares usadas na V3.2** (comunidade, não oficiais, só para estimativas): FMInside — capacidade posicional; fm-arena — estimativa de perda por posição; Wikipedia — W.O. (Código Disciplinar da FIFA: 3–0).
