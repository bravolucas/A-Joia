# História 2.0 — H9/H10/H11, primeira entrega
Base: #346, commit 804665fe. Candidato empilhado, sem publicação.

## H9 — escolhas e consequências
Diário usa memórias e ecos existentes, separa lembrança prevista de consequência registrada e não inventa texto de escolha legado. Captura opcional de variações reais de moral, fama, patrimônio, atributos e torcida do mesmo clube na memória já criada pelo resolverEvento; exige extensão H1 ativa e slot História, não ativa com URL de preview. Sem bônus novo ou alteração de regras. Pendente: ativação controlada, ampliar consequências por personalidade, decisões contextuais mensais e testes de persistência/fila.

## H10 — imprensa
Feed filtrável por categoria, até 30 registros recentes de memórias, conquistas e notícias já gravadas. Não fabrica manchetes sobre resultados futuros. Fama atual vem do save. Pendente: cobertura por partida, entrevistas e repercussão em redes sociais fictícias, sem inventar citações de pessoas reais.

## H11 — relações
Torcida por clube, temporadas, capitania, mentor/duplas e rivalidade a partir do histórico. Elenco atual por identidade de jogador, inclusive empréstimo; não trata co-presença como amizade. Personagens fictícios identificados quando marcados na fonte. Pendente: vínculos por partida com atletas do mundo, efeitos de entrosamento, rivalidades por confronto e transição de parceiros fictícios existentes sem perder memórias.

## Integração
Central H2, preview somente leitura, abas Diário, Imprensa, Relações. Seis testes novos. Homologação de browser, integração com eventos e saves reais ainda não feita. Não publicar. Próximo bloco H3/H12/H13 e consolidação dos gates anteriores, conforme plano aprovado.

## H10 — cobertura por partida e veículos (24/12/2026)
- `coberturaImprensaH10.js`: quatro veículos fictícios com viés próprio (Gazeta do Gramado, técnico; Rádio Arquibancada, torcedor; Portal Apito Final, sensacionalista; Canal Resenha FC, crítico). Nenhuma pessoa real e nenhuma citação.
- Cada partida jogada (ficha H6) recebe uma manchete de um veículo escolhido de forma determinística; o tom segue o desempenho (nota, gols, assistências), o viés e a relação de antes do jogo (desafeto pesa a mão, aliado alivia).
- A relação de cada veículo (Aliado, Simpático, Neutro, Crítico, Desafeto) acumula partida a partida, com leve retorno ao neutro (3% por jogo) para a fase recente pesar mais.
- Tudo é derivado das fichas já gravadas: nada novo no save, saves antigos com fichas H6 ganham a cobertura sem migração, e reabrir gera o mesmo texto.
- Central → Imprensa: "Seus veículos" e "Cobertura das partidas", só com o motor ativo. Testes em `tests/historia2-imprensa-h10.test.mjs`.
- Coletivas (24/12): no motor ativo o repórter da coletiva é um dos quatro veículos; o tom da resposta mexe na relação com cada um conforme o viés (quem perguntou sente 1,5×). Os ajustes ficam em `c.imprensaH10` (um conjunto por ano) e entram depois das partidas daquele ano. A tela mostra "Como a imprensa recebeu". Fluxo legado sem mudança.
- Pendente na H10: repercussão de declarações ao longo da temporada (cobrança de promessa já existe no legado).

## H11 — identificação com os clubes (24/12/2026)
- `identificacaoH11.js`: pontos de 0 a 100 por clube a partir do histórico (temporadas, jogos, gols, títulos, capitania e torcida), com níveis De passagem, Querido, Ídolo e Lenda. Nada novo no save.
- Central → Relações: "Identificação com os clubes", clube atual primeiro.
- Consequência na janela H8 (só com propostas abertas): ídolo que recusa ganha +3 de torcida (lenda +4); ídolo que sai, por troca imediata, acordo ou pré-contrato, perde 8 (lenda 12). A tela da janela avisa antes da decisão.
- Testes: `tests/historia2-identificacao-h11.test.mjs` e cenário de janela em `tests/historia2-janela-h8.test.mjs`.

## H9 — dilema da promessa quebrada (24/12/2026)
- `dilemasH9.js` + evento `promessaQuebrada`: entre temporadas, no motor ativo, quando a promessa de papel (H5) foi descumprida na temporada anterior no clube atual.
- Escolhas, guardadas em `c.dilemasH9` com efeito duradouro em sistemas existentes:
  - conversar com o técnico: confiança do clube +12 (pesa na titularidade H5), moral +2;
  - reclamar publicamente: confiança −8, torcida +3, relação com a imprensa como resposta provocadora (portal sobe, canal crítico cai), registrada à parte da coletiva do ano;
  - pedir para ser negociado: confiança −6 e +8 na chance dos pedidos da janela H8 daquele ano.
- Testes em `tests/historia2-dilemas-h9.test.mjs`.
