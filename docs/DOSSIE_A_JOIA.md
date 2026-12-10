# Dossiê A JOIA — guia do jogo e manual de execução do Treinador FM

Versão 1 · 10/12/2026 · escrito sobre a `main` em `aece458`.

Este documento tem duas partes:

- **Parte I — O jogo como ele é hoje.** Um guia completo, em formato de livro de consulta, de tudo que faz o A JOIA funcionar: modos, regras, motores, inteligência artificial, atributos, base de dados, sistemas e como jogar. Tudo aqui foi conferido no código; quando algo é uma regra de design (e não um dado real do futebol), está dito.
- **Parte II — Plano de execução F1 a F10.** O manual de instruções para levar o **Treinador História** ao nível do Football Manager: o que muda, por quê, para quê, onde no código, como deve funcionar, como fica o save, como testar e quando a etapa está pronta.

Este dossiê substitui a referência ao `docs/DOSSIE_FOOTBALL_MANAGER.md` (que nunca foi enviado ao repositório) e atualiza o `docs/PLANO_TREINADOR_FM.md`: a Fase 0 continua valendo para as medições de desempenho, mas a matriz de lacunas daquele plano subestimava o que o Treinador História já tem (ver Parte II, capítulo 12).

---

## Índice

**Parte I — O jogo como ele é hoje**

1. Explicação do jogo
2. Como funciona por dentro
3. Modos de jogo
4. Sistema de jogo: temporada, calendário, competições e partidas
5. Lógica de jogo e inteligência artificial
6. Funcionalidades por modo
7. Atributos
8. Base de dados
9. Sistemas dentro do jogo
10. Como jogar
11. Glossário

**Parte II — Plano de execução F1 a F10**

12. Ponto de partida corrigido
13. Regras que valem para todas as fases
14. F1 — Ficha FM e atributos completos
15. F2 — Desenvolvimento, base e aposentadoria
16. F3 — Motor de partida por lances
17. F4 — Tática no padrão FM
18. F5 — Treino, condição e lesões
19. F6 — Vestiário, moral e comunicação
20. F7 — Comissão técnica, delegação e observação
21. F8 — Mercado e IA de transferências
22. F9 — Clube, diretoria, torcida e instalações
23. F10 — Portal do treinador e interface final
24. Ordem, dependências, custo e decisões pendentes

---

# PARTE I — O JOGO COMO ELE É HOJE

## 1. Explicação do jogo

O **A JOIA** é um simulador de carreira de futebol de campo que roda no navegador (celular e computador). O jogador vive uma carreira inteira — como atleta, como treinador ou os dois em sequência — dentro de um mundo de futebol que continua andando sozinho: clubes sobem e caem, atletas evoluem, envelhecem, mudam de clube e se aposentam, técnicos são contratados e demitidos, e tudo isso fica registrado como história.

Três ideias guiam o jogo:

1. **A carreira é o centro.** Cada modo conta a trajetória de uma pessoa: da peneira à Bola de Ouro, ou do primeiro emprego no banco à seleção nacional.
2. **O mundo é vivo e tem memória.** O que acontece fica gravado (temporadas, títulos, transferências, recordes) e pode ser consultado na História do futebol, no museu e nas fichas. O jogo **não inventa** resultados, títulos ou anos que não foram simulados.
3. **A mesma semente gera a mesma carreira.** Cada carreira tem um código. O mesmo código com as mesmas escolhas reproduz a mesma história.

Identidade: azul-claro de diamante, efeitos modernos com respeito a "movimento reduzido", tudo em português, celular primeiro.

Ponto de partida do calendário: **2026**. Escala de qualidade: **OVR de 40 a 99** (elite mundial entre 95 e 99). Moeda: **euro**, em € mil (salários por mês no mundo; anual no contrato do atleta do usuário).

## 2. Como funciona por dentro

Explicação em linguagem simples, para quem não programa.

### 2.1 Onde o jogo roda

- O jogo é um site estático (React + Vite) publicado no **GitHub Pages**. Não existe servidor: toda a simulação acontece no aparelho de quem joga.
- Os saves ficam **no navegador** (IndexedDB, com cópia de segurança no localStorage). Trocar de navegador ou limpar dados do site apaga as carreiras — por isso existe exportação de backup do Treinador História.
- Atualizações chegam por um *service worker*; o botão "Atualizar jogo · manter saves" força a nova versão sem apagar carreiras.

### 2.2 Saves

| Chave | Modo |
| --- | --- |
| `ajoia_rapido_v1` | Modo História (jogador) — e o treinador que continua essa carreira |
| `ajoia_treinador_v1` | Modo Treinador (começo direto como técnico) |
| `ajoia_express_anual_v1` | Modo Express atual |
| `ajoia_express_v1` | Express antigo (só leitura/recuperação) |
| `ajoia_save_auto`, `ajoia_save_1..5` | Modo Carreira completo |
| `ajoia_desafios_v1` | Desafios históricos |
| museu e hall | registros próprios |

Detalhes importantes:

- O **arquivo histórico** (o "universo": temporadas de todos os atletas, edições de competições, seleções) cresce a cada ano e é gravado **em registro separado**, compactado (LZString/gzip), e só é regravado quando muda — no fechamento da temporada (`src/simulacao/armazenamentoMundo.js`, `arquivoSave.js`, `serializacaoHistoricaIncremental.js`).
- Há **fila de gravação** com confirmação; uma falha de gravação não perde o último save confirmado.
- O Treinador História tem **pontos de recuperação** e exportação/importação de backup (`pontoRecuperacaoHistoria.js`, `validarBackupHistoria.js`).
- Regra do projeto: **nenhum save pode quebrar**. Toda mudança de formato tem versão e migração testada.

### 2.3 Sorteio com semente

- `comSemente(codigo, etiqueta, fn)` (`src/jogador/rapido.js`) troca temporariamente o gerador aleatório por um gerador determinístico (mulberry32) alimentado por `código|etiqueta` (ex.: `jogar:2027`). Resultado: a mesma carreira, com as mesmas escolhas, sai igual.
- O Express usa `rngExpress(semente)` próprio; o Treinador História usa `geradorTecnico(...)` e sementes por sessão de partida.
- **Lacuna conhecida:** quando o calendário do treinador é avançado pela tela, as partidas da liga do usuário usam `Math.random` (`avancarCalendarioTecnico(c, acao, rng=sorteio)` em `src/treinador/tecnico.js`). Refazer o mesmo momento pode dar outro placar. Correção prevista no passo 0 da F1.

### 2.4 Organização do código

| Pasta | O que tem |
| --- | --- |
| `src/dados/` | Cadastro: clubes, ligas, nacionalidades, posições, personalidades, atletas reais, acervos históricos, uniformes |
| `src/comum/` | Biblioteca central (`lib.js`: OVR, mundo, Bola de Ouro, sorteios), arte, cenas, componentes visuais |
| `src/jogador/` | Modo História (jogador) e Modo Express |
| `src/treinador/` | Carreira de treinador (rápida e História v2) |
| `src/simulacao/` | Mundo vivo, economia, força de equipe, motor de partidas, arquivo histórico, ficha FM |
| `src/competicoes/` | Regulamentos, sorteios, copas, vagas, Copa do Mundo, pênaltis |
| `src/historia/` | História do futebol, recordes, rankings, ídolos, links entre entidades |
| `src/museu/` | Museu pessoal e permanente |
| `src/completo/` | Modo Carreira completo (o jogo original, jogo a jogo) |
| `src/desafios/` | Desafios históricos |
| `tests/` | 343 testes de lógica (`*.test.mjs`) e 96 testes de navegador (`*.spec.mjs`) |

## 3. Modos de jogo

O menu inicial (`src/App.jsx`) oferece:

### 3.1 Modo História (jogador) — o modo principal

"Da peneira à Bola de Ouro." Você cria um atleta de 16 anos e joga a carreira **temporada a temporada**, decidindo nos momentos importantes. Arquivo central: `src/jogador/rapido.js` (lógica) e `ModoRapido.jsx` (telas).

- Criação: nome, nacionalidade (83), posição (15), personalidade (12), origem (12), pé, número, aparência, ritmo.
- Cada temporada: pré-temporada (cartas de treino) → temporada simulada com **momentos jogáveis** (minijogos de pênalti, falta, passe, lance decisivo) → copas e seleção → fechamento com prêmios → eventos e decisões de carreira (propostas, empresário, coletivas).
- Fim: aposentadoria a partir dos 33 (forçada em casos extremos), legado em 6 níveis, museu, e **opção de virar treinador** na mesma carreira.

### 3.2 Modo Treinador (Treinador História)

"Gestão e carreira independente." Começa direto como técnico (`ajoia_treinador_v1`) ou continua o jogador aposentado do Modo História. Arquivos: `src/treinador/tecnico.js` (núcleo), `CarreiraTecnico.jsx` e `CentroTreinador.jsx` (central com 9 áreas: Visão geral, Elenco, Transferências, Calendário, Competições, Estatísticas, Carreira, Clube, Treinadores).

Existem duas gerações:

- **Treinador rápido/legado:** temporada por etapas (4 blocos de rodadas: 10, 19, 29 e 38), cartas de decisão, reuniões de emergência.
- **Treinador História v2** (`modalidade:'historia'` e `motorTecnicoVersao:2`): calendário contínuo com cada partida, partida manual em blocos de 15 minutos, elenco real do mundo, mercado, base, comissão, treino, condição física, lesões, disciplina, convivência, olheiros, imprensa, finanças e central de decisões. É o alvo da Parte II.

Carreira de técnico vai até **85 anos**; pode pedir demissão, ficar desempregado, receber convites (inclusive de seleções — assumir seleção encerra o vínculo com clube) e se aposentar.

### 3.3 Modo Express

"Uma decisão por temporada." Carreira de jogador em ritmo anual, com motor próprio e leve (`src/jogador/express/`): perfil por classe (regular, promissor, elite, geracional), papel no elenco pela diferença entre OVR e força do clube, evolução anual, mercado, seleções, prêmios, cartas colecionáveis e **Hall da Fama**. Depois da aposentadoria, há o **Treinador Express** (profissão técnica anual no mesmo save). Não carrega o universo do História.

### 3.4 Modo Carreira completo

O jogo original (`src/completo/AJoiaGame.jsx`, ~8.700 linhas): calendário round-robin de verdade, partidas ao vivo lance a lance, mata-matas, Libertadores/Champions com grupos, Copa do Mundo, nota individual por partida, técnico do clube, vestiário. Saves próprios (5 slots + automático). **Não pode mudar de comportamento** com as fases F1–F10.

### 3.5 Acervo

