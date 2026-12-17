# Calibração experimental do História — Bundesliga e La Liga

## Amostra e método
Usa os agregados históricos já armazenados em REFERENCIAS_DISCIPLINA_HISTORIA.json, oriundos de Football-Data, 306 jogos por edição da Bundesliga e 380 de La Liga, 2022/23 e 2023/24, total 1.372 jogos. A referência inicial é 2022/23; 2023/24 é comparação temporal. O erro é a média dos erros relativos absolutos de dez médias (gols, chutes, chutes no alvo, cartões amarelos e vermelhos, cada lado). Vermelhos raros pesam muito nessa métrica. Não se trata de acurácia de vitória/empate/derrota nem de Brier/log loss. Forças iguais (70), mando .13, sem atletas identificados e sem banco. Não simula composição de clubes reais.

## Resultado executado
8.000 jogos nos quatro cenários (2.000 cada, baseline/ajustado para cada liga) e outros 2.000 após a regularização de La Liga. O núcleo JS foi carregado a partir do código versionado; dependências não acionáveis nesse cenário anônimo foram protegidas por funções que lançam erro, e a clonagem usou serialização JSON. A reprodução nativa pelo script Node abaixo ainda depende do CI.

| Liga | Erro referência base | Erro referência ajustado | Erro temporal base | Erro temporal ajustado |
|---|---:|---:|---:|---:|
| Bundesliga | 23,93% | 9,68% | 18,56% | 9,24% |
| La Liga (regularizado) | 17,48% | 11,12% | 10,45% | 5,20% |

O candidato inicial de La Liga (.030 amarelos/min, .0008 vermelho direto/min, .30 repetição) obteve 4,10% na referência mas 12,85% na comparação temporal. Foi regularizado para .030/.00055/.18; a comparação de 2023/24 deixou de ser independente e não será apresentada como validação fora de amostra. É necessária uma terceira edição não utilizada para validar.

| Liga | Gols base por jogo | Gols ajuste | Finalizações base | Finalizações ajuste | Empates ajuste | 0–0 ajuste | Goleada (dif. >=4) ajuste |
|---|---:|---:|---:|---:|---:|---:|---:|
| Bundesliga | 2,6015 | 3,2000 | 19,4590 | 25,3030 | 21,15% | 4,35% | 6,25% |
| La Liga | 2,5780 | 2,5340 | 19,3710 | 24,8520 | 26,50% | 8,75% | 3,95% |

Todos os cenários tiveram zero divergência entre gols simulados e finalizações convertidas. Empates, 0–0 e goleadas são diagnósticos sintéticos, não comparações com distribuições reais. Os perfis são opt-in apenas nas ligas alemã e espanhola do treinador História v2, com configuração serializada por partida; copas, demais ligas, Express e IA mundial não recebem novos coeficientes. Corrigida também a comparação de qualidade em substituições sucessivas.

## Reprodução
`node scripts/benchmark-calibracao-historia.mjs docs/BENCHMARK_CALIBRACAO_HISTORIA.json` (A_JOIA_AMOSTRA opcional, padrão 2000).

## Pendências
Dados de confrontos e forças pré-jogo por clube/temporada, distribuição real de resultados (vitória/empate/derrota, 0–0, goleadas), efeitos de expulsões e lesões por minuto, calibração de pênaltis e treino, validação prospectiva por Brier/log loss e dados independentes de outras ligas. Não ajustar parâmetros de outros campeonatos por extrapolação.
