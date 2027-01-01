# A JOIA • Colômbia, Uruguai e Chile em 2027

> Esta página descreve o piloto. Consulte a [expansão para as dez federações](CONMEBOL-2027.md) para os números e regras vigentes.
Continuação da [base 2027](BASE-2027.md). O [cadastro](../src/dados/ligasSul2027.js) centraliza país, nacionalidade, copa, multiplicador econômico e classificados iniciais. Em cada lista de vagas, os dois primeiros entram diretamente na Libertadores, os dois seguintes disputam a preliminar e os últimos quatro formam os dois duelos nacionais da Sul-Americana.

| País | Clubes | Rodadas | Partidas de liga | Copa no Express |
|---|---:|---:|---:|---|
| Colômbia | 20 | 38 | 380 | Copa Colombia |
| Uruguai | 16 | 30 | 240 | Copa Uruguay |
| Chile | 16 | 30 | 240 | Copa Chile |

São 860 partidas nas três tabelas completas, sem contar copas. Parte dos confrontos já era simulada nas tabelas externas menores. No Express, 8 clubes mudam de grupo, 19 adversários continentais ganham liga jogável e 25 cadastros são novos. O catálogo passa de 519 para 563 nomes. Fortaleza CEIF é distinto de Fortaleza. Os novos clubes usam a apresentação padrão quando não há escudo cadastrado. As [forças](../src/dados/forcas2027.js) são estimativas para balanceamento, sujeitas a revisão.

## Como funciona

- Express de jogador. Novas carreiras de 2027 com o catálogo expandido gravam ligasSul2027. Sem essa marca, o motor recupera o catálogo anterior mesmo após a virada do ano. Cada uma das três nacionalidades recebe três ofertas locais em faixas distintas. Mercado e empréstimos passam a reconhecer essas ligas.
- Formato anual simplificado em turno e returno, sem segunda divisão local, Apertura, Clausura ou mata-matas regionais. Na abertura do Express, os quatro representantes por país entram na Libertadores reduzida de 32. A Sul-Americana do fluxo atual simula seis duelos de ida e volta antes de fechar 16 vagas. O resultado depende do código da carreira. As próximas edições usam a simulação, com prioridade para campeões continentais.
- História. As três tabelas são externas e alimentam a classificação internacional. As vagas iniciais distinguem preliminar e entrada direta. A partir de 2027, os novos cálculos de classificação utilizam as tabelas ampliadas. Danubio, Cerro Largo e Unión Española continuam disponíveis para consulta de edições anteriores. Não há seleção de clube nessas ligas como destino doméstico no História.
- Para ampliar, revisar a distribuição de vagas em carreira.js e surpresas.js, pois os limites de 32 e 16 são compartilhados. Validar também a continuidade como técnico antes de ampliar esse modo.

## Referências consultadas em 30/12/2026

[Libertadores, classificados e fases no ge](https://ge.globo.com/ba/futebol/libertadores/noticia/2026/12/16/libertadores-2027-veja-classificados-potes-do-sorteio-e-datas-da-competicao.ghtml) e [sorteio da Sul-Americana na CONMEBOL](https://gol.conmebol.com/sudamericana/pt-br/noticias/conmebol-sudamericana-2027-primeira-fase?cookies=config). Listas de clubes conferidas em fontes secundárias de [Colômbia](https://en.wikipedia.org/wiki/2027_Liga_DIMAYOR), [Uruguai](https://es.wikipedia.org/wiki/Campeonato_Uruguayo_de_Primera_Divisi%C3%B3n_2027) e [Chile](https://en.wikipedia.org/wiki/2027_Liga_de_Primera). Revalidar inscrições definitivas antes da publicação.

## Desempenho e reprodução

Executar `node scripts/medir-sul-2027.mjs` com Node 24.24.0. Dez pares de carreiras de atacante brasileiro por dez temporadas, mais dois pares descartados para aquecimento. Cada par usa o mesmo código, política de decisões e motor, alternando a ordem de execução. O controle usa o catálogo legado. As trajetórias podem divergir. O script verifica avanço do ano e 48 classificados distintos a cada virada.

| Mediana por carreira | Controle | Expansão | Diferença |
|---|---:|---:|---:|
| Criação e dez anos no motor | 113,27 ms | 131,37 ms | +16,0% |
| Estado final em JSON UTF-8 | 65,06 KiB | 70,15 KiB | +7,8% |

Amostra local. Tempo varia com o ambiente. Não mede renderização, memória, compressão, gravação em disco ou desempenho do História. O tamanho corresponde ao estado serializado antes da persistência.

Passaram 70 testes de motor e regressão selecionados e 9 de navegador em Chromium. [Testes da expansão](../tests/ligas-sul-2027.test.mjs) e [fluxos de navegador](../tests/ligas-sul-2027.spec.mjs). Os seis fluxos novos instalam um save na escolha inicial, selecionam a primeira oferta, verificam liga e copa e recarregam a carreira, com larguras de 390 e 1366 px. Os outros três cobrem a interface de transferência.
