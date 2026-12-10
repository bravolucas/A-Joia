# Capítulo 1 — disciplina e força durante a partida

Este bloco do PR #231 faz os eventos mudarem a simulação. Substituições são efetivadas antes das chances daquele minuto; a diferença de qualidade e o setor do atleta que entra alteram criação e proteção. Uma expulsão encerra a participação do atleta e modifica as taxas das duas equipes. Segundo amarelo e vermelho direto ficam registrados. Os lances anteriores permanecem intactos.

## Fluxos integrados

- Liga do História v2 e copa interativa usam o mesmo motor dinâmico por minuto.
- Quem já saiu ou foi expulso não recebe novos cartões, finalizações ou assistências. Uma troca planejada é cancelada se o atleta já foi expulso.
- A prorrogação continua o estado dos 90 minutos, incluindo amarelos, expulsos e substituições. Ela não restaura jogadores expulsos. O mesmo período não pode ser processado duas vezes.
- A ficha mostra cartões e minuto da expulsão; os minutos perdidos são descontados. As estatísticas anuais e o arquivo do atleta preservam os cartões por competição.
- A cronologia é ordenada por minuto, com troca e disciplina antes das finalizações. Isso também funciona quando não há elenco individual conhecido; nesse caso não se inventam nomes.
- As porcentagens de vitória são identificadas como projeção inicial. Trocas e expulsões posteriores mudam as taxas durante o jogo; essas porcentagens não são a distribuição condicionada aos eventos futuros.

## Validação

99 testes dirigidos do História, calendário, copas, cronologia, histórico individual, mundo e transição Express. Após sincronizar a base principal publicada pelo PR #226, a validação conjunta passou com 118 testes, incluindo carreira, mercado, seleções e homologação do Express V3. Cobertura inclui temporada completa após recarga, efeito das trocas no sorteio de chances, cancelamento de troca após expulsão, ausência de autoria fora de campo, continuidade na prorrogação e arquivo comprimido. Build de produção concluído, com os avisos preexistentes registrados nos blocos anteriores.

O resumo real foi renderizado em Chromium a 390 e 1366 px, com elenco sintético e uma expulsão por segundo amarelo. Foram verificadas a indicação na ficha, a presença do vermelho na cronologia, a ausência de erro de JavaScript e de transbordamento horizontal. Isso valida o componente de resumo, não toda a navegação do produto.

![Resumo em celular](390.png)

![Resumo em desktop](1366.png)

## Diagnóstico de calibração

O benchmark executou 12.000 partidas em três cenários controlados, com forças iguais, favorito e azarão. As simulações não contêm banco e não reproduzem clubes reais. O volume médio por equipe ficou aproximadamente em 1,87 amarelo e 0,116 vermelho. O script e o resultado estão em `scripts/benchmark-dinamica-historia.mjs` e `docs/BENCHMARK_DINAMICA_HISTORIA.json`.

As referências históricas somam 1.372 partidas, divididas entre Bundesliga e La Liga, temporadas 2022/23 e 2023/24. Os CSVs do dossiê foram validados quanto à quantidade de partidas, duplicação de confrontos e presença dos campos utilizados. `docs/REFERENCIAS_DISCIPLINA_HISTORIA.json` registra as médias e o SHA-256 de cada arquivo. A coleta usa gols, chutes e cartões; campos de odds não entram no cálculo.

| Competição | Temporada | Jogos | Amarelos por equipe/jogo | Vermelhos por equipe/jogo |
| --- | --- | ---: | ---: | ---: |
| Bundesliga | 2022/23 | 306 | 2,070 | 0,070 |
| Bundesliga | 2023/24 | 306 | 2,070 | 0,090 |
| La Liga | 2022/23 | 380 | 2,509 | 0,178 |
| La Liga | 2023/24 | 380 | 2,384 | 0,114 |

Fontes verificadas: [arquivos da Alemanha](https://www.football-data.co.uk/germanym.php), [arquivos da Espanha](https://www.football-data.co.uk/spainm.php) e [dicionário dos campos](https://www.football-data.co.uk/notes.txt). O fornecedor identifica HY/AY como amarelos e HR/AR como vermelhos. A convenção de contagem de cartões deve ser conferida ao adicionar outras ligas.

A comparação aponta amarelos abaixo das duas referências e vermelhos acima da Bundesliga. A La Liga também variou entre temporadas. Por isso não foi aplicado um coeficiente único como se estivesse calibrado para todas as competições. A próxima calibração deve ajustar parâmetros na amostra 2022/23 e avaliar 2023/24 sem reajustar com base na validação. Esses agregados não identificam o impacto causal de uma expulsão nas chances de gol; os fatores de ataque e defesa continuam hipóteses de design.

Para reproduzir as referências com os CSVs originais:

```sh
python scripts/referencias-disciplina-historia.py DIRETORIO_CSV docs/REFERENCIAS_DISCIPLINA_HISTORIA.json
node scripts/benchmark-dinamica-historia.mjs docs/BENCHMARK_DINAMICA_HISTORIA.json
```

## Limites e próximos itens

O efeito disciplinar implementado vale dentro da partida. Acúmulo de amarelos e suspensões entre jogos dependem de regras por competição e seguem pendentes. O modelo ainda não inclui infrações de goleiros, abandono por equipe insuficiente, fadiga acumulada, substituições manuais ou todos os fluxos especiais de playoffs. Times sem folha individual usam posições anônimas para aplicar o efeito coletivo. Nenhum resultado antigo é reconstruído. O PR permanece aberto; este bloco não é uma publicação em produção.
