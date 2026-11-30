# Auditoria de regulamentos — 30/11/2026

Primeiro lote: motor compartilhado, ida/volta, calendário e acesso. Não certifica integralmente todas as competições.

| Competição | Regra | Situação |
|---|---|---|
| Copa do Brasil | 126 clubes em 2026, 128 em 2027; nove fases, 1–4 e final única, 5–8 ida/volta; sem prorrogação | Pernas e desempate corrigidos no motor compartilhado; entradas por força e quadro reduzido ainda pendentes |
| Coppa Italia | 44 clubes; oito cabeças entram nas oitavas; semi ida/volta; prorrogação na volta da semi e final | Pernas e prorrogação corrigidas; quadro e cabeças pendentes |
| AFC Champions League Elite | 32 clubes em 2026/27, 16 por zona; quartas em diante centralizadas, partida única | Fases finais corrigidas no motor; fase de liga e classificação regional pendentes |
| Concacaf Champions Cup | 27 clubes, eliminação direta, cinco entram nas oitavas, gol fora antes da prorrogação | Pendente; grupos e agregado simples no jogo |
| MLS Cup | Playoffs por conferência; wild card; melhor de três na primeira rodada | Pendente; copa isolada do resultado da MLS |
| Champions, Europa, Conference | 36 clubes, 8/8/6 jogos, top 8 direto, 9–24 playoff | Estrutura encontrada; auditar sorteio, desempates, datas e elegibilidade |
| Copa do Mundo | 48, 12 grupos, oito melhores terceiros | Estrutura implementada; auditar desempates e chave |
| Série B | 20 clubes, 38 rodadas, 2 acessos diretos, 3x6 e 4x5 em playoffs | Regra encontrada em playoffsSerieB.js; verificar integração em todos os modos |
| Estaduais | Regulamentos específicos por UF e edição | Paulista PR 190; demais ainda genéricos |

Fontes oficiais:
- https://stcbfsiteprdimgbrs.blob.core.windows.net/img-site/cdn/REC_Copa_do_Brasil_2026_66989a5426.pdf
- https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027
- https://img.legaseriea.it/vimages/6654a871/253%20-%20Regolamento%20Coppa%20Italia%20Frecciarossa%202024-2027.pdf
- https://www.the-afc.com/en/club/afc_champions_league_elite.html/news/expanded-aclelite-set-league-stage-draw
- https://www.concacaf.com/news/concacaf-announces-2026-champions-cup-official-draw-pots-and-procedures
- https://www.mlssoccer.com/league-reports/competition-guidelines/
- https://www.uefa.com/uefachampionsleague/news/0268-12157d69ce2d-9f011c70f6fa-1000--champions-league-format-explained/
- https://www.fifa.com/en/articles/article-fifa-world-cup-2026-mexico-canada-usa-new-format-tournament-football-soccer
- https://www.cbf.com.br/futebol-brasileiro/noticias/selecao-masculina/comunicado-1/brasileirao-serie-b-comeca-com-novo-formato

Limitações: novas campanhas usam regras versionadas; saves anteriores mantêm formato. Caminhos legados e fluxo próprio de pernas do modo completo precisam de auditoria separada. Anos futuros projetam a regra conhecida, não regulamento oficial futuro.
