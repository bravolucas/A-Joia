# Plano — Técnico História no padrão Football Manager

> **Atualização 10/12/2026:** o guia completo do jogo e o plano detalhado F1–F10 estão em `docs/DOSSIE_A_JOIA.md`, que substitui o dossiê citado abaixo. Este arquivo continua valendo pela linha de base de desempenho (seção 1) e pelas regras de save; a matriz de lacunas foi corrigida no capítulo 12 do dossiê.


Fase 0 (diagnóstico e plano). Escrito em 08/12/2026 sobre o `main` em `993e4ca`.

> **Atenção:** o `docs/DOSSIE_FOOTBALL_MANAGER.md` citado no pedido **não estava no repositório** quando este plano foi escrito (nem no `main` remoto). As referências a capítulos (Cap. 4, 5, 9, 10-B, 11-B) vêm do texto do pedido; os números de FM usados aqui são o conhecimento geral do jogo e devem ser **conferidos contra o dossiê** antes da F1. Quando o arquivo entrar, este plano ganha uma revisão curta (seção 7).

## 0. Escopo e fronteiras

| Modo | O que acontece neste trabalho |
| --- | --- |
| **Técnico História** (pós-aposentadoria do História **e** "Modo Treinador" direto, `treinadorDireto` em `ModoRapido.jsx`) | Recebe todos os sistemas FM. Os dois caminhos já chegam ao mesmo estado (`c.tecnico.modalidade==='historia'`, `motorTecnicoVersao===2`); a ativação FM fica no mesmo ponto para os dois. |
| Técnico Express (`tecnicoExpress`) | Fora do escopo. Só não pode quebrar: compartilha `motorPartidaTecnico.js`, `mercadoTecnicosIA.js` e o universo compacto. |
| Jogador História, Jogador Express, Modo Carreira completo, Desafios | Comportamento idêntico. Atenção: o jogador História usa o **mesmo `c.mundo`** que o técnico herda; nada de FM pode ser gravado no mundo enquanto a carreira estiver na fase de jogador. |
| Carreiras técnicas legadas (sem `motorTecnicoVersao===2`) | Continuam no fluxo antigo. Não recebem FM. |

**Chave única de ativação:** `c.tecnico.fm = {versao: N, ...}`. Todo código novo testa `t.fm?.versao>=X`. Sem esse campo, o jogo se comporta exatamente como hoje.

## 1. Linha de base medida (antes de qualquer mudança)

Script novo: `node --expose-gc scripts/medir-treinador-historia.mjs <anos>` (Node, desktop; o celular costuma ser 4–6× mais lento). Carreira direta, clube inicial sorteado pelo próprio jogo (Operário-PR → Maringá).

| Temporada | Simular o ano | Serializar (LZ) | Save compactado | JSON sem arquivo | `mundo` | Atletas (ativos) | Heap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2026 | 5,6 s | 6,6 s | 5,4 MB | 10,8 MB | 10,1 MB | 9.513 (9.480) | 49 MB |
| 2027 | 6,1 s | 10,1 s | 9,1 MB | 12,9 MB | 11,9 MB | 9.547 (9.471) | 69 MB |
| 2028 | 6,9 s | 15,6 s | 12,8 MB | 14,8 MB | 13,5 MB | 9.634 (9.432) | 86 MB |
| 2029 | 7,2 s | 16,1 s | 16,6 MB | 16,7 MB | 15,1 MB | 9.758 (9.362) | 104 MB |

Observações:
- O mundo tem **407 clubes em 22 ligas** e ~**9,5 mil atletas ativos**; um atleta recém-gerado ocupa ~380 bytes de JSON, ~1 KB depois de algumas temporadas (histórico próprio).
- O mundo cresce ~1,7 MB por ano e o heap ~17 MB por ano. O peso grande continua sendo o arquivo histórico (já separado no IndexedDB).
- "Serializar" inclui a compactação LZ do arquivo inteiro; no navegador o arquivo só é regravado no fechamento da temporada.
- Linha de base dos testes: seção 8.

### Orçamento que me comprometo a respeitar

| Medida | Limite por fase | Limite acumulado F1–F10 (carreira de 10 anos) |
| --- | --- | --- |
| Save compactado | +5% | +20% |
| `mundo` em JSON | +7% | +15% |
| Tempo de simular uma temporada | +10% | +25% |
| Heap após 10 temporadas | +8% | +20% |
| Uma partida do usuário no motor novo (F3) | ≤ 30 ms no desktop (≈ 150 ms no celular) | — |

