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