- **Desafios históricos** (`src/desafios/`): 3 cenários de treinador inspirados em temporadas reais (Santos 2002, Leicester 2016, Flamengo 2019), com objetivo, força e orçamento.
- **Meu museu** (`src/museu/`): museu pessoal de cada carreira, com abas Jogador e Treinador (camisas, taças, prêmios, percurso).
- **Hall da Fama** (Express).
- **História do futebol** (dentro das carreiras): clubes, jogadores, treinadores, competições, prêmios, recordes e rankings, todos com links entre si no padrão FM.

## 4. Sistema de jogo: temporada, calendário, competições e partidas

### 4.1 A temporada

Ano civil começando em 2026. Cada temporada fecha com: estatísticas de todos os atletas, evolução/declínio, transferências da IA, aposentadorias, novos jovens, prêmios (Bola de Ouro, Chuteira de Ouro, melhores por liga), acesso e rebaixamento (`girarLigas`), atualização do arquivo histórico e das galerias de títulos.

### 4.2 Calendário

- **Modo História (jogador):** calendário contínuo com datas — rodadas da liga entre estadual, copa nacional e continental (`ligasCalendarioRapido.js`, `copasJogador.js`). Cada rodada da liga do seu clube é disputada; você pode jogar com estratégia (manter o plano, buscar a vitória, proteger) ou pular.
- **Treinador História v2:** agenda de compromissos (liga, copa, janelas de mercado intermediárias) com `proximoCompromissoTecnico`, `agendaCalendarioTecnico` e `avancarCalendarioTecnico`. O mundo avança junto a cada data (`avancarMundoTecnico`).
- Janelas de transferência por país (`janelasPorLiga`, `JANELAS_BRASIL`, janelas europeias).

### 4.3 Competições

22 ligas em pirâmide (`PIRAMIDE_LIGAS`, `girarLigas`):

| Grupo | Ligas (multiplicador de nível) |
| --- | --- |
| Brasil | Brasileirão (0,80), Série B (0,62), Série C (0,51), Série D (0,44) |
| Elite europeia | Premier League (1,0), La Liga (1,0), Serie A (0,95), Bundesliga (0,95), Ligue 1 (0,88), Liga Portugal (0,82), Eredivisie (0,78), Süper Lig (0,74) |
| Segundas europeias | Championship (0,72), 2. Bundesliga (0,68), LaLiga 2 (0,66), Serie B Itália (0,64), Ligue 2 (0,63), Liga Portugal 2 (0,55) |
| Outras | Liga Profesional Argentina (0,70), Outras Sul-Americanas (0,65), Liga Saudita (0,60), MLS (0,58) |

Copas e torneios: estaduais (Paulista com regulamento próprio), Copa do Brasil e copas nacionais europeias, Libertadores, Sul-Americana, Champions, Europa League, Conference, Mundial de Clubes, playoffs da Série B, Copa do Mundo de 48 seleções, continentais de seleções (Copa América, Eurocopa etc.), eliminatórias e amistosos. Vagas internacionais por classificação (`vagasInternacionais.js`, `vagasSulHistoria.js`), sorteios (`sorteio.js`), mata-mata com ida e volta, prorrogação e pênaltis (`formatoMataMata.js`, `disputaPenaltis.js`). Acervo histórico real de campeões das principais competições.

### 4.4 Os quatro motores de partida

O jogo tem quatro formas de decidir um jogo, cada uma para um uso:

| Motor | Onde | Como decide |
| --- | --- | --- |
| **Mundo (temporada inteira)** | `simularTemporadaMundo` em `lib.js` | Não joga partida por partida: sorteia jogos, gols e assistências de cada atleta por Poisson a partir do OVR, da posição e da liga. |
| **Placar por força (Poisson)** | `motorPartidaTecnico.js` | Taxa de gols = `baseGols × e^(0,025 × (ataque − defesa adversária) + mando + ritmo + forma)`, limitada entre 0,16 e 5,5; placar por Poisson. Usado pelo treinador e pelo Express. Sem vantagem para o usuário. |
| **Partida História v2** | `finalizacoesHistoria.js`, `dinamicaPartidaHistoria.js`, `sessaoPartidaHistoria.js` | Sobre a taxa de gols do motor acima: gera **finalizações** com xG (50% chances de 0,06, 35% de 0,16, 15% de 0,32), cartões, expulsões, lesões, substituições (5 trocas, 3 janelas), goleiro improvisado; autoria de gols/assistências pelos atributos; sessão manual em blocos de 15 min com decisões. Calibração por liga para Alemanha e Espanha (`calibracaoHistoria.js`). |
| **Partida ao vivo (Carreira completa)** | `AJoiaGame.jsx` | Lances narrados com ações do jogador, nota por partida, contexto (minuto, placar, clima, formação). |

O Modo História (jogador) usa a força do clube e o motor de placar para a liga, e **momentos jogáveis** (minijogos) para os lances do atleta.

### 4.5 Força das equipes

`avaliarForcaEquipe` (`src/simulacao/forcaEquipe.js`) é a régua única dos três modos:

- Os 11 titulares saem por setor: 1 GOL, 4 DEF, 3 MEI, 3 ATA (os melhores disponíveis; lesionados e suspensos não entram).
- Força = média dos titulares + 12% do efeito dos reservas + 12% do desequilíbrio entre setores + fase do clube (±1,5) + estrutura (±3) + bônus.
- Ataque e defesa derivam dos setores (ataque pesa ATA 70% e MEI 30%; defesa pesa DEF 55%, GOL 30%, MEI 15%).
- O atleta do usuário só muda a força pela diferença para o titular que ele substitui, proporcional ao tempo em campo — um craque nunca vale por onze.

## 5. Lógica de jogo e inteligência artificial

### 5.1 O mundo (todos os atletas)

`gerarMundoJogadores` cria o mundo no início: **1.775 atletas reais** (com nome, posição, OVR e, quando há, nascimento e nacionalidade) nos clubes cobertos, e elencos gerados para os demais clubes conforme a força do clube. Total ativo ≈ **9.500 atletas**. Cada atleta tem: `ovr`, `potencial`, `picoIdade` (26–30), `traco`, `estilo`, `idade`, clube, liga, contrato, salário, valor e histórico.

A cada temporada (`simularTemporadaMundo`):

1. **Rendimento:** jogos = 24–40 ajustados por OVR e idade (veteranos jogam menos; goleiros sofrem menos com idade); gols e assistências por Poisson (`posição.golBase × nível × jogos`, nível cai em ligas fortes); nota de 5,3 a 9,6; defesas e jogos sem sofrer gol para goleiros.
2. **Evolução:** até o pico, sobe ~28% da distância até o potencial por ano (+0–1); depois do pico, cai 0–2 e acelera com a idade. No Treinador História v2 a evolução usa `evolucaoIndividualHistoria` (minutos jogados, estrutura da base, treino) e os 15 atributos evoluem junto.
3. **Aposentadoria:** a partir dos 34, chance crescente; obrigatória aos 41 (v2 tem regra própria).
4. **Contratos:** diminuem 1 ano; no fim, a IA renova (titular, jovem ou acima da força do clube, dentro do teto salarial) ou libera.
5. **Transferências da IA:** quem ficou bem acima da força do clube (> +5) tende a subir; quem ficou bem abaixo (< −10) tende a descer; jovens sem espaço em grandes são emprestados; o **traço** muda tudo (leal fica, ambicioso busca clube maior, mercenário vai a quem paga, nostálgico volta ao clube que o revelou, patriota prefere o próprio país). Toda compra exige **caixa** (no máximo 60% num único atleta) e cabe na **folha**.
6. **Reposição:** aposentados são repostos por jovens de 16–19 anos; no v2, as **academias** dos clubes formam turmas anuais.
7. **Prêmios:** o melhor do ano pelo `scoreJogadorMundo` ganha a Bola de Ouro do mundo.

### 5.2 IA dos clubes (Treinador História v2)

- **Projeto do clube** por temporada: objetivo (formação, permanência, recuperação, competir), setores carentes, folha e teto salarial (`prepararProjetosClubes`, `financasClubesV2.js`).
- **Identidade institucional** fixa por clube (`perfilInstitucional.js`): formador, competitivo, vendedor, econômico, ambicioso ou tradicional — muda paciência com o técnico, duração de contratos, idade-alvo e prioridade.
- **Planejamento de reforços** por posição mínima, folha e perfil (`planejamentoElencosIA.js`), renovações (`contratosIA_V2.js`), investimento nas academias (`investimentoAcademiaHistoria.js`).

### 5.3 IA dos técnicos

- Cadastro persistente de técnicos do mundo com reputação, passagens, demissões e contratações (`mercadoTecnicosIA.js`, `tecnicosMundo.js`, `CentralTecnicosIA.jsx`).
- **Identidade tática** por técnico (`identidadeTaticaIAHistoria.js`): estilo derivado do ID do técnico; redistribui ataque/defesa no motor, sem dar força extra.

### 5.4 IA do mercado de técnicos (sua carreira)

Propostas por mérito (temporadas concluídas e verificáveis), prestígio do clube, afinidade com o projeto e divisão (`mercadoProfissionalV2.js`); negociação com estratégia prudente/ousada e cláusula; riscos de demissão por metas (`exigenciasTecnico.js`, pacto com a diretoria).

### 5.5 Bola de Ouro e prêmios

`scoreBolaDeOuro`: OVR, gols, assistências, nota, peso da liga e **peso dos títulos** (Copa do Mundo 3, continental de seleção 2, continental de clube 2, Mundial 1,5, liga 1, copa 0,8, estadual 0,2, segunda divisão 0,1). Top 3 registrado. Prêmios de liga, técnico do ano, artilharia.

## 6. Funcionalidades por modo

| Área | História (jogador) | Treinador História v2 | Express | Completo |
| --- | --- | --- | --- | --- |
| Criação detalhada | ✔ (posição, personalidade, origem, aparência) | ✔ (estilo; ou herda o ex-jogador) | ✔ (classe sorteada) | ✔ |
| Calendário com datas | ✔ | ✔ | — (anual) | ✔ |
| Partida jogável | minijogos e momentos | sessão manual de 15 em 15 min | — | lances ao vivo |
| Elenco real do mundo | atleta no elenco | gestão completa | catálogo leve | elenco gerado |
| Mercado | propostas, empresário, negociação | contratar, vender, emprestar, renovar, ofertas, janela intermediária | anual | ✔ |
| Base/academia | — | academia v2, perfil de formação | — | — |
| Treino | cartas de pré-temporada | 3 planos + delegação | foco anual | rotinas físicas |
| Condição/lesões | lesão da temporada | fadiga por calendário, departamento médico | lesão anual | ✔ |
| Moral | moral do atleta | moral do time + convivência individual | — | vestiário |
| Imprensa | coletivas | entrevistas da imprensa local | — | coletivas |
| Seleções | convocação, Copa, continental | treinar seleção | ✔ | ✔ |
| Museu / legado | ✔ | ✔ | Hall | ✔ |
| História do futebol / fichas FM | ✔ | ✔ | — | — |

