# História 2.0 — H3/H12/H13, primeira entrega
Base: #347, commit 1709d5ae. Candidato empilhado; não publicar.

- H3: prólogo opcional na criação livre em preview, com escolha de foco posicional e avaliação dos atributos iniciais já sorteados. Preserva criação direta, Carreira do Dia, atributos, contrato e propostas iniciais. Registro versionado, idempotente, apenas em carreira nova de 16 anos. A central mostra o primeiro contrato e a estreia quando registrados. Não é ainda uma temporada jogável de base: faltam avaliações interativas, categorias, rejeição e ofertas baseadas em desempenho.
- H12: aba Seleção, corte de referência do motor, elegibilidade, concorrentes da posição no último elenco conhecido, estatísticas separadas de Copa do Mundo/continental/amistosos e campanhas encerradas. Não infere nacionalidade de campanhas antigas nem soma escopos automaticamente. Não altera convocação; faltam calendário e decisão por forma/participação, auditoria de seleção e dados históricos por nacionalidade.
- H13: aba Finanças, patrimônio, receitas acumuladas, salário, investimentos, extrato anual com conciliação e simulador de despesas/reserva. Valores do motor em milhares de euros. Extrato incompleto explicitado; não reconstruir transações entre temporadas, nem criar dinheiro. Faltam livro transacional, patrocínios, escolhas de vida e calibração de efeitos.
- Sete testes novos; aguardam CI. A correção de instalação de dependências dos testes de calendário foi replicada nas branches #345–347. O H8 tinha baseline e auditoria Copa do Mundo aprovados, mas suíte de contratos falhou por lz-string ausente antes do teste real; reteste necessário.
- Sem homologação de navegador, ativação geral ou publicação. Próximo: H14/H15, seguido de consolidação funcional e H16.

## H12 — radar do técnico da seleção (24/12/2026)
- `radarSelecaoH12.js`: orientação para o atleta, sem mudar a convocação. Usa o corte de `caminhoSelecao`, os rivais de posição do último elenco e a forma recente na liga (média das últimas dez notas H6, mínimo quatro).
- Situações: titular, convocável (com a posição na fila), observado (quantos pontos faltam), distante e inelegível. Forma boa ou ruim entra no texto.
- Legado internacional somado das campanhas registradas (convocações, jogos, gols, Copas e continentais).
- Central → Seleção, só com o motor ativo. Testes em `tests/historia2-radar-selecao-h12.test.mjs`.
