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

## H11 — identificação com os clubes (24/12/2026)
- `identificacaoH11.js`: pontos de 0 a 100 por clube a partir do histórico (temporadas, jogos, gols, títulos, capitania e torcida), com níveis De passagem, Querido, Ídolo e Lenda. Nada novo no save.
- Central → Relações: "Identificação com os clubes", clube atual primeiro.
- Consequência na janela H8 (só com propostas abertas): ídolo que recusa ganha +3 de torcida (lenda +4); ídolo que sai, por troca imediata, acordo ou pré-contrato, perde 8 (lenda 12). A tela da janela avisa antes da decisão.
- Testes: `tests/historia2-identificacao-h11.test.mjs` e cenário de janela em `tests/historia2-janela-h8.test.mjs`.