## 7. Atributos

### 7.1 Atleta do usuário (Modo História e Completo)

- **6 atributos numéricos** (`NUM_ATTRS`): velocidade, finalização, passe, drible, defesa, físico — de 40 a 99, cada um com **teto** próprio (`potencial`).
- **2 em estrelas:** fintas e perna ruim (1–5).
- **OVR** (`calcOVR`): média ponderada pelos pesos da posição (ex.: goleiro pesa defesa 3,2, finalização 2,2 como "reflexo", físico 1,8…) + ajuste de fintas e perna ruim (mais forte em posições ofensivas). Funções táticas (falso 9, ala invertido, líbero, pressão, matador) mudam os pesos.
- **Personalidade** (12): define ritmo de crescimento, idade do auge, velocidade do declínio, risco de lesão e fama (ex.: precoce cresce 1,7× mas cai a partir dos 26; maturado cresce 0,75× e só declina aos 34).
- **Origem** (12): várzea, base de grande, futsal, herdeiro, tardio, prodígio, areia, escola, interior, rua, projeto social, escola de goleiros — muda tetos e começo.
- **Traços** (escolhidos aos 19, 24 e 29): finalizador, maestro, muralha, fenômeno, decisão, líder, ídolo, imortal, cidadão, velocista, holofote.
- **Insígnias** (14, com níveis) por manter atributos altos várias temporadas ou cumprir marcos.

### 7.2 Atletas do mundo

`ovr`, `potencial` (teto), `picoIdade`, `traco` (7: leal, ambicioso, mercenário, nostálgico, patriota, aventureiro, estável), `estilo` (6: artilheiro, criativo, lutador, técnico, físico, velocista), posição e posições secundárias (newgens).

### 7.3 Perfil de atributos do Treinador História (Capítulo 3)

Já existe um perfil de **15 atributos** (`src/simulacao/perfilAtletaHistoria.js`):

| Grupo | Atributos |
| --- | --- |
| Técnico | finalização, passe, drible, desarme, cruzamento, reflexos |
| Físico | velocidade, resistência, força, agilidade |
| Mental | decisão, posicionamento, concentração, visão, compostura |

- Escala 1–99. **O OVR continua canônico**: os atributos são ajustados para que a média ponderada pela posição devolva exatamente o OVR.
- Gerados de forma determinística pelo ID do atleta (projeção) e gravados compactos (`'1:'` + 30 caracteres) quando evoluem na simulação.
- **Personalidade oculta** (3): profissionalismo, determinação, adaptabilidade (35–90, pelo ID).
- **Potencial observado** em faixas (Excepcional, Destaque, Promissor, Em desenvolvimento, Incerto) — o teto exato não é mostrado.
- Usado para **autoria** de gols e assistências (`atributosAutoriaHistoria.js`) e pelo desenvolvimento.

### 7.4 Treinador

OVR de técnico (`calcularOvrTecnico`), reputação contextual, estilo (ofensivo, equilibrado, defensivo), formação preferida, legado em níveis. A comissão do rápido tem 3 cargos sem atributos (auxiliar +1 força, preparador +1 de evolução para menores de 30, olheiro +2 nos jovens); o História tem comissão nominal (pessoas do mundo) com contrato de uma temporada.

### 7.5 Clube

`forca` (nível esportivo do cadastro), liga, cor; no universo: fase, mercado, estrutura; identidade institucional; caixa, folha, teto salarial, dívida (v2); estrutura e reputação da academia; torcida (0–100 do atleta e diretoria/torcida do técnico).

## 8. Base de dados

| Conjunto | Tamanho | Arquivo |
| --- | --- | --- |
| Clubes | 407 | `src/dados/data.js` (`CLUBES`) + extras internacionais |
| Ligas | 22 | `LIGAS` |
| Nacionalidades | 83 | `NACIONALIDADES` (nomes regionais por país) |
| Posições | 15 (GOL, ZAG, LD, LE, VOL, MC, MEI, PD, PE, SA, ATA, ME, MD, ALE, ALD) | `POSICOES` |
| Atletas reais | 1.775 | `JOGADORES_REAIS_BASE` + `metadadosAtletasReais.js` |
| Lendas | 52 | `LENDAS` |
| Clássicos reais | 37 | `CLASSICOS` |
| Personalidades | 12 | `PERSONALIDADES` |
| Eventos de carreira | 22 + 11 extras + 13 de vida + 16 de campo + 13 de aposta | `rapido.js` |
| Cartas de pré-temporada | 103 | `CARTAS_PRETEMPORADA` |
| Itens/investimentos da loja | 73 | `INVESTIMENTOS` |
| Tipos de lesão | 10 | `TIPOS_LESAO` |
| Acervos históricos | 38 lotes de clubes, atletas por país, seleções, campeões de ligas e copas, recordes reais | `src/dados/acervo*.js`, `*Historica.js` |
| Uniformes, escudos, logos | completos para clubes jogáveis | `uniformes*.js`, `arte/` |

Formato do histórico de um atleta no mundo (`historicoTemporadas`): `[temporada, ano, clube, liga, idadeInicial, ovrInicial, ovrFinal, jogos, gols, assist, nota]`. No universo: `[ano, clube, jogos, gols, assist, defesas, cleanSheets, titulos, destino, aposentou, porCompeticao]`.

Medidas de referência (Fase 0, carreira de treinador História): save comprimido de 5,4 MB em 2026 a 16,6 MB em 2029; simulação anual de 5,6 s a 7,2 s; memória de 49 a 104 MB.

## 9. Sistemas dentro do jogo

1. **Economia** (`economia.js`): valor de mercado por curva de OVR (OVR 99 ≈ € 200 mi; 90 ≈ € 55 mi; 80 ≈ € 14 mi; 70 ≈ € 4,5 mi; 60 ≈ € 1,5 mi), ajustado por idade, potencial (jovens), liga (Premier 1,0 … Série D 0,08) e contrato restante. Salário mensal ≈ 1,5% do valor-base, com piso por liga.
2. **Contratos:** duração por idade/posição na IA; para o atleta do usuário, papel negociado (titular garantido, rotação…), salário, luvas, multa.
3. **Transferências:** central mundial de transferências (todas as movimentações), histórico por atleta (até 30 movimentos), empréstimos com retorno e opção de compra.
4. **Lesões:** risco da temporada por personalidade, idade, moral e carga; no v2, lesões por minuto na partida, classificação por gravidade e reabilitação no departamento médico.
5. **Disciplina:** cartões por minuto, suspensões por acúmulo e expulsão, saldo entre partidas (v2).
6. **Moral, torcida e fama** (jogador); moral do time, diretoria, torcida e convivência individual (treinador).
7. **Eventos e decisões:** janelas de evento por ritmo (intenso/normal/expresso), impasses, apostas, vida pessoal.
8. **Empresário e mercado do jogador:** 4 empresários + especialistas por liga, afinidade por nacionalidade, sondagens.
9. **Loja e investimentos:** itens de carreira, departamentos e bens com efeitos (adaptação, lesão, minutos), com tetos.
10. **Rivalidade:** rival pessoal por faixa de OVR, retrospecto.
11. **Imprensa e notícias:** coletivas (jogador), imprensa local (treinador), feed de notícias derivado de fatos reais do save, quebras de recordes.
12. **Recordes e ídolos:** recordes reais e do universo, ídolos por clube, rankings.
13. **Museu, legado e conquistas:** galerias agrupadas, vitrines, legado em níveis.
14. **Seleções:** convocação por desempenho e concorrência na posição, elencos de seleção, títulos separados dos do clube.

## 10. Como jogar

### 10.1 Modo História (jogador)

1. Menu → **Começar carreira**. Escolha nome, país, posição, personalidade, origem, pé, número, aparência e ritmo de decisões.
2. Escolha o **primeiro clube** entre as opções da sua origem.
3. **Pré-temporada:** escolha uma carta de treino (pode trocar as opções uma vez).
4. **Temporada:** acompanhe o calendário; jogue as rodadas (estratégia) ou pule; resolva os **momentos** (minijogos) quando aparecerem.
5. **Copas e seleção:** escolha estratégia nas fases; aceite convocações.
6. **Fechamento:** veja números, prêmios, Bola de Ouro, evolução de OVR.
7. **Decisões:** eventos, propostas, renovação, empresário, coletiva; escolha traços aos 19, 24 e 29.
8. A partir dos 33, decida quando se aposentar → legado, museu e, se quiser, **carreira de treinador**.

### 10.2 Modo Treinador História

1. Menu → Modo Treinador (ou "Virar treinador" no fim do História). Escolha estilo e clube entre os convites.
2. Na **Central do treinador**, use a **Central de decisões** para o que está pendente (pré-temporada, preparação, mercado, partida).
3. Antes de cada jogo: plano de preparação, treino, escalação (ou delegar ao auxiliar).
4. Jogue a partida manualmente (decisões a cada 15 min, trocas, tática) ou deixe simular.
5. Cuide do elenco: mercado nas janelas, renovações, base, convivência (pedidos de minutos), olheiros, departamento médico, imprensa.
6. No fim do ano: balanço da diretoria, prêmios, propostas de outros clubes e seleções.

### 10.3 Modo Express

Crie o atleta, tome **uma decisão por temporada** (treino, mercado, situações), veja o ano resolvido, colecione cartas e entre no Hall da Fama. Depois, siga como treinador Express.

## 11. Glossário

- **OVR:** nota geral de 40 a 99.
- **Potencial / teto:** nível máximo que o atleta pode alcançar.
- **CA / PA (FM):** *Current Ability* e *Potential Ability* do Football Manager (1–200). No A JOIA, o OVR faz o papel de CA.
- **Universo / arquivo histórico:** registro de tudo que já aconteceu no save.
- **Newgen:** jovem gerado pelo jogo (não é atleta real).
- **Semente:** código que torna o sorteio reproduzível.
- **xG:** gols esperados de uma finalização.
- **Delegar:** deixar a comissão decidir algo por você.

---

# PARTE II — PLANO DE EXECUÇÃO F1 A F10

## 12. Ponto de partida corrigido

O plano da Fase 0 tratava várias áreas como "inexistentes". O levantamento deste dossiê mostra que o **Treinador História v2 já tem a primeira versão** de quase tudo. Por isso, cada fase abaixo é escrita como **evolução do que existe**, reaproveitando os módulos e os formatos de save atuais.

