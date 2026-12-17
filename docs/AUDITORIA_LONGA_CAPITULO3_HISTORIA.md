# Auditoria longitudinal — Capítulo 3 História
Base bbbdaf3, workflow 48184155977, ambos os jobs concluídos com sucesso (30+30 temporadas 2026–2055).
| Indicador | Direta inicial | Direta final | Legado inicial | Legado final |
|---|---:|---:|---:|---:|
| Ativos vinculados | 9221 | 8954 | 9234 | 8954 |
| OVR médio | 62,629 | 56,623 | 62,476 | 56,574 |
| Idade média | 26,355 | 27,209 | 26,122 | 27,342 |
| Força média clubes | 65,417 | 64,112 | 65,247 | 64,049 |
| Clubes endividados | 8 | 206 | 4 | 198 |
| Bytes estado bruto JSON | 16971390 | 159735348 | 16983294 | 161946870 |
| Bytes arquivo histórico gzip | 2576685 | 94728901 | 2574984 | 93983028 |
| Bytes estimados atributos (ativos + academia) | 514640 | 647976 | 514584 | 645904 |
| Treinadores ex-atletas no cadastro | 2 | 234 | 4 | 236 |

635+666 obras. 407 clubes e academias nas duas carreiras. Integridade lógica e round-trip JSON/gzip aprovados. Não confundir quantidade cadastrada de técnicos com empregados; OVR médio populacional não representa qualidade dos titulares ou distribuição por liga. Dívida não significa insolvência e precisa de análise por clube; somatórios de caixa e dívida crescem. Estado bruto não é o consumo real em disco.
## Critérios pendentes
- Persistência: novo teste com 30 temporadas reais, IndexedDB do Chromium, compressão, reload em viewport mobile e desktop, verificação de SHA-256 de universo, academia, perfis, mercado e histórico. O teste usa página isolada para testar o módulo real sem renderizar a aplicação; não é homologação visual nem execução em aparelho físico.
- Calibração: medir quantis por idade/posição/liga, evolução de coortes, OVR titulares, relação potencial–realização, dívida/receita por clube. Queda média de 6 pontos merece investigar; não aumentar OVR global sem comparação experimental.
- Comissão autônoma: PR #238 isolado, validação em andamento; integração só após aprovação. Repetir carreira longa na versão combinada.
- Não publicar enquanto houver pendências. Resultados de browser ainda não disponíveis.