Cada PR traz a tabela "antes/depois" do script acima (4 e 10 anos) e uma carreira longa simulada de 30+ anos em teste.

## 2. Matriz de lacunas

Esforço: P (1–2 dias), M (3–6 dias), G (1–2 semanas). Risco: S = save, D = desempenho.

| Sistema | O que o FM faz | O que o A JOIA tem hoje | O que fazer | Esforço | Risco |
| --- | --- | --- | --- | --- | --- |
| **Atributos e CA/PA** | 36 atributos 1–20 de linha (14 técnicos, 14 mentais, 8 físicos) ou 13 de goleiro + mentais e físicos; CA/PA 1–200; a CA é um orçamento gasto pelos pesos da posição. | Só `ovr`, `potencial`, `posicao`, `posicoesSecundarias`, `picoIdade`, `profissionalismo` (só na base v2), `traco` e `estilo` de mundo (`lib.js:gerarMundoJogadores`, `completarCarenciasMundo`; `baseFormacaoV2.js:criarJovemBaseV2`). O jogador do usuário (modo jogador) tem 6 atributos próprios (`NUM_ATTRS`), que **não** se misturam com o mundo. | Módulo novo `src/treinador/fm/atributos.js`: conjunto completo do FM, empacotado em texto (1 caractere por atributo). CA/PA derivados de `ovr`/`potencial` por função monotônica e reversível; `ovr` continua sendo o valor que todo o resto do jogo lê, recalculado da CA. Distribuição por pesos de posição (Cap. 4). | G | S médio (+~0,6 MB no mundo; mitigado pelo empacotamento) |
| **Ocultos e personalidade** | Consistência, Jogos importantes, Propensão a lesão, Versatilidade, Adaptabilidade, Ambição, Controvérsia, Lealdade, Pressão, Profissionalismo, Desportivismo, Temperamento; rótulo de personalidade derivado; PPMs. | `profissionalismo` (35–90) só nos jovens v2; `traco` de mundo (leal, ambicioso, mercenário…) usado no mercado da IA. | Ocultos empacotados junto dos atributos. Rótulo derivado (Profissional Modelo, Perfeccionista, Determinado…) numa tabela de regras. PPMs simples (6–10) por posição. `traco` antigo vira semente de Lealdade/Ambição para manter o comportamento do mercado da IA. | M | S baixo |
| **Desenvolvimento e envelhecimento** | Evolução contínua (checagens frequentes), guiada por idade, folga até o PA, personalidade, treino, minutos e nota; físicos caem primeiro depois dos 30. | Anual: `lib.js:simularTemporadaMundo` (variação por pico) e `baseFormacaoV2.js:evoluirAtletaV2` (folga, uso, profissionalismo, estrutura). Preparador da comissão dá +1. | F2: função única de desenvolvimento por atributo. Elenco do usuário evolui mês a mês (datas do calendário). Resto do mundo roda a mesma função 12 vezes no fechamento anual (mesmo resultado, um laço só). | G | D médio (9,5 mil × 12 passos; estimado < 150 ms/ano) |
| **Newgens e peneira** | Peneira anual por país em data fixa, *youth rating* da nação, instalações e recrutamento da base, diretor da base (formação preferida e personalidade passam aos garotos). | Academias v2 com turmas de 3–5 jovens/ano, pool de 12, estrutura por clube, potencial em faixas (`baseFormacaoV2.js:atualizarAcademiasV2`, `potencialNewgenV2`). Sem data, sem país, sem staff. | F2: data da peneira por país; tabela de *youth rating* por nação; instalações de base (do F9) e diretor da base (do F7) alteram faixa de PA e personalidade; personalidades negativas só em newgens. | M | S baixo |
| **Aposentadoria** | Anunciada com antecedência; ex-jogadores viram staff/técnicos. | Sorteio anual a partir dos 34 (`lib.js`, ~linha 2063). Técnicos IA criados do zero (`mercadoTecnicosIA.js`). | F2: decisão de aposentadoria tomada no meio da temporada e anunciada (notícia); grava `vaiAposentar`. Ex-jogadores com bons mentais entram no cadastro de técnicos IA/staff. Ao se aposentar, o atleta **perde o pacote de atributos** (só `ovr` fica) para o save não crescer. | M | S baixo (reduz o save) |
| **Motor de partida** | Simulação por momentos com atributos efetivos, decisões e execução; xG; notas. | Poisson por força (`simulacao/motorPartidaTecnico.js`), sem vantagem do usuário; lances narrados derivados depois (`lancesMundo.js`). Partidas do usuário no calendário usam `Math.random` quando chamadas pela tela (`tecnico.js:avancarCalendarioTecnico`, `rng=sorteio`). | F3: motor de momentos só nas partidas do usuário (Cap. 11-B), Poisson continua no mundo. Semente fixa por partida (corrige o sorteio pela tela). Saída: placar, lances, estatísticas, notas. Calibração automática em teste. | G | D médio (meta ≤ 30 ms/partida) |
| **Tática** | Formações com e sem bola, papéis e funções com estrelas de adequação, instruções de equipe e individuais, entrosamento tático, gritos. | 3 formações e 3 estilos que só redistribuem peso por setor (`taticasTecnico.js`), escalação posicional (`escalacaoPosicionalTecnico.js`, `alocacaoSetoresTecnico.js`), prévia do onze. | F4: formações com/sem bola, papéis por posição com estrelas calculadas pelos atributos, instruções que entram no motor F3, entrosamento por área (8 grupos), ajustes e gritos durante a partida. IA escolhe postura por tabela e forma (Cap. 10-B). | G | S baixo |
| **Treino** | Cronograma semanal, sessões, estrelas dos treinadores, sobrecarga, treino individual, condição e ritmo, lesões. | Nada por jogador. Preparação da temporada em cartas (`pretemporadaRapida.js`). Lesões só no motor do modo jogador/completo (`TIPOS_LESAO`). | F5: estado dinâmico (condição, ritmo, lesão, carga) **só do elenco do usuário**; cronogramas prontos + editor simples; estrelas de treinador; lesões por propensão/carga/histórico; mundo abstrato. | G | S baixo (≈ 30 atletas) |
| **Vestiário e moral** | Moral individual, promessas, conversas, reuniões, preleção, coletivas, hierarquia e grupos sociais. | Moral única do time (`t.moral`), torcida e diretoria; reunião de emergência; personagens e rival. | F6: moral por jogador (elenco do usuário), tempo de jogo no contrato, promessas com prazo, conversas e preleção com efeito por personalidade, líderes e grupos sociais. `t.moral` passa a ser a média (mantém compatibilidade). | G | S baixo |
| **Staff e delegação** | Comissão com atributos, responsabilidades delegáveis, conselhos filtrados pelo julgamento. | 3 cargos sem atributos com bônus fixos (`comissaoTecnico.js`). | F7: staff com atributos (treino, mentais, conhecimento, médico, julgamento), mercado de staff, delegação (treino, coletivas, amistosos, renovações da base), relatórios. Cargos antigos migram para staff equivalente. | M | S baixo |
| **Observação e névoa** | Atributos de fora aparecem em faixas até serem observados; olheiros com alcance e custo. | Mercado mostra `ovr` exato de todos. | F7: conhecimento por jogador (0–100%) só para os observados (limite e descarte dos mais antigos); faixas na ficha; olheiros com região, custo e relatório. | M | S baixo (lista limitada) |
| **Mercado e IA de transferências** | IA recruta por lacunas de posição/atributos e estilo do técnico; valor de contrato × valor de transferência; preço maior para rico/rival; cláusulas; empresários; Dia D; pedidos de saída; avaliação do pacote total. | Mercado do usuário (`mercadoTecnico.js`: contratar, vender, renovar, empréstimo, ofertas), central (`centralTransferencias.js`), planejamento da IA por posição, folha e perfil (`planejamentoElencosIA.js`), finanças v2. | F8: IA escolhe por atributos do papel desejado; dois valores; cláusulas (multa, revenda, bônus, parcelas, empréstimo com opção); empresários; janela com prazo final; pedidos de saída ligados à moral. Avaliação sempre do pacote inteiro (evitar a brecha do FM24, Cap. 9). | G | S médio (cláusulas guardadas só nos contratos ativos) |
| **Técnicos IA** | Técnicos com atributos, estilo e carreira; mercado de técnicos. | Cadastro persistente com reputação, passagens, demissões e contratações (`mercadoTecnicosIA.js`, `tecnicosMundo.js`, central `CentralTecnicosIA.jsx`). | F4/F7: atributos de técnico (os do staff) e estilo tático preferido; o estilo entra na postura da IA (F4) e no recrutamento (F8). | M | S baixo |
| **Clube, dono, finanças, visão, metas, torcida** | Visão em 3 partes com níveis de obrigação, confiança por área com notas, escada de segurança no cargo, pedidos à diretoria, tipos de dono, torcida em 6 grupos, instalações 1–10, Squad Cost Ratio. | Metas por tamanho de clube e risco de demissão (`exigenciasTecnico.js`), perfis institucionais (`perfilInstitucional.js`), finanças com receitas, dívida e teto (`financasClubesV2.js`), diretoria/torcida em 0–100. | F9: reaproveitar os dois módulos; acrescentar visão, confiança por área (A+ a F), escada de segurança, pedidos, tipos de dono, perfil de torcida e instalações. | G | S baixo |
| **Interface** | Portal/caixa de entrada com mensagens que pedem ação e travam o avanço; Continue Flow; todo nome é link; voltar/avançar; tabelas configuráveis. | Central com 7 áreas (`CentroTreinador.jsx`), calendário contínuo, links no padrão FM no modo rápido, decisões por cartas. | Peças em cada fase (ficha do jogador na F1, tática na F4…). F10 consolida Portal, pendências, presets de ritmo, histórico de navegação e tabelas. Celular primeiro, azul-diamante, movimento reduzido. | G | D baixo |
| **Níveis de detalhe do mundo** | Ligas jogáveis/vistas/só resultados. | Tudo é simulado do mesmo jeito; o mundo é anual. | Três níveis: **1** clube do usuário (estado diário completo); **2** liga do usuário e ligas com atributos (atributos e desenvolvimento, sem estado diário); **3** resto (Poisson, ajustes anuais). | M | Reduz D |

