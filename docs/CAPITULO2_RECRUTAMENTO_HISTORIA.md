# Capítulo 2 — Recrutamento e gestão de elenco

## Entrega 2.1 — Planejamento estrutural
Branch própria baseada em 93ff7d0 (Capítulo 1 em homologação). Nenhuma alteração na main, Express ou PR #231. Reaproveita os mínimos por posição (22 atletas), o emparelhamento posicional, as formações do motor, o cadastro unificado e o departamento médico. Diagnóstico puro, sem persistir duplicatas, sem alterar OVR, contratos, caixa ou sorteios. Atletas identificados por mundoId/id; aposentados excluídos. Dois horizontes de virada anual: cenário sem novas contratações/renovações, remove empréstimos de entrada e contratos vencidos. Contratos de prazo desconhecido permanecem e são sinalizados; não pressupõe que empréstimos de saída voltem nem prevê aposentadoria. Idade de monitoramento: 34 linha, 37 GOL, valores de design, não regra do futebol. Desfalques explícitos e lesões médicas na data conhecida ficam separados de carências estruturais. Não projeta futuras lesões, disciplina por competição ou datas de janelas. Cobertura de XI e cobertura mínima são dois cálculos separados, não somáveis. As posições secundárias só contam com aptidão explícita. A interface de planejamento aparece na central de transferências do História v2 de clube, preservando o histórico de negócios existente.

## Verificação
Execução isolada dos módulos reais e formação extraída do código do jogo: 10 verificações dirigidas e 1.000 cenários de elenco, zero divergências na monotonicidade da cobertura/tamanho por horizonte. Testes Node e build serão executados na auditoria dedicada. Não declarar homologação visual ou integração completa antes do runner.

## Próximos blocos
2.2 — Scouting com relatórios datados, confiança/faixa, custo, validade e lista de observação.
2.3 — Pesquisa por critérios, comparação, compatibilidade com lacunas, sem transformar potencial oculto em certeza.
2.4 — Transferências com interesse, orçamento, inscrições e efetivação atômica, reutilizando operações reais.
2.5 — Contratos, custo total, salários e orçamento.
2.6 — Tempo de jogo, promessas e satisfação.
2.7 — IA de reposição baseada em necessidades, evitando desfalcar o vendedor.
2.8 — Empréstimos e janelas com calendário, dispensas e retorno.
2.9 — Central de recrutamento integrada e experiência desktop/mobile.
2.10 — Regressões, saves antigos/novos, carreiras longas, concorrência/idempotência e homologação.

O planejamento atual não é scouting, negociação automática, avaliação de qualidade por função ou previsão de desenvolvimento. O próximo bloco usará as lacunas calculadas como requisitos de busca.

## Entrega 2.2 / início 2.3 — Scouting e pesquisa
Cadastro mundial existente, somente atletas externos ativos com posição reconhecida; filtros nome/clube, posição e idade, necessidades prioritárias do diagnóstico, lista de observação limitada a 40, comparação de até três. Relatórios do ano corrente, inválidos após troca de clube do atleta ou temporada; observações permanecem no clube enquanto o estado existir. Faixas de OVR em bandas aninhadas de 15 e 5 pontos, sem mostrar OVR exato/potencial no resultado. São intervalos de design, não probabilidades calibradas. Capacidade anual de 12 créditos, custo 1 inicial + 2 aprofundado, sem mexer em caixa real. Ações puras, protegidas por clube/ano, persistidas no objeto técnico pelo setEstado existente; teste de serialização JSON, não homologação IndexedDB/navegador. Histórico de negócios preservado. Limitações: sem dias de espera, funcionários, dinheiro de scouting, filtros avançados de contratos/valor, integração de propostas, nem ocultação do OVR em outras páginas públicas do jogo. Comparação apenas temporária de interface, lista e relatórios no estado do treinador. Seis testes novos e build a confirmar no workflow. Nenhuma publicação.

## Entrega 2.3 / 2.4 — pesquisa avançada e primeira negociação
Filtros de liga, nacionalidade, duração de contrato, valor máximo, nível mínimo comprovado pela faixa de relatório, ordenação por necessidade/valor/idade/nome. Dados financeiros ausentes ou de economia antiga não são convertidos em zero. Consulta de contratação usa preço e salário do motor canônico, interesse provisório por diferença esportiva e reputação, recusa por piora do déficit posicional do vendedor, janela, 30 atletas e teto salarial. Proposta inteira em € mil entre 1 e preço pedido, piso determinístico por titularidade/prazo (livres sem desconto); o piso é interno ao modelo, não exibido na interface. Revalida cotação, disponibilidade, caixa e folha antes de confirmar, reaproveitando a transação canônica e gravando o valor efetivo na gestão e no histórico mundial. Contrato fixo de três anos, sem promessas, luvas negociáveis, contraproposta persistente, inscrições por competição, bloqueio das antigas rotas de compra ou staff de scouting. As regras novas valem apenas na rota compra-scouting do História. Sem alteração no Express. Testes de integração e build ainda a confirmar. Não publicar antes da homologação do capítulo anterior.