| Área FM | O que já existe (arquivo) | O que falta para o nível FM |
| --- | --- | --- |
| Atributos | 15 atributos, personalidade oculta (3), potencial em faixas (`perfilAtletaHistoria.js`) | Conjunto completo (36 + goleiro), escala 1–20, ocultos, PPMs, ficha visual |
| Desenvolvimento | Evolução anual com minutos, estrutura e treino (`desenvolvimentoAtletaHistoria.js`) | Evolução mensal no seu elenco, por atributo, influência de mentor e personalidade |
| Base | Academias v2 com turmas e potencial por faixas (`baseFormacaoV2.js`), perfil de formação | Peneira com data e país, *youth rating*, diretor da base, instalações |
| Partida | Poisson + finalizações xG + cartões, lesões, trocas, sessão de 15 min (`finalizacoesHistoria.js`, `dinamicaPartidaHistoria.js`, `sessaoPartidaHistoria.js`) | Lances decididos pelos atributos, notas por jogador, semente fixa em todas as partidas |
| Tática | 3 formações, 3 estilos, 3 planos com/sem posse, escalação posicional, identidade IA | Formações com/sem bola, funções com estrelas, instruções, entrosamento, gritos |
| Treino | 3 planos de carga, fadiga por calendário, departamento médico, delegação | Cronograma semanal, sessões, foco individual, ritmo de jogo, propensão a lesão |
| Vestiário | Convivência (titular/rotação/reserva, expectativa de minutos, moral individual, pedidos de saída), imprensa | Promessas com prazo, conversas, preleção, hierarquia, grupos sociais |
| Comissão | 3 cargos fixos + comissão nominal + delegação (treino, escalação, olheiros) | Atributos de staff, mercado de staff, conselhos filtrados pelo julgamento |
| Observação | Créditos (12) e limite (40) de observação, faixas por bandas (`scoutingHistoria.js`) | Conhecimento por jogador (%), névoa nos atributos, olheiros por região |
| Mercado | Comprar, vender, emprestar com opção, inscrições, janela intermediária, central, IA por posição e folha | Cláusulas, empresários, prazo final, IA por função/atributos, avaliação de pacote |
| Clube | Metas, pacto com a diretoria, perfil institucional, finanças v2 | Visão do clube, confiança por área, escada de segurança, tipos de dono, torcida, instalações 1–10 |
| Interface | Central com 9 áreas, central de decisões, calendário, ficha FM do jogador | Portal com pendências que travam, ritmo de avanço, histórico de navegação, tabelas configuráveis |

## 13. Regras que valem para todas as fases

1. **Escopo:** só o Treinador História v2 (`modalidade:'historia'` e `motorTecnicoVersao:2`). Express (jogador e técnico), Modo História do jogador e Modo Carreira completo **não mudam de comportamento**.
2. **Chave de ativação:** `c.tecnico.fm = {versao: N, desde: ano}`. Sem essa chave, o jogo roda exatamente como hoje. Cada fase eleva `versao`.
3. **Carreiras em andamento (decisão pendente do usuário).** Recomendação: carreiras novas começam com `fm` ligado; carreiras v2 existentes recebem um convite "Ativar modo FM" (opcional, sem volta, com ponto de recuperação criado antes); carreiras antigas (rápidas/legadas) ficam como estão.
4. **Saves:** toda mudança de formato ganha versão e passa por `migrarFM(c)` em `src/treinador/fm/migracoes.js`, com teste que carrega saves reais de cada versão anterior. Campos novos são opcionais na leitura.
5. **Semente:** todo sorteio novo usa semente composta `codigo|ano|data|contexto`. Nenhum `Math.random` novo.
6. **Não inventar história:** nada de títulos, placares, anos ou estatísticas que não foram simulados. Dado ausente aparece como "—".
7. **Desempenho:** medir antes e depois com `node --expose-gc scripts/medir-treinador-historia.mjs`. Limites: save **+5% por fase** e +20% no total; tempo de temporada **+10% por fase**; partida do usuário **≤ 30 ms** no computador.
8. **Testes:** `npm run test:rapido`, `npm test` e as specs Playwright em 390 px e 1366 px. Cada fase acrescenta testes de lógica e de navegador.
9. **Uma branch e um PR por fase.** Merge só com CI verde. Atualizar `CHANGELOG.md`, `docs/MODO_TREINADOR_2_0.md`, `docs/RESUMO_PARA_CONTINUAR.md` e este dossiê (seção da fase: "estado").
10. **Relato honesto:** separar "implementado", "testado localmente", "CI verde" e "publicado e conferido".
11. **Mudanças cirúrgicas:** reaproveitar módulos existentes; uma fase não reescreve o que a anterior entregou.
12. **Valores de design:** números do FM servem de referência; todos os coeficientes ficam em tabelas versionadas e marcados como "a calibrar".

Formato de cada fase: **Objetivo · Por quê · Onde · O que muda (passo a passo) · Como funciona · Save e migração · Interface · IA · Testes · Medição · Pronto quando · Riscos · Fora do escopo.**

---

## 14. F1 — Ficha FM e atributos completos

**Objetivo.** Todo atleta do Treinador História passa a ter o conjunto de atributos do FM (técnicos, mentais, físicos e de goleiro em escala 1–20), ocultos, personalidade descrita em palavras e movimentos preferidos (PPMs), mostrados numa ficha no padrão FM. **A força dos times não muda nesta fase.**

**Por quê.** Todas as fases seguintes (evolução, partida, tática, treino, olheiros, mercado) precisam de atributos detalhados. Hoje são 15 atributos 1–99, que não diferenciam, por exemplo, um zagueiro rápido de um zagueiro bom no jogo aéreo.

**Onde.**
- Novo: `src/treinador/fm/atributosFM.js` (lista, pesos por posição, geração, codificação), `src/treinador/fm/migracoes.js` (`migrarFM`), `src/treinador/fm/personalidadeFM.js`.
- Alterar: `src/simulacao/perfilAtletaHistoria.js` (ler o formato novo e o antigo), `src/simulacao/fichaJogadorFM.js` e `FichaJogadorFM.jsx` (aba **Atributos**), `src/treinador/GestaoElenco.jsx` (colunas de atributo), `src/treinador/tecnico.js` (passo 0 de semente).

### Passo 0 — semente em todas as partidas

`avancarCalendarioTecnico(c, acao, rng=sorteio)` recebe `Math.random` da tela. Trocar o padrão por `geradorTecnico(`${codigo}|${ano}|${data}|${chaveDoCompromisso}`)`, para que refazer o mesmo momento dê o mesmo resultado. Teste: avançar duas vezes a partir do mesmo save dá placares idênticos.

### Passo 1 — o conjunto de atributos

Escala exibida e guardada: **1 a 20**.

| Grupo | Atributos (linha) |
| --- | --- |
| Técnicos (14) | Cabeceio, Cruzamento, Desarme, Drible, Escanteios, Finalização, Lançamento longo (arremesso lateral fica fora), Marcação, Passe, Pênaltis, Primeiro toque, Chutes de longe, Cobrança de falta, Técnica |
| Mentais (14) | Agressividade, Antecipação, Bravura, Compostura, Concentração, Decisões, Determinação, Talento (flair), Liderança, Sem bola, Posicionamento, Trabalho em equipe, Visão, Empenho |
| Físicos (8) | Aceleração, Agilidade, Equilíbrio, Impulsão, Forma natural, Velocidade, Resistência, Força |
| Goleiro (11, substituem os técnicos de linha) | Alcance aéreo, Comando de área, Comunicação, Excentricidade, Manejo, Chute, Um contra um, Socos, Reflexos, Saídas, Reposição com as mãos |
| Ocultos (8) | Consistência, Jogos importantes, Propensão a lesão, Versatilidade, Pressão, Profissionalismo, Ambição, Temperamento |

Goleiro guarda 11 + Passe + Primeiro toque + 14 mentais + 8 físicos = 35; linha guarda 36.

### Passo 2 — geração e coerência com o OVR

1. **Molde por posição:** cada posição tem pesos 1–5 por atributo (tabela abaixo). Ex.: ATA pesa Finalização 5, Sem bola 5, Compostura 4, Primeiro toque 4, Aceleração 4, Cabeceio 3…
2. **Base determinística:** valor = molde + variação pelo ID (`hash(id|atributo)`), mais o **estilo** do mundo (artilheiro sobe Finalização/Sem bola; velocista sobe Aceleração/Velocidade; físico sobe Força/Impulsão/Cabeceio; criativo sobe Visão/Passe/Talento; técnico sobe Técnica/Primeiro toque/Drible; lutador sobe Empenho/Agressividade/Bravura).
3. **Ajuste ao OVR:** o mesmo método binário que já existe em `ajustarAtributosAoOvr` desloca todos os valores até a média ponderada pela posição devolver o OVR (convertido: `OVR ≈ 35 + média_ponderada_1a20 × 3,2`, a calibrar com a tabela da seção 14.1).
4. **Idade:** abaixo de 21, mentais −1 a −2; acima de 31, físicos −1 a −3 (Aceleração e Velocidade primeiro), mentais +1.
5. **Ocultos:** pelo ID e pelo traço (`leal` → Ambição baixa e lealdade alta; `mercenario` → Ambição alta; `estavel` → Temperamento alto). Profissionalismo e Determinação reaproveitam os valores atuais de `personalidadeAtletaHistoria` (35–90 → 1–20).
6. **CA/PA para exibição:** `CA = round((OVR − 35) × 2,95)` limitada a 1–200; `PA` pelo potencial. Exibidos como estrelas (0,5 a 5) **relativas ao elenco do seu clube**, como no FM.

### 14.1 Pesos iniciais por posição (1 = pouco, 5 = essencial; a calibrar)

