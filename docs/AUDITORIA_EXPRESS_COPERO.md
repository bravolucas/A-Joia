# Auditoria Express — referência Copero e baseline V5

## Referência exclusiva
https://copero.com.ar/juegos/simulador-carrera

A página indexada (https://copero.com.ar/juegos/simulador-carrera?v=5) apresenta escolha da origem, decisões e uma carreira com estatísticas, títulos e momentos decisivos; os ritmos são Intense, Normal e Express. O texto do modo Normal indica decisões a cada duas temporadas. A consulta textual não permite medir as probabilidades internas nem jogar uma carreira no simulador. Não confundir o benchmark do A JOIA com resultados do Copero.

## Baseline observado — 72 carreiras
Execução bem-sucedida: https://github.com/bravolucas/A-Joia/actions/runs/47593477266
Código: 81a523b39a723758e82c096fe8fb5c55e9292876.
Relatório: https://github.com/bravolucas/A-Joia/actions/runs/47593477266/artifacts/15964005999

- 1.728 temporadas, 1.656 janelas, nenhuma janela vazia.
- Ofertas: 470 janelas com uma, 736 com duas, 450 com três.
- Pico OVR médio 79,347; mediana 79; P10 67; P90 91; cinco atletas chegaram a 95+.
- 282 títulos (155 ligas, 84 copas, 39 continentais, 4 seleções); mediana de dois; 14 carreiras sem títulos.
- Seis Bolas de Ouro para cinco atletas; máximo de duas por carreira.
- Em 217 janelas no auge europeu (23–30 anos, OVR >=80, em ligas europeias principais do conjunto definido no script), não houve proposta dos mercados alternativos definidos no diagnóstico. Não é evidência de probabilidade zero: avaliar amostra maior e separar Europa de Brasil, Argentina, MLS e Arábia.
- OVR médio ao fim da temporada de idade 16: 57,681; idade 28: 79,264; idade 39: 48,042.
- A estratégia de ascensão aceita qualquer oferta mais forte entre as apresentadas, inclusive quando inferior ao clube atual, portanto registrou 552 mudanças em 552 janelas. Trata-se de uma política artificial de teste, não evidência de que usuários reais mudem todo ano.
- Comparações entre estratégias não são causais: os códigos de atletas e a distribuição de potencial diferem entre grupos. A faixa de força inicial alta tem apenas quatro carreiras.

## Próximo teste recomendado
Comparação pareada: mesmo código, nacionalidade, posição, potencial e clube inicial, variando exclusivamente a política de decisão/transferência. Separar propostas de transferências aceitas e registrar saltos de força, regressos e tempo de permanência. Só calibrar o motor após identificar uma deficiência observada ou um requisito explícito; não inventar probabilidades de referência do Copero.

## Requisitos preservados
Ofertas anuais independentemente da cadência de decisões; ritmo rápido; possibilidade de fracasso; cartas e Hall próprios; treinador com aposentadoria voluntária e encerramento aos 85 anos. Não publicar a branch de diagnóstico nem copiar código/arte do Copero. A regressão da integração V5 permanece separada.


## Segunda fase: comparação pareada e longevidade experimental

Baseline pareado: https://github.com/bravolucas/A-Joia/actions/runs/47594501029
Experimento novo: https://github.com/bravolucas/A-Joia/actions/runs/47594839740
Artefato: https://github.com/bravolucas/A-Joia/actions/runs/47594839740/artifacts/15963823132

24 atletas x 3 políticas x 24 temporadas = 1.728 temporadas por execução.
Oito testes específicos passaram (incluindo mercado). Para cada posição, OVR inicial e treino, 24 repetições com nota 7, 35 jogos e sem lesão. Aos 40 anos, partindo de 95 aos 29 e treino equilíbrio:

| Posição | Antes | Experimental |
|---|---:|---:|
| ATA | 57,917 | 70,042 |
| MC | 57,917 | 70,042 |
| ZAG | 68,375 | 76,583 |
| GOL | 77,417 | 82,583 |

Preservar físico no experimento: ATA/MC 76,917; ZAG 82,917; GOL 87,125.
O pico médio por estratégia permaneceu exatamente igual ao baseline pareado. OVR final médio subiu de 47,583 para 55,333 (lealdade), de 47,333 para 54,917 (ascensão), de 48 para 56,083 (minutos). Nenhuma janela vazia, nenhuma Bola de Ouro nesta amostra pareada de 24 identidades. Não confundir ausência de prêmio nesta amostra com impossibilidade de ganhar. Títulos médios passaram de 2,875 para 2,875; 10,542 para 10,375; e 4,792 para 5,75 respectivamente.
A calibragem não deriva de medições do Copero. Exige aprovação dos testes gerais de Express e revisão de distribuição das carreiras excepcionalmente longevas antes de integrar. Não publicar junto com V5 sem revalidar o SHA final.


## Nota de integração V6 — 07/12/2026
Documento histórico recuperado da branch de auditoria; resultados vinculados às execuções originais, não ao motor atual. Não implica equivalência medida com o Copero nem aprovação de publicação.
