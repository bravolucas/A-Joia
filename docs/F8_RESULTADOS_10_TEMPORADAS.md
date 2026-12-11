# F8/F13 — Resultados da auditoria de dez temporadas
11/12/2026. Referência #296 run 48787479593. Candidatos #304 run 48793920042 e #305 run 48794603101, ambos concluídos com sucesso. Mesmas sementes (direta A, legado B), 407 clubes, 2026–2035. Os logs de #304 e #305 apresentam os mesmos agregados. Não se deve atribuir efeito causal isolado à proteção numérica #305.

| Indicador | Direta antes | Direta depois | Legado antes | Legado depois |
|---|---:|---:|---:|---:|
| Profissionais | 9264 | 9702 | 9228 | 9752 |
| Clubes abaixo 22 | 112 | 35 | 120 | 34 |
| Clubes abaixo 11 | 1 | 1 | 0 | 1 |
| Vagas numéricas | 311 | 74 | 327 | 80 |
| Vagas posicionais | 613 | 316 | 620 | 304 |
| Clubes com carência posicional | 238 | 194 | 249 | 177 |
| Livres | 539 | 183 | 546 | 185 |
| Empréstimos | 9 | 61 | 10 | 73 |
| Sem margem | 186 | 195 | 188 | 205 |
| Academia | 3852 | 3855 | 3845 | 3802 |

Os únicos clubes abaixo de 11 ao fechamento de 2035 são Confiança (direta) e Brusque (legado), ambos controlados pelo treinador conforme logs de rastreio #305. Confiança: 2 aposentadorias, 3 fins de contrato e 4 sem movimento confirmado em 2035. Brusque: 4 fins de contrato e 6 sem movimento confirmado. A auditoria #305 ainda não inclui o rastreamento de cadeia do commit 5bb4d33; não inferir que as saídas não explicadas são vendas. Alertas de vencimentos não estavam nesses candidatos. Restam verificar todos os anos, dívida e margens com relatórios completos pareados e auditar cenário com gestão humana ativa. Aumentou número de clubes sem margem salarial; não declarar equilíbrio financeiro resolvido.

Os dois candidatos reprovaram o mesmo workflow de Capítulo 1 (306/310, quatro falhas salariais), já tratadas em a498528, sem reexecução ainda. Auditorias de formação de 30 temporadas concluídas, análise dos indicadores em separado.

Integração #282: 11/11 aprovados e merge na main a9bb3d1. Conciliação de src/comum/lib.js por correspondência exata de duas alterações de nacionalidade. Outros 12 arquivos incorporados pelos blobs do PR. Este candidato ainda não foi homologado nem publicado. Empréstimos de saída da própria academia ainda não implementados; prioridade nesta rodada foi analisar os resultados e preservar compatibilidade.