| Atributo | GOL | ZAG | LAT/ALA | VOL | MC | MEI | PONTA | ATA/SA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Cabeceio | – | 5 | 2 | 3 | 2 | 1 | 1 | 4 |
| Cruzamento | – | 1 | 4 | 1 | 2 | 3 | 4 | 1 |
| Desarme | – | 5 | 4 | 5 | 3 | 1 | 1 | 1 |
| Drible | – | 1 | 3 | 2 | 3 | 4 | 5 | 4 |
| Finalização | – | 1 | 1 | 1 | 2 | 3 | 4 | 5 |
| Marcação | – | 5 | 4 | 4 | 2 | 1 | 1 | 1 |
| Passe | 2 | 3 | 3 | 4 | 5 | 5 | 3 | 2 |
| Primeiro toque | 2 | 2 | 3 | 3 | 4 | 5 | 4 | 4 |
| Técnica | – | 2 | 3 | 3 | 4 | 5 | 4 | 3 |
| Chutes de longe | – | 1 | 1 | 2 | 3 | 4 | 3 | 3 |
| Antecipação | 4 | 5 | 3 | 4 | 3 | 3 | 3 | 4 |
| Compostura | 3 | 3 | 2 | 3 | 4 | 4 | 3 | 4 |
| Concentração | 5 | 5 | 3 | 4 | 3 | 2 | 2 | 2 |
| Decisões | 4 | 4 | 3 | 5 | 5 | 5 | 3 | 3 |
| Posicionamento | 5 | 5 | 4 | 5 | 3 | 2 | 1 | 1 |
| Sem bola | – | 1 | 3 | 1 | 3 | 4 | 4 | 5 |
| Visão | 1 | 2 | 2 | 3 | 5 | 5 | 3 | 2 |
| Trabalho em equipe | 2 | 3 | 3 | 4 | 4 | 3 | 2 | 2 |
| Empenho | 1 | 2 | 4 | 4 | 4 | 2 | 3 | 2 |
| Aceleração | 2 | 2 | 4 | 2 | 2 | 3 | 5 | 4 |
| Velocidade | 1 | 3 | 4 | 2 | 2 | 3 | 5 | 4 |
| Agilidade | 4 | 2 | 3 | 2 | 3 | 4 | 4 | 3 |
| Força | 2 | 4 | 2 | 4 | 2 | 1 | 1 | 3 |
| Impulsão | 3 | 4 | 1 | 2 | 1 | 1 | 1 | 3 |
| Resistência | 1 | 2 | 4 | 4 | 4 | 3 | 3 | 2 |
| Reflexos, Um contra um, Manejo | 5 | – | – | – | – | – | – | – |
| Alcance aéreo, Comando de área | 4 | – | – | – | – | – | – | – |
| Comunicação, Saídas, Chute, Socos | 3 | – | – | – | – | – | – | – |

Atributos fora da tabela pesam 1 (ou zero onde está "–"). LAT/ALA = LD, LE, ALD, ALE; PONTA = PD, PE, ME, MD.

### Passo 3 — personalidade e PPMs

- **Personalidade descrita** pela combinação de ocultos (como no FM): Modelo de profissional, Profissional, Determinado, Ambicioso, Leal, Equilibrado, Temperamental, Pouco profissional, Mercenário etc. Regra por faixas (ex.: Profissionalismo ≥ 18 e Determinação ≥ 18 → "Modelo de profissional").
- **PPMs** (2 a 4 por atleta, deterministas pelo estilo e atributos): "Tenta chutes de longe", "Corta para dentro pela direita/esquerda", "Arranca com a bola", "Tenta passes em profundidade", "Fica atrás o tempo todo", "Vai à área adversária nas bolas paradas", "Gosta de driblar"… Na F1 são só informação; viram comportamento na F3.

### Save e migração

- Campo `atributosHistoria` ganha a versão `'2:'`: 36 caracteres (um por atributo, base 21, valores 1–20) + 8 ocultos = **44 caracteres**. Hoje são 32 (`'1:'` + 30). Aumento estimado: ~12 bytes × 9.500 atletas ≈ 110 KB sem compressão (≈ 2% do save de 2026) — dentro do limite de 5%.
- **Só grava** quem já tem atributos gravados hoje (evoluídos) e o seu elenco; os demais continuam como projeção pelo ID (zero bytes).
- `migrarFM` converte `'1:'` → `'2:'`: mapeia os 15 antigos para os novos (finalização → Finalização e Chutes de longe; passe → Passe; drible → Drible e Técnica; desarme → Desarme e Marcação; cruzamento → Cruzamento; reflexos → Reflexos; velocidade → Velocidade e Aceleração; resistência → Resistência e Forma natural; força → Força e Impulsão; agilidade → Agilidade e Equilíbrio; decisão → Decisões; posicionamento → Posicionamento e Antecipação; concentração → Concentração; visão → Visão; compostura → Compostura), escala `v20 = round((v99 − 1) × 19 / 98 + 1)`, completa os demais pelo molde e reajusta ao OVR.
- Aposentado **perde** o pacote de atributos (só `ovr` fica), reduzindo o save.

### Interface

- Aba **Atributos** na ficha FM do jogador (`FichaJogadorFM.jsx`): três colunas (Técnicos, Mentais, Físicos — ou Goleiro), números coloridos (1–5 vermelho, 6–10 laranja, 11–15 amarelo/verde, 16–20 verde-escuro/azul-diamante), **gráfico de radar** por grupo, CA/PA em estrelas, personalidade, PPMs, posições com nível (Natural, Competente, Improvisado) num mini-campo.
- Atletas **não observados** (fora do seu clube) mostram faixas (ex.: "12–16") — a névoa completa vem na F7; na F1 a faixa usa o conhecimento atual do scouting (observado = valor exato).
- Elenco: colunas configuráveis com atributos-chave da posição.

### IA

Sem mudança de comportamento (a força continua do OVR).

### Testes

- `tests/fm-atributos.test.mjs`: média ponderada reproduz o OVR (todas as posições, 1.000 atletas); geração determinística; codificar/decodificar; idade e estilo alteram o perfil no sentido certo.
- `tests/fm-migracao.test.mjs`: save v2 sem `fm` abre igual; `'1:'` vira `'2:'` sem mudar OVR; carreira antiga não é tocada.
- `tests/fm-semente-calendario.test.mjs`: passo 0.
- `tests/fm-ficha-atributos.spec.mjs`: aba Atributos em 390 e 1366 px, sem rolagem horizontal.
- Regressão: todas as specs atuais do treinador passam sem mudança de placar (a força não muda).

### Medição

Save, tempo de abertura da ficha (≤ 16 ms para montar), tempo da temporada (≤ +3%).

### Pronto quando

Ficha mostra os 36 atributos de qualquer atleta; OVR idêntico antes/depois para todos; saves antigos abrem; medições dentro do limite; CI verde; publicado e conferido.

### Riscos

- Divergência OVR × atributos se a fórmula de conversão for mal calibrada → teste de igualdade para todos os atletas.
- Valores "estranhos" (zagueiro com Finalização 18) → limites por molde (máximo 3 acima do molde para atributos de peso 1).

### Fora do escopo

Atributos mudarem o resultado das partidas (F3) e a evolução por atributo (F2).

---

## 15. F2 — Desenvolvimento, base e aposentadoria

**Objetivo.** Atletas evoluem **atributo por atributo**, com ritmo guiado por idade, distância até o potencial, personalidade, minutos jogados, treino e estrutura; jovens chegam por uma **peneira anual com data e país**; aposentadorias são anunciadas antes; ex-jogadores podem virar técnicos ou staff.

**Por quê.** Hoje a evolução é anual e começa pelo OVR; os atributos só acompanham. No FM, o que cresce são os atributos — o OVR (CA) é consequência. Isso torna cada jogador único (um ponta perde velocidade aos 31 mas ganha decisões).

**Onde.**
- Alterar: `src/simulacao/desenvolvimentoAtletaHistoria.js` (`evolucaoIndividualHistoria` passa a chamar a função por atributo), `perfilAtletaHistoria.js` (`evoluirAtributosHistoria`), `src/treinador/baseFormacaoV2.js` (peneira), `src/comum/lib.js` (`simularTemporadaMundo`, ramo `desenvolvimentoHistoria`), `src/treinador/mercadoTecnicosIA.js` (ex-jogadores).
- Novo: `src/treinador/fm/desenvolvimentoFM.js`, `src/treinador/fm/peneiraFM.js`, `src/treinador/fm/aposentadoriaFM.js`.

### Como funciona

1. **Orçamento de CA.** Cada passo calcula `ΔCA` (pode ser negativo):
   - fator idade: +1,0 até 20; +0,7 de 21 a 23; +0,35 de 24 a 26; 0 de 27 a 29; −0,4 de 30 a 32; −0,9 a partir de 33 (goleiros: tudo deslocado +3 anos);
   - folga até o PA: `(PA − CA) / PA`;
   - personalidade: `0,6 + 0,4 × (Profissionalismo + Determinação) / 40`;
   - minutos: 0,5 (sem jogar) a 1,2 (titular em nível alto); empréstimo em clube mais fraco conta minutos;
   - treino (F5) e estrutura de treino do clube (F9): até ±20%;
   - sorte com semente: ±15%.
2. **Distribuição pelos atributos.** O `ΔCA` vira pontos distribuídos: primeiro nos atributos do foco de treino (F5), depois nos da posição (pesos da 14.1), com limite de +2 por atributo por ano. Declínio: físicos primeiro (Aceleração, Velocidade, Agilidade, Resistência), mentais quase nunca caem antes dos 34.
3. **Novo OVR** = recalculado pelos atributos (fórmula da F1). Esse é o único ponto em que o OVR passa a ser **consequência**; nas demais regras do jogo, o OVR continua sendo o número lido.
4. **Ritmo.** Seu elenco: **um passo por mês** do calendário (datas do calendário em meses de 28 dias, como no departamento médico). Resto do mundo: **um passo anual equivalente** (soma dos 12 passos numa conta só), para não pesar.
5. **Mentor.** Um jogador de 28+ anos com Profissionalismo ≥ 15 do mesmo grupo de posição, se atribuído como mentor (F6), transfere 1 ponto/ano de Profissionalismo ou Determinação para até 3 jovens.

### Peneira (newgens)

- **Data por país:** Brasil em março, Argentina em março, Inglaterra em março, Espanha e Portugal em março/abril, Itália em abril, Alemanha em abril, França em março (tabela em `peneiraFM.js`, a calibrar).
- ***Youth rating* por país** (1–200, ex.: Brasil 175, França 170, Espanha 165, Argentina 165, Inglaterra 160, Alemanha 160, Portugal 155, Holanda 155, Itália 150…): eleva a faixa de PA dos jovens.
- **Instalações de base e recrutamento de jovens** (F9, 1–10) e **diretor da base** (F7): mudam quantidade, faixa de PA e personalidade (o diretor passa traços de personalidade e posição preferida aos garotos).
- A turma continua usando o mecanismo de `atualizarAcademiasV2` (3–5 por ano, pool de 12, só promovidos entram no cadastro). Muda a data e os fatores.
- Excepcionais (PA ≥ 170) continuam raros; nenhum clube tem garantia.

### Aposentadoria anunciada

- No meio da temporada, decisão por idade, nível, minutos e lesões (regra atual de `aposentarAtletaHistoria` adaptada); grava `vaiAposentar: {ano}`; notícia no feed; o atleta não renova; aposenta no fechamento.
- Ex-jogadores com Liderança + Determinação + Decisões altos (soma ≥ 45) entram no cadastro de técnicos IA ou de staff (F7) com atributos iniciais derivados dos mentais.

### Save e migração

- Seu elenco: atributos gravados (F1). Campo novo por atleta do seu elenco: `fm.dev = {mes, saldo}` (resto fracionário do ΔCA, para não perder evolução em passos pequenos). ~20 bytes × 30.
- Mundo: sem campos novos (passo anual).
- `vaiAposentar` só em quem vai sair (dezenas por ano).
- `migrarFM` v2: nada a converter; inicia `saldo = 0`.

