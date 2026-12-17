# Execução — Ficha de jogador no padrão FM (arquivo temporário)

> Informativo de trabalho desta troca. **Pode ser apagado** quando a entrega estiver publicada e conferida.
> Branch: `claude/tecnico-historia-fm-diagnostico-nnbw6o` · PR #232.

## Objetivo

Uma ficha de carreira completa, no estilo da tela de jogador do Football Manager, para **qualquer atleta**:
o jogador criado pelo usuário (`id: voce`), os atletas reais do cadastro inicial e os gerados durante o jogo (newgens e jovens da base).
Mostrar com clareza, no celular e no computador: jogos, gols, assistências, notas, evolução, transferências com valores, títulos, prêmios e seleção.

## Diagnóstico da tela atual

- Arquivo: `src/simulacao/ArquivoAtletasFM.jsx` (aberto pelo Arquivo Vivo em `src/historia/HistoriaFutebol.jsx`).
- Cabeçalho só com escudo, nome e uma linha de texto; sem idade/valor/salário/OVR em destaque.
- A tabela por temporada não traz idade, nota, OVR nem taxa de transferência, e não tem linha de totais.
- Não há visão por clube nem por competição, embora os dados existam (`historico[].porCompeticao`).
- Não há gráficos de evolução, mesmo com `historicoTemporadas` (OVR inicial/final, nota) gravado.
- Seleção não tem aba própria, embora `universo.selecoes[pais].atletas[id]` guarde jogos, gols e títulos.
- Troféus aparecem como lista solta por ano, sem agrupamento por competição (FM mostra "Campeão ×3: 2027, 2029, 2031").

## O que o FM mostra (referência de design)

| Área do FM | Equivalente na nova ficha |
| --- | --- |
| Faixa do perfil: nome, clube, posição, idade, nacionalidade, valor, salário, contrato | Cabeçalho com avatar, pílulas de posição, bandeira, escudo, OVR em anel e cartões de valor/salário/contrato |
| Overview | Visão geral: números da carreira, última temporada, marcos, clubes defendidos e vitrine |
| History (por temporada, totais, filtro de competição) | Histórico com três visões: por temporada, por clube e por competição, com linha de totais |
| Stats / Reports | Estatísticas: gráficos de jogos e gols por temporada, evolução do OVR por idade, médias |
| Transfer history | Transferências em linha do tempo: origem → destino, tipo, taxa, maior negócio e soma |
| Honours / Trophies | Troféus agrupados por competição com anos; prêmios individuais e de seleção à parte |
| International | Seleção: jogos, gols, assistências, títulos e período por seleção |

## Regras (não mudam)

- Só dados registrados no save. Nada de completar ano, taxa ou título ausente. Campos ausentes mostram "—".
- Nenhuma gravação no save ao abrir a ficha (só leitura). Sem sorteios.
- Mesmos links do padrão FM (`LinkEntidade`) para clubes, competições, seleções e prêmios.
- Celular primeiro, identidade do Arquivo Vivo (azul escuro + destaque azul-diamante), movimento reduzido respeitado.
- Express, jogador História, treinador e Modo Carreira completo não mudam de comportamento.

## Passo a passo

1. [x] Localizar o plano FM anterior, conferir o estado dos PRs e integrar o que estava pendente (capítulos 1–6, via #256) à `main` na branch do PR #232.
2. [x] Escrever este informativo.
3. [x] `src/simulacao/fichaJogadorFM.js` — montagem de dados pura e testável:
   temporadas unificadas, totais, por clube, por competição, seleção, marcos, troféus agrupados, séries para gráficos.
4. [x] `src/simulacao/FichaJogadorFM.jsx` + `FichaJogadorFM.css` — a nova ficha com sete abas.
5. [x] Encaixar a ficha em `ArquivoAtletasFM.jsx` (a busca e os filtros continuam; a área da ficha passa a usar o componente novo). Levar valor, salário, potencial oculto e cores do clube para a lista. *(Ficha encaixada; a lista lateral ficou como estava — valor e salário aparecem no cabeçalho da ficha. Potencial oculto não foi exposto para não revelar dado escondido.)*
6. [x] Testes de lógica `tests/ficha-jogador-fm.test.mjs` (jogador do usuário, atleta real, newgen, aposentado, dados ausentes).
7. [x] Teste de navegador `tests/ficha-jogador-fm.spec.mjs` em 390 px e 1366 px: abas, sem rolagem horizontal da página, sem erro de JavaScript.
8. [ ] `npm run test:rapido`, build, CI verde no PR, merge na `main`, conferir publicação no GitHub Pages.
9. [x] Atualizar `CHANGELOG.md` (feito); [ ] apagar este arquivo numa limpeza posterior.

## Andamento

Atualizado conforme os passos forem concluídos (ver commits do PR #232).

### Andamento (10/12/2026)
- Testes de lógica: 6/6. Specs de navegador locais: ficha FM 2/2 e as 4 specs antigas ajustadas para a ficha nova (13/13 passam).
- Três specs antigas procuravam elementos da ficha velha (`Carreira por temporada`, `.fm27-honour`, tabela de transferências) e foram atualizadas para as abas novas.
