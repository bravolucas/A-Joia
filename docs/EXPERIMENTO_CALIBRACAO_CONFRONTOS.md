# Experimento v2 de probabilidades por confronto

**Isolado do PR #231. Não publicar ou integrar sem nova homologação.**

## Procedimento
Placares reais das temporadas 2022/23 e 2023/24 obtidos do espelho footballcsv/cache.footballdata (arquivos de.1.csv e es.1.csv por temporada); 2024/25 do espelho Lonjedzeke/football-model (data/d1_2425.csv, data/sp1_2425.csv). Total 2.058 jogos únicos por edição e pares de clubes. Crédito à fonte original football-data.co.uk. Não foi possível verificar igualdade byte a byte com a fonte original. Sem odds. Elo inicial 1500, regressão de 20% em cada virada de edição, K24, atualização com mando +50 Elo, força proxy 70+(Elo−1500)/20 limitada a 10–99. Atualizações em lote por dia, sem observar placar futuro. Aquecimento primeiro terço de 2022/23; ajuste nos 507 jogos alemães e 631 espanhóis restantes até 2023/24. Busca em grade: base 1.10 a 1.80 passo .025, mando 0 a .25 passo .01, coeficiente .01 a .08 passo .005; objetivo negativo de log-verossimilhança de dois Poisson independentes, omitindo constantes. Taxas limitadas .16 a 5.5. Resultados 2024/25 comparados sem reajustar coeficientes a partir dessa temporada; ela já havia sido observada em diagnósticos agregados, portanto não é um holdout cego.

## Parâmetros candidatos
| Liga | Base gols | Mando | Coeficiente força |
|---|---:|---:|---:|
| Bundesliga | 1.525 | .15 | .055 |
| La Liga | 1.225 | .15 | .050 |

A implementação limita o incremento de sensibilidade aos primeiros 15 pontos de diferença; acima disso mantém inclinação .025. Quatro jogos de 2024/25 tinham diferença proxy maior que 15 (1 DE, 3 ES). Mantidos os parâmetros v1 de cartões e qualidade de chance, ainda não revalidados conjuntamente. Nenhuma alteração intencional em motor sem perfil História.

## Resultados da avaliação da implementação v2
| Liga | Métrica | Original | Calibrado v1 | Candidato v2 |
|---|---|---:|---:|---:|
| DE (306) | Brier multiclasses | .628169 | .638840 | .630950 |
| DE | Log loss | 1.044048 | 1.058628 | 1.050488 |
| DE | Acerto classe | 46.73% | 42.81% | 48.04% |
| ES (380) | Brier multiclasses | .598652 | .600044 | .580146 |
| ES | Log loss | 1.003879 | 1.005275 | .976513 |
| ES | Acerto classe | 51.32% | 48.68% | 53.68% |

Menor Brier/log loss é melhor. Mando médio DE previsto 48.88% versus 38.56% observado (v1 50.14%), ainda excessivo; ES 45.89% versus 44.47% (v1 46.32%). V2 não supera original em Brier/log loss DE, não aprovar como substituto definitivo. A força proxy Elo não é o cadastro A JOIA. Resultados são probabilidades pré-jogo, não simulação completa com eventos, tática, fadiga e elenco.

## Testes
Código real dos dois módulos v1 e v2 carregado e executado isoladamente: 5.400 combinações, zero divergências de simetria/normalização/limites; zero diferenças em taxas sem perfil. Maior probabilidade do favorito em campo neutro na grade 99,18%; extremos precisam de homologação esportiva. Teste nativo acrescentado, ainda não executado no runner. Nova branch não altera a revisão que está sendo auditada no PR #231.

## Bloqueios para integração
Validar com temporada adicional não consultada, forças reais pré-jogo ou mapeamento validado do OVR, distribuição de resultados, zebras/goleadas, volume de chances, simulação completa e saves. Reexecutar regressões do capítulo. Não usar estes resultados para declarar a calibração integral concluída.

## Holdout 2025/26 pré-registrado
Fonte direta https://www.football-data.co.uk/mmz4281/{2223,2324,2425,2526}/{D1,SP1}.csv. O executor exige 306/380 partidas completas por temporada, pares mandante/visitante únicos e calendário sem sobreposição; registra SHA256 dos oito arquivos. Elo inicial 1500, K24, regressão 20%, mando +50, atualização em lote por dia, proxy OVR 70+(Elo-1500)/20. Sem ajuste em 2025/26. Compara original, v1 por fórmula congelada e implementação v2 real, usando 2022/23 a 2024/25 apenas para aquecer Elo. Critérios prévios por liga: reduzir Brier e log loss, não piorar erro absoluto médio de WDL nem erro de gols e IC95% aproximado do delta de log loss por bootstrap semanal inteiramente negativo. 686 jogos de avaliação se os dados estiverem completos. Não usar aprovação técnica do workflow como aprovação esportiva. Mesmo se critérios passarem, proxy Elo não equivale a OVR A JOIA; validação do motor completo e de elenco ainda necessária. Não mesclar automaticamente.