### Interface

- Ficha: gráfico de **evolução de atributos** (setas verdes/vermelhas desde o início da temporada, como no FM), linha do CA.
- Relatório mensal "Desenvolvimento" na caixa de entrada (F10, antes disso no feed): quem cresceu e quem estagnou.
- Base: data da próxima peneira, relatório do diretor da base ("um dos melhores da história", "boa turma").

### IA

Clubes da IA promovem jovens pela mesma regra; clubes formadores (perfil institucional) recebem +1 nível nas instalações de base no cálculo.

### Testes

- Distribuição de evolução em 30 anos de mundo: média de OVR por idade, % de atletas acima de 90 e de newgens excepcionais dentro de faixas definidas (comparar com a linha de base atual; tolerância ±10%).
- Seu elenco: evolução mensal igual à anual equivalente (± arredondamento).
- Determinismo: mesmo save, mesma evolução.
- Aposentadoria: anúncio antes do fechamento; nenhum aposentado sem anúncio no v2-FM.

### Medição

Tempo do fechamento anual (≤ +10%), save (≤ +5%).

### Pronto quando

Atributos mudam de forma coerente ao longo de 10 temporadas simuladas; OVR do mundo mantém distribuição; peneira na data certa; aposentadorias anunciadas; CI verde.

### Riscos

Inflação ou deflação de OVR no longo prazo → teste de 30 anos com limites; custo de tempo → passo anual equivalente no mundo.

---

## 16. F3 — Motor de partida por lances

**Objetivo.** As partidas do seu time passam a ser decididas por **momentos de jogo** que usam os atributos dos jogadores em campo, a tática e o estado (condição, moral); resultado com estatísticas completas e **nota por jogador**. O mundo continua no Poisson atual.

**Por quê.** Hoje a força do time decide a taxa de gols e os atributos só escolhem quem fez o gol. No FM, a tática e os atributos produzem as chances. Sem isso, F4 (tática) e F5 (treino) não teriam efeito visível.

**Onde.**
- Novo: `src/treinador/fm/motorLancesFM.js` (motor), `src/treinador/fm/notasFM.js`, `src/treinador/fm/calibracaoMotorFM.js`.
- Alterar: `sessaoPartidaHistoria.js` (usar o motor FM quando `fm.versao ≥ 3`), `dinamicaPartidaHistoria.js` (cartões/lesões/trocas continuam), `finalizacoesHistoria.js` (formato da finalização reaproveitado), `PainelPartidaHistoria.jsx`.

### Como funciona

1. **Estrutura:** 90 minutos divididos em **~180 posses** (2 por minuto). Cada posse tem um dono (time A ou B) e uma **zona de início** (defesa, meio, ataque) e passa por até 3 etapas: construção → progressão → finalização.
2. **Cada etapa é um duelo** entre o jogador mais envolvido do ataque (escolhido pela função tática e pela zona) e o do adversário:
   `P(sucesso) = logística(β × (atributos_ataque − atributos_defesa) + ajustes_táticos + ajuste_de_mando)`.
   - construção: Passe, Primeiro toque, Visão, Compostura × Pressão (Empenho, Antecipação, Trabalho em equipe);
   - progressão: Drible/Aceleração/Técnica ou Passe/Visão (conforme PPM e instrução) × Desarme, Marcação, Posicionamento, Velocidade;
   - finalização: Finalização, Compostura, Chutes de longe ou Cabeceio × Posicionamento + goleiro (Reflexos, Um contra um, Manejo).
3. **Chance criada → xG.** O xG sai da situação (distância, cabeça/pé, contra-ataque, bola parada) usando a mesma escala de `finalizacoesHistoria` (0,06 / 0,16 / 0,32 / pênalti 0,76).
4. **Bolas paradas:** escanteios (Escanteios, Cabeceio, Impulsão × Alcance aéreo, Comando de área), faltas (Cobrança de falta), pênaltis (Pênaltis × Reflexos).
5. **Estado dinâmico:** condição cai por minuto (Resistência, Forma natural, instruções de pressão); moral e entrosamento ajustam a compostura e o trabalho em equipe (neutros até F5/F6).
6. **Calibração obrigatória:** depois do motor, um **fator de escala** por liga ajusta as taxas para que a média de gols, empates, vitórias do mandante e goleadas fique dentro das faixas medidas (`calibracaoHistoria.js` + Volume 2: 1.372 partidas de Bundesliga e La Liga). O motor nunca pode dar vantagem ao usuário.
7. **Notas por jogador:** começam em 6,5; somam ações (passes-chave, dribles certos, desarmes, finalizações, defesas, gols, assistências, erros que geram chance, cartões); limitadas 3,0–10,0.
8. **Semente:** `codigo|ano|data|partida`; a sessão manual guarda a semente e o minuto — recarregar no minuto 30 gera o mesmo restante do jogo se nada mudou.

### Save e migração

- Súmula da partida do usuário ganha: finalizações com autor, xG e minuto (já existe), **notas** (11 + reservas, 1 byte cada), estatísticas de time (posse, passes certos %, desarmes, faltas, escanteios). ~80 bytes por partida × ~60 partidas/ano.
- Partidas antigas não são recalculadas.

### Interface

- Painel da partida: placar, minuto, **campo 2D** com os lances (pontos de finalização e xG), estatísticas ao vivo, notas parciais.
- Pós-jogo: estatísticas, mapa de finalizações, melhor em campo, notas.
- Aba Estatísticas da ficha passa a ter notas reais por jogo.

### IA

Adversário usa as mesmas regras com a tática da sua identidade (F4).

### Testes

- **Calibração:** 10.000 partidas simuladas entre times de força igual e desigual: médias dentro das faixas (gols por jogo, % vitória mandante, % empate, distribuição de placares). Teste falha se sair da faixa.
- Nenhuma vantagem ao usuário: trocar os lados dá a mesma distribuição.
- Determinismo e recarga no meio da partida.
- Tempo: ≤ 30 ms por partida (computador).

### Pronto quando

Partidas do usuário usam os atributos, distribuição de placares calibrada, notas por jogador, sem regressão em copas/pênaltis/prorrogação; CI verde.

### Riscos

O mais alto do plano (calibração). Mitigação: fator de escala por liga e testes estatísticos automáticos; a F3 pode ser publicada atrás de uma opção "motor FM (beta)" dentro do `fm`.

---

## 17. F4 — Tática no padrão FM

**Objetivo.** Montar táticas como no FM26/27: formação **com bola e sem bola**, **funções** por posição com estrelas de adequação, **instruções** de equipe e individuais, **entrosamento** e **gritos** durante a partida; a IA dos técnicos escolhe postura de forma coerente.

**Por quê.** Hoje há 3 formações (que só mudam o peso de cada setor), 3 estilos e 3 planos de preparação. Com o motor da F3, a tática passa a mudar quem participa de cada lance e como.

**Onde.**
- Novo: `src/treinador/fm/taticaFM.js` (formações, funções, instruções, adequação), `src/treinador/fm/entrosamentoFM.js`, `src/treinador/TaticaFM.jsx` (tela).
- Alterar: `taticasTecnico.js` (continua para o modo não-FM), `preparacaoHistoria.js` (planos viram presets de instruções), `escalacaoPosicionalTecnico.js` e `alocacaoSetoresTecnico.js` (encaixe por função), `identidadeTaticaIAHistoria.js` (IA escolhe tática FM), `motorLancesFM.js` (consome as instruções).

### Como funciona

1. **Formações** (12 iniciais): 4-4-2, 4-4-2 losango, 4-3-3, 4-2-3-1, 4-1-4-1, 4-3-1-2, 4-5-1, 3-5-2, 3-4-3, 3-4-2-1, 5-3-2, 5-4-1. Cada uma com a forma **sem bola** (bloco) e **com bola** (ex.: 4-2-3-1 vira 2-3-5 atacando, com laterais subindo e volante entre os zagueiros).
2. **Funções** por posição (exemplos): Goleiro (goleiro, goleiro líbero); Zagueiro (zagueiro, zagueiro construtor, líbero); Lateral (lateral, ala, lateral invertido); Volante (volante de contenção, construtor recuado, segundo volante); Meia central (meia box-to-box, meia organizador, mezzala); Meia ofensivo (meia avançado, enganche, *shadow striker*); Ponta (ponta, ponta invertido, extremo); Atacante (centroavante, falso 9, pivô, atacante de área, atacante de pressão).
3. **Estrelas de adequação** (0–5) = média ponderada dos atributos-chave da função (tabela por função em `taticaFM.js`, partindo dos pesos da 14.1).
4. **Instruções de equipe:**
   - Com bola: mentalidade (muito defensiva → muito ofensiva), largura, passe (curto ↔ direto), ritmo, construção (pelo goleiro curto/longo), foco do ataque (centro, lados), cruzamentos, chutes de longe, contra-ataque.
   - Transição: contrapressão ou recompor; contra-ataque ou segurar.
   - Sem bola: altura da linha defensiva, linha de engajamento (pressão alta/média/baixa), intensidade de pressão, armadilha de impedimento, marcação mais apertada, forçar para dentro/fora.
   - Individuais: marcar fulano, pressionar mais/menos, chutar mais, driblar mais, ficar mais aberto.
5. **Efeito no motor (F3):** cada instrução mexe em probabilidades limitadas (ex.: pressão alta: +recuperações no ataque, −Resistência mais rápido, +risco de bola nas costas contra Velocidade adversária).
6. **Entrosamento tático** (0–100, por grupo: defesa, meio, ataque, e geral): sobe com treino tático (F5) e jogos na mesma tática; cai com muitas trocas de tática/escalação e chegada de reforços. Baixo entrosamento reduz Decisões e Trabalho em equipe efetivos no motor.
7. **Gritos** na partida (sessão manual): exigir mais, incentivar, acalmar, elogiar, demonstrar decepção, focar — efeito na moral de jogo por personalidade (F6; até lá, efeito pequeno e neutro).
8. **IA:** cada técnico IA tem formação preferida e mentalidade pela identidade tática; ajusta a mentalidade pelo placar e pela diferença de força (mais ofensiva quando perde em casa no fim; recua quando vence fora contra mais forte).

### Save e migração

- Seu time: até 3 táticas salvas (`fm.taticas[]`: formação, funções 11, instruções em bits, ~60 bytes cada) e entrosamento (4 números).
- IA: nada salvo (derivado da identidade).
- `migrarFM` v4: converte formação/estilo/plano atuais na tática FM mais próxima (ex.: 4-3-3 + ofensivo + "pressão alta" → 4-3-3 com mentalidade positiva e linha alta).

### Interface

Tela de tática com campo (com/sem bola lado a lado), arrastar jogadores, estrelas por função, painel de instruções em abas, aviso de adequação ruim, comparação com o adversário (F7 relatórios).

