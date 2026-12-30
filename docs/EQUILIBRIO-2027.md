# A JOIA • Balanceamento do Express anual

Comparação com a [primeira versão das dez federações](https://github.com/bravolucas/A-Joia/commit/163e18ffcc86b4723525bb7ea1a87151d109b1a2). Para reproduzir, executar `node scripts/auditar-equilibrio-2027.mjs` em cada versão com o mesmo script. O script usa Node 24 e imprime os resultados em JSON. Os arquivos [antes](equilibrio-antes.json) e [depois](equilibrio-depois.json) guardam as contagens por liga e por origem.

## Mercado

Em cada versão foram geradas 500 janelas de compra e 500 de empréstimo, com três destinos por janela, para atletas ingleses de 20 anos, potencial 82 e overall de 60 a 70 vinculados a um clube da Inglaterra. O teste mede ofertas recebidas pelo atleta. O Express de jogador não simula a contratação individual de todos os jogadores de todos os elencos.

| Destinos nas oito ligas novas | Antes | Depois |
|---|---:|---:|
| Propostas de compra | 503/1500 | 103/1500 |
| Empréstimos | 472/1500 | 97/1500 |

As oito ligas estavam fora do ajuste de mobilidade aplicado a destinos como Argentina e Brasil. O [mercado](../src/jogador/express/mercado.js) agora aplica o mesmo peso de 0,12 para transferências diretas de não veteranos da Europa e empréstimos no catálogo expandido, com exceções de origem e pedido de destino nas compras. É um multiplicador relativo durante o sorteio. A volta para casa das oito novas nacionalidades usa a liga local quando presente no save. O catálogo anterior ainda pode usar ligas alternativas.

## Competição e carreira

A amostra tem seis carreiras por origem em 20 nacionalidades, cada uma por seis anos a partir de 2027. Foram mantidos códigos, posições, distribuição entre as três ofertas iniciais e política de escolha. A política em geral aceita a primeira oferta definitiva. Não é uma previsão do comportamento de jogadores reais.

| Títulos em 720 edições por versão | Antes | Depois |
|---|---:|---:|
| Libertadores • Brasil, incluindo Série B | 498 | 459 |
| Libertadores • Argentina | 162 | 177 |
| Libertadores • oito novas ligas | 60 | 84 |
| Sul-Americana • oito novas ligas | 124 | 128 |
| Champions • Inglaterra e Espanha | 433 | 437 |

A abertura de 2027 segue [a regra anterior](CONMEBOL-2027.md). Para as próximas edições, o [motor](../src/jogador/express/carreira.js) protege campeões e vagas diretas. Cada país indica o próximo time ainda sem vaga pela ordem da tabela. O sorteio usa o código e a temporada, distribui folgas quando necessário e simula ida e volta até completar 32. Antes, a força bruta podia dar a vaga ao quarto colocado à frente do terceiro. A simulação é resumida, sem campanhas individuais da pré. Todas as 1.440 viradas tiveram 64 classificados distintos entre Libertadores e Sul-Americana.

Nas 48 carreiras das oito novas nacionalidades, a média de jogos de estreia foi 6,29 na primeira temporada nas duas versões. O ganho médio de overall nos primeiros três anos passou de 7,96 para 7,75. As escolhas de clube mudaram, mas a curva de evolução e as forças originais ficaram intactas. Essa métrica acompanha o atleta criado, inclusive depois de sair do país. Não mede produção de atletas das categorias de base da IA.