## 3. Decisões de arquitetura (recomendadas)

1. **`ovr` continua a fonte que o resto do jogo lê.** A CA é derivada de `ovr` por uma função monotônica (proposta inicial: `CA = round((ovr−35)×2,95)`, limitada a 1–200; 99 → 189, 90 → 162, 75 → 118, 60 → 74). Atributos são gastos dessa CA. Quando o desenvolvimento FM muda atributos, a CA e o `ovr` são recalculados e regravados. Resultado: força dos clubes, mercado da IA, economia, seleções e Express não percebem a mudança na F1. A calibração do mapeamento fica no dossiê (Cap. 4).
2. **Atributos empacotados** em texto: 1 caractere por atributo (`A`=1 … `T`=20), na ordem fixa de uma tabela versionada. Campos novos no atleta: `fa` (atributos, 36 caracteres), `fo` (ocultos, 12), `fp` (PPMs, códigos curtos). Custo estimado: ~60 bytes por atleta ativo ≈ +0,6 MB no `mundo` (≈ +4–6%). Decodificação preguiçosa com cache em memória por ID (limite).
3. **Geração determinística** pelo ID do atleta + semente da carreira (`c.codigo`), nunca `Math.random`. Gerar o pacote de 9,5 mil atletas leva milissegundos; por isso todos os ativos recebem atributos de uma vez (mais simples que gerar sob demanda e sem risco de duas versões diferentes do mesmo atleta).
4. **Estado dinâmico só onde importa:** condição, ritmo, moral, lesão e promessas ficam em `t.fm.elenco[id]`, só para o elenco do usuário (~30 atletas). Adversários usam valores padrão derivados no momento da partida.
5. **Aposentados perdem o pacote** (`fa`, `fo`, `fp`) — o histórico deles não usa atributos.
6. **Determinismo:** toda decisão nova recebe semente composta (`codigo|ano|data|contexto`). O motor F3 usa semente por partida, o que também elimina o `Math.random` que hoje decide as partidas da liga quando chamadas pela tela.
7. **Código novo em `src/treinador/fm/`**, funções puras com testes. Telas novas em componentes próprios. Nada de crescer `tecnico.js` (1,8 mil linhas) além de ganchos de poucas linhas.

