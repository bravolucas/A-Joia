# Auditoria de dificuldade e demissões do treinador

Referência de experiência: https://copero.com.ar/juegos/simulador-carrera. Não foram obtidas métricas interativas desse jogo; os resultados abaixo descrevem somente A JOIA.

## Mandatos em clubes grandes
Run https://github.com/bravolucas/A-Joia/actions/runs/47644858865
Flamengo: 8 títulos de liga em 18 temporadas; Real Madrid: 2 em 9. Quatro mandatos por clube, até 16 temporadas, todos encerrados por demissão. Inicialização sintética, sem testar acesso inicial aos clubes. Amostra pequena e sorteio de demissão correlacionado pelo clube/ano.

## Política de demissão
Run https://github.com/bravolucas/A-Joia/actions/runs/47647142282
3.840 avaliações (2 clubes x 8 posições x 3 grupos de títulos x 2 históricos x 40 anos); 6 testes de exigências aprovados. Confiança e torcida iniciais em 80, sem promessa ou contrato curto. Sem títulos adicionais e sem reincidência:

| Posição | Flamengo demissões /40 | Real Madrid demissões /40 |
|---|---:|---:|
| 1 | 0 | 0 |
| 2 | 9 | 12 |
| 3 | 13 | 39 |
| 5 | 31 | 40 |
| 8 | 37 | 40 |

Real Madrid: Champions garantiu permanência nos cenários sem rebaixamento. Flamengo: Libertadores reduziu risco, não garantiu permanência. Flamengo é classificado como grande (meta 1), Real Madrid como gigante (meta 1). Fora do top 2, risco inicial do gigante 90% ou 98%; grande fora do top 4, 80% ou 95%.

## Decisão de escopo
Não alterar a política durante a regressão final do Express V5 (PR #216, head 0f6acdae261e1a71947a49bcd6bb2114c53d687c). Os resultados mostram severidade, não comprovam defeito funcional nem estabelecem uma taxa ideal. Recomenda-se estudar continuidade, confiança acumulada, contratos e sorteio por identidade de carreira separadamente, preservando as metas explícitas e testes existentes. A publicação do Express deve depender da regressão e da verificação de deploy, não de novas experimentações de treinador.


## Nota de integração V6 — 07/12/2026
Documento histórico recuperado da branch de auditoria; resultados vinculados às execuções originais, não ao motor atual. Não implica equivalência medida com o Copero nem aprovação de publicação.
