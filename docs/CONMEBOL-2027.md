# A JOIA • Dez federações sul-americanas em 2027

A expansão completa o [piloto](LIGAS-SUL-2027.md). O Express passa de 22 para 27 ligas jogáveis e de 563 para 633 clubes. Dos 75 times deste lote, cinco vieram do grupo sul-americano do Express e 70 entram no catálogo jogável. São 38 registros adicionais no catálogo internacional, incluindo Zamora de Barinas, separado do Zamora espanhol. Os registros anteriores permanecem disponíveis para consultas de saves.

| Fonte da composição | Clubes | Jogos por time no Express |
|---|---:|---:|
| [Equador](https://en.wikipedia.org/wiki/2027_LigaPro_Serie_A) | 16 | 30 |
| [Paraguai](https://www.apf.org.py/noticias/asi-se-jugara-la-copa-de-primera-2027) | 12 | 22 |
| [Peru](https://www.futbolperuano.com/liga-1/noticias/liga-1-2027-los-19-equipos-que-jugarian-la-proxima-temporada-tras-el-ascenso-de-carlos-mannucci-y-san-martin-616579) | 17 | 32 |
| [Bolívia](https://futbol.unitel.bo/division-profesional/dos-series-16-clubes-y-una-final-es-el-nuevo-formato-que-tendra-el-futbol-boliviano-en-2027-IB25715386) | 16 | 30 |
| [Venezuela](https://en.wikipedia.org/wiki/2027_Liga_FUTVE) | 14 | 26 |

Consulta de 30/12/2026. Revalidar as listas antes da publicação, em particular as [licenças de Sport Boys e Deportivo Binacional](https://www.futbolperuano.com/liga-1/noticias/se-podria-cambiar-el-numero-de-descendidos-en-la-liga-1-del-2027-618659). Os dois ficaram fora provisoriamente. As ligas usam turno e returno com copa nacional simplificada, sem segundas divisões, séries especiais, Apertura ou Clausura. Os nomes e formatos das copas domésticas são adaptações. Forças e multiplicadores de receita são estimativas de jogo. Os 63 escudos novos estão em [acervo-sul-2027-01-01.json](../arte/escudos/acervo-sul-2027-01-01.json).

## Regras e manutenção

- [Participantes e vagas](../src/dados/ligasSul2027.js) e [forças de abertura](../src/dados/forcas2027.js). No História, as cinco ligas continuam externas. A abertura distingue duas vagas diretas e duas preliminares por federação na [Libertadores](https://ge.globo.com/ba/futebol/libertadores/noticia/2026/12/16/libertadores-2027-veja-classificados-potes-do-sorteio-e-datas-da-competicao.ghtml). As próximas classificações usam as tabelas simuladas.
- [Express](../src/jogador/express/carreira.js). O marcador conmebol2027 é gravado apenas ao criar com o catálogo completo de 2027. Sem ele, ligasSul2027 preserva o piloto de 563 clubes e a ausência de ambos mantém 519. A nacionalidade venezuelana foi incluída apenas no Express anual.
- Abertura simplificada da Libertadores com oito brasileiros, seis argentinos por força, 16 diretos dos demais países e dois vencedores de três rodadas simuladas. A Sul-Americana recebe seis brasileiros, seis argentinos, os 16 vencedores dos [confrontos nacionais](https://gol.conmebol.com/sudamericana/pt-br/noticias/conmebol-sudamericana-2027-primeira-fase) e quatro eliminados da segunda rodada da pré simplificada. Essas etapas iniciais são calculadas antes da escolha e não geram estatísticas individuais.
- Nos anos seguintes, o Express prioriza campeões continentais e de copa brasileira e argentina, garante duas vagas por nova liga e disputa as vagas restantes em [preliminares simuladas](EQUILIBRIO-2027.md) entre os próximos classificados de cada país. A Sul-Americana recebe dois por nova liga fora da Libertadores e alterna os demais entre Brasil e Argentina. As chaves antigas de 16 seguem válidas.

## Verificação

[Regressões de motor](../tests/ligas-sul-2027.test.mjs) cobrem abertura, classificação, estado legado e continuidade como técnico. Os [testes de navegador](../tests/ligas-sul-2027.spec.mjs) começam com uma carreira instalada na escolha de clube, jogam uma temporada e reabrem o save em Chromium a 390 e 1366 px.

Executar `node scripts/medir-sul-2027.mjs` com Node 24.24.0. Dez pares de carreiras de dez anos, alternando a ordem, com dois pares de aquecimento descartados. Controle e expansão usam o mesmo motor e seleções, com catálogos de clubes diferentes. A cada virada são validados ano, tamanho e exclusividade das duas chaves.

| Mediana local | Piloto | Dez federações | Variação |
|---|---:|---:|---:|
| Criação e dez anos | 151,66 ms | 172,57 ms | +13,8% |
| JSON do estado final | 70,15 KiB | 78,04 KiB | +11,3% |

Os tempos variam com a máquina. O ensaio mede o motor de jogador Express e o estado serializado. Não mede o tempo da interface, gravação do save ou simulação no História.