## 4. Estratégia de save

- **Versão do esquema:** `c.tecnico.fm.versao` (inteiro). Cada fase que muda o formato aumenta 1.
- **Migrações em sequência:** `src/treinador/fm/migracoes.js` exporta `migrarFM(c)`, que aplica `v0→v1→v2…` uma vez cada, de forma idempotente (rodar duas vezes dá o mesmo save). Ponto de chamada: onde o save do treinador é carregado (`ModoRapido.jsx`, junto da classificação de `modalidade`) e nas entradas de `tecnico.js` que recebem carreiras de testes antigos.
- **O que migra:** v1 gera atributos para atletas ativos e cria `t.fm`; fases seguintes acrescentam campos com valores neutros (ex.: condição 100%, moral "Boa").
- **Preguiçoso:** decodificação de atributos, estrelas de papel, relatórios do staff, faixas da névoa e notas são calculados quando a tela pede e não são gravados.
- **Nunca regravar o passado:** temporadas, títulos, placares e o arquivo histórico ficam como estão. Atributos nascem da situação atual; não se inventa evolução retroativa.
- **Testes de save para cada fase:** carregar fixtures reais congeladas de (a) técnico legado, (b) técnico História v2 antes do FM, (c) Express técnico, (d) jogador História, (e) desafio — e conferir que abrem, avançam um ano e que (c), (d) e (e) ficam byte a byte iguais ao comportamento atual nos campos observados.
- **Orçamento de tamanho e memória:** o da seção 1, medido em cada PR.

