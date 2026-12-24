# H14/H15 — histórico, premiações e legado
Base: #348, commit f2178209. Candidato empilhado; sem publicação.

## H14
- Histórico filtrável por ano/clube a partir das temporadas de jogador. Jogos, gols, assistências, defesas, jogos sem sofrer gols, OVR e nota quando existentes.
- Preserva os totais legados separados dos totais das temporadas; o motor atual inclui alguns gols internacionais no acumulado. Não deduz totais de seleção nem corrige o passado.
- Estatísticas por competição com marcação de origem; distribuição simulada não equivale a súmula individual. Conciliação por métrica e cobertura desconhecida quando dados faltam.
- Títulos de clube, seleção e prêmios separados. Pódios existentes da Bola de Ouro e melhores marcas pessoais; não gera ranking novo nem confunde melhor temporada com recorde mundial.
- Auditoria de anos duplicados e diferenças entre conquistas por temporada e lista global. Sem apagar registros. Pendente: estatísticas por partida (H6), links para entidades, nova votação contextual e recordes universais.

## H15
- Retrospectiva compacta do atleta após aposentadoria na prévia História 2.0. Snapshot versionado por identidade, uma única vez; sem duplicar mundo ou arquivos históricos. Saves anteriores recebem visualização derivada, sem inventar idade ou ano de aposentadoria.
- Não modifica regra de elegibilidade, aposentadoria forçada, museu, caminhos pós-carreira ou início de treinador. Usa iniciarCarreiraTecnico existente; snapshot preservado pelo spread do estado. Não modifica treinador independente nem Express.
- Pendente: validar transição natural de carreira longa, continuidade e legado após anos como técnico, apresentação visual da despedida e persistência real. Não equivale ao H15 integral.

## Validação
Seis testes unitários de histórico/legado, mais um teste integrado de uma temporada real e transição pelo motor com fixture de idade. Aguardam CI. Os workflows dos PRs anteriores ainda incluem retestes pendentes; não publicar.

## Próxima prioridade — consolidação e H16
1. Corrigir todas as falhas de CI no SHA exato, verificar build e regressões existentes.
2. Consolidar cadeia de PRs sem perder correções de branches ancestrais e sem misturar candidatos F/Diamond não homologados.
3. Executar calendário de clubes e seleções, medir cobertura H6, validar fechamento único e conciliar H4/H5/H7 antes de ativar os efeitos.
4. Completar pacotes ainda parciais H3/H8–H15, principalmente base jogável, transferências dentro da temporada, decisões e vínculos, seleção contextual, livro financeiro, histórico canônico.
5. Executar browser desktop/mobile, saves antigos, import/export, proteção contra falha de storage, evolução e aposentadoria natural, >=100 carreiras, desempenho e rollback. Nenhuma conclusão de fase ou release antes dos gates.

## H14 — recordes por partida e comparativo por clube (24/12/2026)
- `recordesPartidasH14.js`, das fichas H6 gravadas (só partidas de clube com ficha do atleta): melhor atuação (nota), mais gols num jogo, hat-tricks, maior sequência marcando, adversário "freguês" e comparativo por clube (jogos, gols, assistências, gol por jogo, nota média). Trecho anterior a uma troca no meio do ano conta para o clube de origem.
- Central → Histórico, só com o motor ativo. Carreira real de 4 temporadas: 143 partidas, melhor atuação 9.6, dois hat-tricks. Testes em `tests/historia2-recordes-partidas-h14.test.mjs`.

## H15 — reconhecimento na aposentadoria (24/12/2026)
- `reconhecimentoH15.js`: homenagens pela identificação H11 (Lenda: jogo de despedida e camisa aposentada; Ídolo: jogo de despedida; Querido: homenagem antes de um jogo, no máximo três clubes) e Halls da Fama (do clube onde é Lenda; nacional com legado ≥ 400 ou pódio na Bola de Ouro; mundial com legado ≥ 640 ou Bola de Ouro).
- Aparece no legado ao fim da carreira, só com o motor ativo. Carreira real completa (20 temporadas, legado 432): ídolo do Botafogo, Hall da Fama nacional. Testes em `tests/historia2-reconhecimento-h15.test.mjs`.