### Testes

Adequação calculada; instruções mudam estatísticas na direção esperada em 2.000 partidas (pressão alta → mais desarmes no campo de ataque e mais cansaço); calibração da F3 continua dentro da faixa com as táticas mais extremas; IA muda postura no fim de jogo.

### Pronto quando

Tática FM completa jogável no celular e no computador, efeitos medidos, sem quebrar a calibração; CI verde.

---

## 18. F5 — Treino, condição e lesões

**Objetivo.** Cronograma semanal de treinos, foco individual por atributo ou função, condição física e **ritmo de jogo** por atleta, lesões por propensão, carga e histórico — só no seu elenco; o mundo continua abstrato.

**Por quê.** Treino é o principal motor de desenvolvimento (F2) e de preparação para o jogo (F3/F4). Hoje são 3 planos de carga com bônus pequeno.

**Onde.**
- Alterar: `treinamentoHistoria.js` (planos atuais viram cronogramas prontos), `condicaoFisicaHistoria.js` (condição + ritmo), `departamentoMedicoHistoria.js` (propensão), `delegacaoHistoria.js` (treino delegado ao staff com atributos na F7).
- Novo: `src/treinador/fm/treinoFM.js`, `src/treinador/TreinoFM.jsx`.

### Como funciona

1. **Semana** com 3 períodos por dia × 7 dias; partidas ocupam o dia e o seguinte (recuperação).
2. **Sessões** (cada uma com carga e efeito): físico (resistência, força, velocidade), técnico (passe, finalização, drible), tático (entrosamento, posicionamento, instruções), bolas paradas, preparação para o adversário (bônus pequeno no jogo seguinte), recuperação, descanso, coletivo, jogo-treino.
3. **Cronogramas prontos:** equilibrado, intenso, recuperação, foco tático, foco físico (pré-temporada) — os 3 atuais continuam como presets.
4. **Foco individual:** um atributo ou uma função por atleta (ex.: "Finalização" ou "ponta invertido"): metade do ganho da F2 vai para ele.
5. **Carga** (0–100) por atleta: acumula pelas sessões e minutos; acima de 70 aumenta lesão; **condição** (0–100%) cai com jogo e treino e sobe com descanso (fórmula atual de fadiga por calendário, mais o efeito das sessões); **ritmo de jogo** (0–20) cai sem jogar e sobe com minutos e jogos-treino — baixo ritmo reduz Decisões/Compostura efetivos.
6. **Lesões:** probabilidade por minuto e por sessão = base × propensão a lesão (oculto F1) × carga × idade × histórico (lesão recente no mesmo lugar). Tipos e durações do departamento médico atual. Retorno com condição baixa e ritmo baixo.
7. **Qualidade do treino** = estrelas da comissão (F7) × instalações de treino (F9): multiplica o efeito das sessões (0,7 a 1,3).

### Save e migração

Por atleta do seu elenco (~30): carga, condição, ritmo, foco (4 bytes) + histórico de lesões (já existe compacto). Cronograma: 21 slots (1 byte). `migrarFM` v5: condição atual mantida; ritmo inicial pelo número de jogos recentes; foco vazio.

### Interface

Calendário semanal arrastável, presets, relatório semanal (quem melhorou, carga alta, risco de lesão), ícones de condição/ritmo na escalação.

### Testes

Carga alta aumenta lesões (estatístico); descanso recupera; ritmo cai sem jogar; foco concentra evolução; nada muda no mundo nem nos outros modos; desempenho da semana ≤ 5 ms.

### Pronto quando

Treino semanal com efeito mensurável no desenvolvimento e na partida, lesões coerentes; CI verde.

---

## 19. F6 — Vestiário, moral e comunicação

**Objetivo.** Moral individual com causas visíveis, promessas com prazo, conversas individuais e em grupo, preleção e intervalo, coletivas com efeito, hierarquia do elenco (líderes) e grupos sociais.

**Por quê.** No FM, gerir pessoas é metade do jogo. Hoje existe a convivência (papel, expectativa de minutos, moral individual simples, pedidos de saída) e uma moral única do time (`t.moral`).

**Onde.**
- Alterar: `convivenciaHistoria.js` (base de tudo), `imprensaHistoria.js`, `sessaoPartidaHistoria.js` (preleção/intervalo/gritos), `tecnico.js` (`t.moral` vira média).
- Novo: `src/treinador/fm/moralFM.js`, `promessasFM.js`, `hierarquiaFM.js`, `ConversasFM.jsx`.

### Como funciona

1. **Moral individual** (péssima, ruim, normal, boa, muito boa, excelente; interna 0–100) com lista de **causas** (minutos × status prometido, resultados, desempenho, contrato, conversas, promessas, interesse de outros clubes, entrada de concorrente na posição).
2. **Status no elenco:** jogador-chave, titular, rotação, reserva, jovem promissor, reserva emergencial (amplia os 3 papéis atuais). Vem do contrato e da conversa.
3. **Promessas** com prazo: dar mais minutos, contratar reforço numa posição, deixar sair por proposta razoável, renovar, subir para o time principal. Cumprida → moral e confiança sobem; quebrada → moral cai, influência negativa no grupo, pedido de saída.
4. **Conversas individuais:** elogiar desempenho/treino, criticar, cobrar, discutir status, falar sobre interesse de outro clube. Resultado pela personalidade (Temperamento, Pressão, Profissionalismo) e pela confiança no técnico.
5. **Preleção e intervalo:** tom (calmo, assertivo, apaixonado, agressivo) + mensagem (esperar vitória, sem pressão, faça orgulhar…), efeito por jogador conforme personalidade e situação; gritos (F4) durante o jogo.
6. **Coletivas:** antes e depois de jogos importantes; respostas alteram moral do elenco, relação com a diretoria e com a torcida (F9), e a do técnico adversário.
7. **Hierarquia:** influência (líder da equipe, muito influente, influente) por Liderança, tempo de clube, idade, status e reputação; capitão e vice escolhidos pelo técnico; líderes espalham sua moral.
8. **Grupos sociais:** núcleo, por nacionalidade/idioma, por idade e por tempo de clube; atletas isolados ficam com moral mais instável.
9. **Dinâmica:** satisfação geral do grupo com o técnico (ótima a crítica) — entra na escada de segurança (F9).

### Save e migração

Por atleta do seu elenco: moral (1 byte), status (1), confiança no técnico (1), promessas ativas (lista curta com prazo), últimas 8 causas (já há janela de 8 partidas). Elenco: hierarquia e grupos são derivados (não salvos). `migrarFM` v6: moral inicial = moral individual atual; `t.moral` passa a ser calculada (compatível).

### Interface

Aba Vestiário/Dinâmica (hierarquia, grupos, satisfação), ficha do atleta com causas da moral, conversa em diálogo com opções, tela de preleção antes da partida.

### Testes

Quebrar promessa reduz moral; líder com moral baixa contamina o grupo; moral afeta compostura no motor (limitado); nenhum efeito fora do Treinador FM.

### Pronto quando

Moral explicada por causas, promessas e conversas funcionando, preleção com efeito; CI verde.

---

## 20. F7 — Comissão técnica, delegação e observação

**Objetivo.** Staff com atributos (como o FM), mercado de staff, responsabilidades delegáveis com conselhos filtrados pelo **julgamento** de quem aconselha; olheiros com região, custo e relatórios; **névoa de atributos** para atletas de fora até serem observados.

**Por quê.** Hoje há 3 cargos de bônus fixo e uma comissão nominal; o scouting tem créditos e faixas, mas não há conhecimento acumulado por atleta.

**Onde.**
- Alterar: `comissaoTecnico.js`, `comissaoNominalHistoria.js`, `comissaoIAHistoria.js`, `delegacaoHistoria.js`, `scoutingHistoria.js`, `contratoScoutingHistoria.js`, `ScoutingHistoria.jsx`.
- Novo: `src/treinador/fm/staffFM.js`, `conhecimentoFM.js`, `StaffFM.jsx`.

### Como funciona

1. **Cargos:** auxiliar técnico, treinadores (ataque, defesa, físico, goleiros, base), preparador físico, fisioterapeuta, médico, olheiros (até N por orçamento), chefe de scouting, analista de desempenho, diretor da base.
2. **Atributos de staff (1–20):** Treino (Ataque, Defesa, Físico, Goleiros, Mental, Tático, Técnico, Trabalho com jovens); Conhecimento (Avaliar habilidade, Avaliar potencial, Conhecimento tático); Médico (Fisioterapia, Ciência esportiva); Mental (Adaptabilidade, Determinação, Disciplina, Gestão de pessoas, Motivação). Gerados para ex-jogadores (F2) e para o cadastro de técnicos IA.
3. **Estrelas de treino** por categoria = média dos atributos dos treinadores responsáveis, multiplicam a qualidade do treino (F5).
4. **Delegação:** treino, preleção em jogos menores, coletivas, amistosos, renovações da base, negociações de saída — cada uma com o responsável e um **conselho** cuja qualidade depende do Julgamento.
5. **Conhecimento por atleta** (0–100%): começa pelo nível de conhecimento da região/liga do olheiro e da sua; sobe com observação (relatórios), jogos contra e tempo; atributos aparecem como faixas que **estreitam** com o conhecimento (ex.: 30% → faixa de 6 pontos; 100% → valor exato).
6. **Relatórios:** nota de habilidade e de potencial em estrelas (erro conforme Avaliar habilidade/potencial do olheiro), prós e contras, recomendação (contratar, observar mais, não vale).
7. **Limites:** conhecimento guardado só para quem foi observado (limite de ~400 atletas, descartando os mais antigos), para não inchar o save.

### Save e migração

Staff contratado (~15 pessoas × atributos 18 bytes); conhecimento: `{id: %}` até 400 entradas (~2,4 KB). `migrarFM` v7: cargos atuais viram staff com atributos equivalentes (auxiliar 12–14…); créditos de scouting atuais convertidos em conhecimento inicial.

### Interface

Aba Staff (lista, atributos, contratos, responsabilidades), mercado de staff, aba Scouting com mapa de regiões, relatórios em cartões, faixas nos atributos da ficha.

### Testes

Qualidade de treino segue as estrelas; olheiro ruim erra mais (estatístico); névoa some com 100%; limite de conhecimento respeitado; save dentro do limite.

### Pronto quando

Staff com atributos influenciando treino e relatórios, névoa funcionando; CI verde.

---

## 21. F8 — Mercado e IA de transferências

**Objetivo.** Negociações completas (cláusulas, parcelas, bônus, empresários, prazo final da janela), pedidos de saída ligados à moral, e uma IA que contrata pelo que falta no elenco **por função e atributos**, avaliando sempre o **pacote total** do negócio.