## 5. Ordem de execução

Cada fase é jogável e publicável sozinha; nenhuma deixa tela pela metade no site.

| Fase | Entrega jogável | Depende de |
| --- | --- | --- |
| **F1** | Ficha FM do jogador: atributos coloridos, CA/PA em estrelas, personalidade e PPMs, ocultos só por relatório. Migração dos saves v2 e newgens já nascendo com atributos. A força dos times **não muda**. | — |
| **F2** | Evolução mensal do elenco do usuário e anual do mundo pela nova função; peneira com data e país; aposentadorias anunciadas; ex-jogadores no cadastro de técnicos. | F1 |
| **F3** | Partidas do usuário decididas por momentos com atributos (Poisson fica no mundo); lances, estatísticas e notas por jogador; calibração em teste. | F1 (usa condição/moral neutras até F5/F6) |
| **F4** | Tática FM26/27: com e sem bola, papéis com estrelas, instruções, entrosamento, gritos; IA escolhe postura. | F3 |
| **F5** | Treino semanal, condição, ritmo e lesões no elenco do usuário. | F3, F4 |
| **F6** | Moral individual, promessas, conversas, preleção, coletivas, hierarquia e grupos. | F1, F5 |
| **F7** | Staff com atributos e delegação; olheiros e névoa de atributos. | F1, F5 |
| **F8** | Mercado e IA de transferências no padrão FM. | F1, F7 |
| **F9** | Visão do clube, confiança por área, escada de segurança, dono, torcida e instalações (reaproveitando `exigenciasTecnico.js` e `perfilInstitucional.js`). | F6 |
| **F10** | Portal com pendências, presets de ritmo, histórico de navegação, tabelas configuráveis. | todas |

Diferença em relação à ordem do pedido: nenhuma de conteúdo. Só deixo explícito que **cada fase já entrega a sua parte da interface** (a F10 consolida, não começa do zero) e que F3 roda com condição/moral neutras até F5/F6.

Dentro da F1, a sequência de PRs internos (se precisar dividir):
1. Tabelas de atributos, pesos por posição e mapeamento `ovr↔CA` com testes (sem efeito no jogo).
2. Gerador determinístico + empacotamento + migração v0→v1 + newgens com atributos.
3. Sincronização: quando o mundo muda `ovr` pelo caminho antigo (ainda até a F2), o delta é distribuído nos atributos pelos pesos da posição.
4. Ficha do jogador na central e em links do elenco/mercado.

## 6. Testes por fase

- `npm run test:rapido`, `npm test` e os `tests/*.spec.mjs` do treinador e dos modos isolados.
- Testes novos por sistema (`tests/fm-*.test.mjs`), incluindo carreira de 30+ anos simulada com conferência de: CA/PA dentro de 1–200, atributos dentro de 1–20, soma coerente com a CA, nenhum atributo em aposentado, IDs únicos, tamanho do save dentro do orçamento.
- Determinismo: mesma carreira gerada duas vezes → mesmo save; recarregar no meio → mesmo resultado.
- Isolamento: fixtures de Express, jogador História, completo e desafios com resultados iguais antes/depois.

## 7. Pendências e perguntas

1. **Dossiê:** adicionar `docs/DOSSIE_FOOTBALL_MANAGER.md` ao repositório. A F1 depende principalmente do Cap. 4 (pesos por posição, mapeamento CA) — sem ele, uso os pesos públicos da comunidade e marco como calibráveis.
2. **Carreiras em andamento** (decisão irreversível, ver mensagem da Fase 0): recomendo que carreiras novas do Técnico História já nasçam FM e que carreiras v2 em andamento recebam um convite, no início da próxima temporada, para "atualizar para o novo modo" (sem volta). Carreiras legadas não mudam.
3. **Formato dos atributos:** recomendo texto empacotado no próprio atleta (seção 3, item 2).

## 8. Linha de base dos testes

`npm run test:rapido` no `main` (`993e4ca`), nesta máquina: **1.425 testes, 1.425 aprovados, 0 falhas**, 25 min 27 s. `npm test` completo e os testes de navegador ficam para a CI do PR.
