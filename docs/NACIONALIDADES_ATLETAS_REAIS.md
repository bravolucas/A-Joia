# Auditoria das nacionalidades dos atletas reais

O catálogo inicial contém 1.775 identidades em 66 clubes, todas com nacionalidade cadastrada. A revisão documentou 1.767 nacionalidades em fontes externas. O usuário confirmou as oito restantes, identificadas como tal no CSV.

O [CSV da auditoria](NACIONALIDADES_ATLETAS_REAIS.csv) organiza o resultado por clube de origem, nome no jogo, código, fonte e critério de conferência. As identificações usam o elenco do clube, registros de partidas ou transferências e, quando necessário, a posição, a grafia alternativa e o histórico do atleta. Quando a representação esportiva é conhecida, ela tem precedência sobre a cidadania ou o país de nascimento. O Alan Franco do Atlético-MG, por exemplo, representa o Equador. O homônimo do São Paulo segue com a Argentina.

As principais fontes de cruzamento foram o [snapshot Público CC0 de 5 de setembro de 2026 do Transfermarkt](https://www.kaggle.com/datasets/davidcariboo/player-scores), os [elencos da ESPN](https://www.espn.com/soccer/teams), os perfis do Transfermarkt e as referências complementares ligadas por registro. O jogo usa um catálogo local e funciona sem consultar essas fontes durante uma carreira.

Os saves passam pela correção ao carregar. A chave usa o clube de origem para encontrar um atleta mesmo depois de sua transferência. A correção atualiza o cadastro do mundo e seus espelhos atuais de elenco e mercado. Ela preserva o ID e os registros de partidas, transferências, títulos e convocações anteriores. Os 62 nascimentos dos lotes anteriores seguem documentados nos próprios relatórios.


## Integração com História V2

O catálogo de 1.775 atletas passa a prevalecer sobre os lotes parciais. Mantém-se a origem da identificação, os espelhos do Arquivo Vivo, a proteção do jogador controlado e dos atletas da base, e a migração idempotente. Maurício (Palmeiras) passa de BRA para PAR também no lote 4, pois representou o Paraguai na Copa de 2026: https://ge.globo.com/futebol/copa-do-mundo/noticia/2026/06/12/entenda-por-que-brasileiro-do-palmeiras-defende-o-paraguai-na-copa-do-mundo.ghtml. Os 86 países jogáveis do catálogo principal são preservados; nomes adicionais não significam inclusão automática de novas seleções.
