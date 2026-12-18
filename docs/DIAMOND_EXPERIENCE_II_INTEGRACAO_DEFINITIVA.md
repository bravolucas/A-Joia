# Diamond Experience II — auditoria e integração definitiva

Data: 17/12/2026 · Base: `cf00d517e8940145be08ccba4b71af36fccaea01` (main, PR #396).

## Decisão de integração

A ativação automática vale apenas nas entradas História do jogador (J) e Treinador História (T), incluindo a transição J→T. A condição do tema Diamante continua obrigatória. O parâmetro antigo permanece como prévia explícita de compatibilidade; menu, Express (incluindo técnico Express), Carreira completo (C), museu e desafios não são ativados automaticamente. A abertura volta ao estado original quando se sai do modo. Nenhuma preferência, save, regra de simulação ou ativo original foi alterado.

Seis cenários foram acrescentados às telas reais do jogador (R03, R05, R06, R30, R33 e R40); os usos existentes de R04, R07, R09–R11, R26 e R27 foram preservados. Os cenários exclusivamente técnicos foram mantidos no contexto correto, não deslocados artificialmente para o atleta.

## Inventário individual R01–R41

Cada par existente passou por verificação SHA-256 contra manifesto, revisão documental registrada, dimensões e resolução com fallback. A coluna de bytes é objetiva (desktop/mobile). Os IDs ausentes não são falhas de arquivos ou gatilhos: não estão no manifesto nem no diretório. Não foram criadas artes fictícias. J = História jogador; T = Treinador História; J→T = jogador que se tornou técnico; C = Carreira completo.

| ID | Cena | Componente(s) | Modo | Gatilho / integração | Bytes D / M |
|---|---|---|---|---|---:|
| R01 | Escritório | CentroTreinador.jsx | T / J→T | Visão geral não compacta; clube, fase e escudo continuam dinâmicos. | 49052 / 24090 |
| R02 | Área técnica | CentroTreinador.jsx | T / J→T | Aba Calendário; cabeçalho não compacto. | 103154 / 50114 |
| R03 | Centro de treinamento | AcademiaClubeV2.jsx; ApresentacaoOficial.jsx; TreinosPretemporada.jsx | J + T | CT na apresentação modular, fallback da academia; novo: cartas de treino da pré-temporada. | 239240 / 99700 |
| R04 | Vestiário pré-jogo | PartidaLiga.jsx | J + T | Antes da partida, quando liga não tem estádio dedicado; sem resultado ou manual aberto. | 95990 / 45892 |
| R05 | Sala de imprensa | ImprensaHistoria.jsx; ModoRapido.jsx | J + T | Cabeçalho da imprensa técnica; novo: coletiva real do atleta, mantendo fallback. | 49148 / 23324 |
| R06 | Negociação contratual | ScoutingHistoria.jsx; ModoRapido.jsx | J + T | Cotação de contratação; novo: mesa de proposta sem renovação. | 40906 / 20278 |
| R07 | Apresentação contratação | ApresentacaoOficial.jsx | J | Apresentação modular no tema imprensa, com camisa e escudo dinâmicos. | 31728 / 16102 |
| R08 | Scouting | ScoutingHistoria.jsx | T / J→T | Serviços de olheiros, missões e empréstimos abertos. | 55152 / 24806 |
| R09 | Estádio menor | PartidaLiga.jsx; estadiosDiamond.js | J + T | Pré-jogo Série C/D; ilustração, não estádio real. | 123460 / 47330 |
| R10 | Estádio grande | PartidaLiga.jsx; ApresentacaoOficial.jsx | J + T | Pré-jogo ligas principais ou apresentação modular estádio. | 135676 / 49916 |
| R11 | Estádio à noite | ApresentacaoOficial.jsx | J | Apresentação modular tema noite. | 77658 / 27336 |
| R12 | Departamento médico | PainelMedicoHistoria.jsx | T / J→T | Painel de disponibilidade do elenco, inclusive sem desfalques. | 95092 / 47760 |
| R13 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R14 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R15 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R16 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R17 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R18 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R19 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R20 | Reunião tática | EditorTaticoF4.jsx | T / J→T | Editor tático experimental aberto; nenhum novo evento. | 62792 / 32538 |
| R21 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R22 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R23 | Categorias de base | AcademiaClubeV2.jsx | T / J→T | Academia História V2, com fallback R03. | 154306 / 72732 |
| R24 | Apresentação treinador | CarreiraTecnico.jsx; apresentacaoTreinadorDiamond.js | T / J→T | Vínculo confirmado após troca; apenas pré-temporada/resultado e sem partida pendente. | 25068 / 11862 |
| R25 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R26 | Derrota/eliminação | PartidaLiga.jsx; CopaEscolha.jsx | J + T | Derrota final revelada na liga; copa após revelação, sem empate, ida ou vice-final. | 56930 / 30802 |
| R27 | Conquista de título | FechamentoTemporada.jsx; CarreiraTecnico.jsx | J + T | Evento de título registrado; preserva troféu e identidade do clube. | 186484 / 82416 |
| R28 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R29 | Reservado, sem WebP | — | — | Sem entrada no manifesto, não integrar | — |
| R30 | Renovação de contrato | GestaoElenco.jsx; ModoRapido.jsx | J + T | Confirmação de renovação; novo: mesa de renovação do atleta. | 47910 / 23952 |
| R31 | Intervalo | PainelPartidaHistoria.jsx | T / J→T | Partida manual aberta exatamente aos 45 minutos. | 60340 / 25110 |
| R32 | Túnel | PainelPartidaHistoria.jsx | T / J→T | Partida manual, minuto zero, não encerrada. | 85768 / 30828 |
| R33 | Chegada ao estádio | CarreiraTecnico.jsx; ProgressaoCarreiraUI.jsx | J + T | Primeiro clube confirmado, antes da primeira temporada; novo: escolha da camisa/plano do jogador no clube (não seleção). | 150106 / 57476 |
| R34 | Reunião diretoria | CarreiraTecnico.jsx | T / J→T | Reunião pendente na História V2; fallback original preservado. | 74680 / 39146 |
| R35 | Recuperação indoor | PainelMedicoHistoria.jsx | T / J→T | Lista de retorno gradual não vazia. | 94154 / 39482 |
| R36 | Comissão técnica | ComissaoNominalHistoria.jsx | T / J→T | Painel nominal da comissão existente. | 80346 / 36422 |
| R37 | Observação treino | PainelMedicoHistoria.jsx; cenariosExperienciaDiamond.js | T / J→T | História V2 com ação de plano e treino previsto; não inventa sessão. | 68578 / 32002 |
| R38 | Demissão | MomentosTecnico.jsx | T / J→T | Modal de desligamento História V2; fallback original. | 55042 / 29078 |
| R39 | Despedida treinador | CarreiraTecnico.jsx | T / J→T | Carreira técnica encerrada na História V2. | 70560 / 31418 |
| R40 | Premiação individual | FechamentoTemporada.jsx; AJoiaGame.jsx | J; C (prévia) | Novo: slide de Bola de Ouro com posição 1; legado: prêmio real no modo Carreira completo mediante prévia explícita. | 61028 / 27126 |
| R41 | Rivalidade | MomentosTecnico.jsx; cenariosExperienciaDiamond.js | T / J→T | Parada tipo rival com técnico e clube rival identificados. | 180044 / 77174 |

## Integridade e desempenho

- 58 arquivos, 29 pares responsivos: 2.610.392 bytes desktop + 1.156.212 bytes mobile = 3.766.604 bytes no repositório. Maior desktop: 239.240 bytes; maior mobile: 99.700 bytes. Todos dentro dos limites de 250.000/100.000 bytes.
- Vite mantém os WebP como arquivos externos, sem base64. O registro resolve apenas pares revisados. Imagens inline usam picture, seleção até 650 px, lazy loading e decodificação assíncrona. Os cabeçalhos CSS usam a variante correspondente. Nenhum preload global de imagens foi adicionado.
- A verificação de origem é documental e visual assistida registrada no manifesto; não é certificação jurídica nem nova avaliação de direitos.

## Evidências e homologação

- Testes unitários e regressões: `node --test tests/diamond*.test.mjs tests/express-estaduais.test.mjs tests/treinador-express-estaduais.test.mjs tests/save-historico.test.mjs`: 63 passaram, 0 falharam (antes do refinamento do cabeçalho de negociação); repetição Diamond após refinamento: 54 passaram.
- Build Pages: concluído localmente com sucesso (Vite + service worker).
- Chromium 158 real, Playwright: **6/6 aprovados** (390×900 e 1366×900, 19,1 s). Todos os 29 cenários foram renderizados e decodificados em cada viewport, sem overflow ou erro JS na fixture. Nos fluxos reais, o menu não solicitou nenhum WebP Diamond, História carregou R03 adequado, save permaneceu igual após recarregar, Treinador História V2 mostrou R01 e R02, retorno ao menu desativou a marcação, Express não a recebeu e tema clássico permaneceu selecionado sem arte Diamond.
- Perfil local da fixture (sem rede móvel simulada): mediana por arquivo 9,4 ms (mobile) / 8,6 ms (desktop); máximo 12,7 / 17,9 ms; 1.156.212 / 2.610.392 bytes transferidos ao inspecionar todo o acervo. Esses tempos são locais, não benchmarks de uma conexão real.
- Teste de navegador: `tests/diamond-integracao-definitiva.spec.mjs` e fixture fora do build público `tests/fixtures/diamond-cenarios.html`. A fixture renderiza o componente real e registra PNG por ID e variante, dimensões, URL e timing. Testes separados abrem o jogo e verificam rotas/tema/Express e painel do treinador. A fixture não comprova isoladamente o disparo de todos os gatilhos em carreiras completas.
- Evidência real: [contato mobile](diamond-ii-evidencias/contato-390.jpg), [contato desktop](diamond-ii-evidencias/contato-1366.jpg), [29 medições mobile](diamond-ii-evidencias/cenarios-390.json), [29 medições desktop](diamond-ii-evidencias/cenarios-1366.json), [requisições mobile](diamond-ii-evidencias/pedidos-390.json), [requisições desktop](diamond-ii-evidencias/pedidos-1366.json). Capturas do fluxo: [História 390](diamond-ii-evidencias/historia-390.jpg), [História 1366](diamond-ii-evidencias/historia-1366.jpg), [Treinador 390](diamond-ii-evidencias/treinador-geral-390.jpg), [Treinador 1366](diamond-ii-evidencias/treinador-geral-1366.jpg), [Calendário 390](diamond-ii-evidencias/treinador-calendario-390.jpg), [Calendário 1366](diamond-ii-evidencias/treinador-calendario-1366.jpg).
- CI: as suítes do PR são obrigatórias; o workflow padrão guarda as capturas e os dados de desempenho. Não confundir verificação estática de gatilho com evidência end-to-end.

## Gate de publicação

PR em rascunho; sem merge ou deploy. Aprovação final exige revisão das capturas, confirmação de cada gatilho crítico no contexto real, desempenho/rede na entrada, e CI verde. Não há migração de saves ou alteração dos binários de arte.
