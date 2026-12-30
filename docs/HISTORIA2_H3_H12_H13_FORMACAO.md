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

## H13 — patrocínios pessoais (24/12/2026)
- `patrociniosH13.js`: três marcas fictícias por temporada (Banco Alicerce, estável, 3 anos; Refrigerante Brisa, imagem, 1 ano, ×1,3 e +3 de fama; Chuteiras Trovão, desempenho, 2 anos, ×0,75 mais 2% por gol). As marcas só procuram a partir de fama 20; o valor cresce com a fama (≈40 mil por ano em fama 20, ≈0,8 mi em 50, ≈2,5 mi em 80) e varia de 0,8× a 1,2× pela média das relações com a imprensa (H10).
- O atleta assina entre as temporadas, na Central → Finanças; um patrocínio por vez. A receita entra no fechamento financeiro, fora da comissão do empresário, e o extrato concilia com a nova linha.
- Carreira real: receita registrada nas temporadas do contrato e extrato conciliado em todas. Testes em `tests/historia2-patrocinios-h13.test.mjs`.

## H3 — base jogável (30/12/2026)
- A opção de começar pela base aparece em toda carreira nova da História. Antes só surgia com `?historia2=` no endereço, então nenhum jogador a via.
- `lancesBaseH3.js`: cada um dos três amistosos tem uma situação da posição (goleiro, defesa, meio, ataque) com uma opção segura e uma ousada, ligadas a um atributo real. O resultado muda só a nota do amistoso e o placar; recarregar não refaz o sorteio.
- Um clube que estava na mesa e é forte demais para o mérito mostrado (acima de 8 pontos) recusa. Sempre restam três propostas.
- "Aprovado" passou de 65 para 52: aos 16 anos a nota fica entre 45 e 60, e ninguém era aprovado.
- Os placares dos amistosos quase não variavam entre atletas; o sorteio foi corrigido.
- Fora do escopo: categorias por idade e temporada completa de base.

## H13 — vida pessoal e livro de movimentos (30/12/2026)
- `vidaPessoalH13.js`: rotina escolhida na Central → Finanças, entre as temporadas, e que vale até a troca. Equilibrada (sem custo nem efeito, padrão), Família por perto (8% do salário, +3 de estado mental, −1 de fama), Descanso e disciplina (5%, risco de lesão ×0,93, −1 de fama) e Vida pública (10%, +2 de fama, −1 de estado mental, risco ×1,05).
- O custo sai no fechamento da temporada e entra no extrato anual, que continua conciliando.
- `c.livroH13`: cada compra, luva, decisão de evento e fechamento de temporada registra a diferença real do patrimônio e o saldo. Guarda os últimos 120 movimentos. Movimentos anteriores a este registro não são reconstruídos.
- Só vale com o motor História 2.0. Carreiras antigas não mudam.
- Conferido em carreiras simuladas parciais (5 a 7 temporadas por rotina): livro igual ao saldo em todas as temporadas. O efeito em carreiras longas foi calculado pela fórmula, não medido em massa.