**Por quê.** O mercado atual já é sólido (compra, venda, empréstimo com opção, inscrições, central, IA por posição e folha), mas negocia só valor e salário, e a IA escolhe pelo OVR.

**Onde.**
- Alterar: `mercadoTecnico.js`, `centralTransferencias.js`, `planejamentoElencosIA.js`, `contratosIA_V2.js`, `emprestimoHistoria.js`, `janelaRecrutamentoHistoria.js`, `inscricoesMercadoHistoria.js`, `lib.js` (IA do mundo).
- Novo: `src/treinador/fm/negociacaoFM.js`, `clausulasFM.js`, `empresariosFM.js`, `iaRecrutamentoFM.js`.

### Como funciona

1. **Dois valores:** valor de **transferência** (pedido pelo clube) e valor do **contrato** (salário × anos + luvas + bônus). O clube vendedor pede mais a rivais, a clubes ricos e quando o atleta é essencial ou tem contrato longo.
2. **Cláusulas de transferência:** parcelas (até 3 anos), bônus por jogos/gols/títulos, percentual de revenda, opção de recompra, cláusula de rebaixamento, empréstimo com opção ou obrigação de compra, contribuição salarial no empréstimo.
3. **Cláusulas de contrato:** multa rescisória (geral, para clubes estrangeiros, para clubes maiores), aumento anual, bônus de assinatura, bônus por gol/jogo/clean sheet, cláusula de minutos (ligada ao status da F6), opção de extensão.
4. **Empresários:** cada atleta tem um empresário (agência do cadastro, determinística) com traços (ganancioso, cooperativo, influente) que puxam a comissão e o salário pedido.
5. **Pacote total:** a decisão (sua e da IA) compara custo total em 3 anos (taxa + salários + bônus prováveis + comissão) com o orçamento e a folha — evita a brecha de "taxa baixa e salário absurdo".
6. **Prazo final (Dia D):** últimos dias da janela com mais propostas e decisões rápidas; negócios em aberto caem quando a janela fecha.
7. **IA de recrutamento:** cada clube calcula lacunas por **função** (pela tática da identidade do técnico, F4) e procura atletas com adequação alta dentro do orçamento, idade-alvo (perfil institucional) e conhecimento (a IA também tem névoa: escolhe pelo que "sabe", com erro).
8. **Pedidos de saída:** ligados à moral (F6), ao status, à ambição e ao interesse de clubes maiores; o atleta pode forçar a saída se a promessa foi quebrada.

### Save e migração

Cláusulas e bônus guardados **só em contratos ativos** do seu clube e nos negócios do ano (lista compacta); empresário derivado do ID (0 bytes). Negociações em andamento: só durante a janela. `migrarFM` v8: contratos atuais viram contratos FM sem cláusulas.

### Interface

Tela de negociação em etapas (proposta ao clube → termos pessoais com o empresário), contra-propostas, histórico do negócio, painel do Dia D, ficha com cláusulas do contrato.

### Testes

IA contrata por lacuna de função (cenários fixos); pacote total impede contratos absurdos; parcelas e bônus debitados nas datas certas; mercado mundial mantém volume e distribuição de transferências (comparação com a linha de base, ±15%).

### Pronto quando

Negociações com cláusulas e empresários, IA por função, Dia D, sem quebrar finanças; CI verde.

---

## 22. F9 — Clube, diretoria, torcida e instalações

**Objetivo.** Visão do clube em partes com níveis de obrigação, **confiança por área** (notas A+ a F), escada de segurança no cargo, pedidos à diretoria, **tipos de dono**, torcida em grupos e **instalações** 1–10 que mexem no treino e na base.

**Por quê.** Hoje há metas por tamanho do clube, pacto com a diretoria, perfil institucional, finanças v2 e notas 0–100 de diretoria e torcida — funciona, mas não explica por que você seria demitido nem deixa negociar.

**Onde.**
- Alterar: `exigenciasTecnico.js` (metas → visão), `perfilInstitucional.js` (base dos tipos de dono e da visão), `financasClubesV2.js` (orçamentos), `tecnico.js` (risco de demissão), `FinancasClubeV2.jsx`.
- Novo: `src/treinador/fm/visaoClubeFM.js`, `confiancaFM.js`, `instalacoesFM.js`, `torcidaFM.js`, `ClubeFM.jsx`.

### Como funciona

1. **Visão do clube** (gerada pelo perfil institucional e pelo tamanho): objetivos de curto prazo (competição na temporada), médio prazo (5 anos: subir, estabilizar, ganhar a liga) e cultura (jogar ofensivo, usar jovens da base, contratar jovens para revender, manter as finanças). Cada um com nível: **obrigatório**, importante, desejável.
2. **Confiança por área**, com nota de A+ a F: resultados da liga, copas, contratações, finanças, estilo de jogo, desenvolvimento de jovens, relação com a torcida, vestiário (F6). Média → confiança geral.
3. **Escada de segurança:** muito segura → segura → estável → insegura → muito insegura → demissão; cada degrau tem gatilhos (sequências de derrotas, objetivo obrigatório falhando, coletivas ruins). Reunião com a diretoria antes da demissão (já existe a reunião de emergência).
4. **Pedidos à diretoria:** mais orçamento, melhorar instalações, filiar clube (parcerias de empréstimo), contratar staff, mudar o objetivo — aceita conforme confiança, caixa e tipo de dono.
5. **Tipos de dono:** benfeitor, investidor, associativo (sócios), empresário (lucro), estatal — mudam paciência, orçamento e reação a pedidos.
6. **Torcida** em grupos (fanáticos, tradicionais, casuais, modernos, de longe): cada grupo valoriza coisas diferentes (vencer clássicos, jovens da casa, contratações de impacto, estilo); a nota da torcida entra na confiança.
7. **Instalações** (1–10): treino, base (instalações e recrutamento), estádio (capacidade e receita). Mexem na qualidade de treino (F5), no PA dos jovens (F2) e nas finanças; melhoram por pedido e levam meses/anos.

### Save e migração

Visão e nível por clube derivados (0 bytes); confiança do seu clube por área (8 bytes); instalações por clube: derivadas do perfil e força, salvas só quando mudam (lista curta); pedidos em andamento. `migrarFM` v9: notas atuais de diretoria/torcida viram confiança inicial; pacto atual vira o objetivo de curto prazo.

### Interface

Aba Clube: visão, confiança com notas por área e explicação, escada de segurança, dono, torcida, instalações e pedidos.

### Testes

Demissão sempre precedida de degraus; objetivo obrigatório pesa mais; instalações alteram treino/base na direção certa; clubes da IA demitem técnicos com a mesma régua.

### Pronto quando

Você sabe exatamente por que está seguro ou ameaçado e pode negociar com a diretoria; CI verde.

---

## 23. F10 — Portal do treinador e interface final

**Objetivo.** Unificar tudo numa experiência FM: **caixa de entrada** com mensagens que pedem ação e **travam o avanço** quando obrigatórias, botão **Continuar** com ritmos de avanço, histórico de navegação (voltar/avançar), tabelas configuráveis e atalhos.

**Por quê.** Cada fase entrega sua parte da interface; a F10 consolida para o jogo fluir sem procurar decisões em várias abas.

**Onde.**
- Alterar: `CentroTreinador.jsx`, `CentralDecisoesHistoria.jsx`, `centralDecisoesHistoria.js`, `feedHistoria.js`, `CarreiraTecnico.jsx`.
- Novo: `src/treinador/fm/portalFM.js`, `CaixaEntradaFM.jsx`, `navegacaoFM.js`, `TabelaConfiguravelFM.jsx`.

### Como funciona

1. **Caixa de entrada:** mensagens geradas pelos sistemas (lesão, relatório de olheiro, proposta, pedido de conversa, reunião da diretoria, fim de prazo de promessa, peneira, relatório mensal de desenvolvimento, convite de seleção). Prioridade e categoria. Algumas **exigem resposta** e bloqueiam o Continuar.
2. **Continuar:** avança até o próximo compromisso ou pendência; **ritmo** configurável (parar em todo dia, só em jogos, só em decisões importantes) e opção de delegar o que não for decidido.
3. **Navegação:** todo nome é link (já existe), voltar/avançar entre telas com histórico, busca global.
4. **Tabelas configuráveis:** escolher colunas no elenco, no mercado e no scouting (atributos, condição, moral, contrato, valor), salvar visões.
5. **Celular primeiro:** barra inferior, gestos, tabelas roláveis com primeira coluna fixa.

### Save e migração

Mensagens não lidas e pendências (lista curta, podada por idade); preferências de ritmo e de colunas. `migrarFM` v10: pendências atuais da central de decisões viram mensagens.

### Testes

Pendência obrigatória bloqueia o Continuar; ritmo respeitado; acessibilidade (teclado, leitores de tela); specs em 390 e 1366 px sem rolagem horizontal.

### Pronto quando

Uma temporada inteira jogável só pelo Portal e Continuar, sem precisar procurar abas; CI verde.

---

## 24. Ordem, dependências, custo e decisões pendentes

### 24.1 Ordem e dependências

| Fase | Depende de | Tamanho | Janelas de 5 h (estimativa) |
| --- | --- | --- | --- |
| F1 Atributos e ficha | — | Grande | 1,5 a 2 |
| F2 Desenvolvimento e base | F1 | Média | 1 a 1,5 |
| F3 Motor de lances | F1 | Muito grande | 2 a 3 |
| F4 Tática | F3 | Muito grande | 2 a 3 |
| F5 Treino | F3, F4 | Grande | 1,5 a 2 |
| F6 Vestiário | F1, F5 | Grande | 1,5 a 2 |
| F7 Staff e observação | F1, F5 | Média | 1 a 1,5 |
| F8 Mercado | F1, F7 | Muito grande | 2 a 3 |
| F9 Clube e diretoria | F6 | Média | 1 a 1,5 |
| F10 Portal | todas | Média | 1 a 1,5 |

Total estimado: **15 a 22 janelas de 5 horas**. A estimativa será revista ao final da F1 com o custo real.

### 24.2 Decisões pendentes do usuário

1. **Carreiras em andamento:** recomendação da seção 13, item 3 (novas já em FM; v2 existentes com convite opcional; antigas intactas).
2. **Escala exibida:** 1–20 como o FM (recomendado) ou 1–99 como o resto do jogo.
3. **Motor FM (F3) como opção beta** antes de virar padrão: recomendado.
4. **Simplificar F9/F10** se o custo apertar.

### 24.3 Como usar este dossiê

- Antes de cada fase: reler o capítulo da fase e o 13; abrir a branch; medir a linha de base.
- Durante: seguir "O que muda" e "Como funciona"; qualquer desvio é anotado no capítulo da fase.
- Depois: preencher no capítulo da fase uma linha **Estado** (implementado / testado localmente / CI verde / publicado e conferido, com data e PR).
