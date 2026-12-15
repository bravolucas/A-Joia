# F8/F13 — Complemento numérico responsável de elencos

Candidato de 15/12/2026, base e43c3c5d. A auditoria anterior de 10 temporadas registrou 35/34 clubes abaixo de 22 profissionais; a proteção de saídas de IA já evitou plantéis IA abaixo de 11 na amostra. A causa desta nova hipótese é a etapa final de livres recusar posições já cobertas quando o elenco está entre 18 e 21 atletas, ainda que exista margem e atleta elegível. Não se presume que essa seja a única causa.

## Política candidata
- Preservar a reposição normal e a contingência posicional, antes de qualquer complemento numérico. Reavaliar carências e priorizar plantéis menores em cada rodada.
- Depois de esgotadas as duas etapas, permitir profissional livre existente e apto em posição já coberta, desde que abaixo da meta de 22, sem superar o mínimo posicional em mais de um atleta de posição principal. Goleiros extras não entram nesse complemento; a faixa de qualidade é limitada.
- Nenhuma criação de atleta, dinheiro, contratação humana automática, alteração de teto ou venda forçada. Mantém elegibilidade, margem salarial, zero taxa e controle de movimentos. A meta de 22 não é garantia; carência posicional remanescente não deve ser mascarada.

## Validação necessária
Três novos testes de regressão: prioridade posicional global, limite por posição e orçamento/autonomia. Rodar CI geral e auditoria existente de quatro combinações (direta/legado, sem ações/renovação humana, 10 temporadas), comparar por controle e por posições, verificar custo e qualidade; depois ampliar para 30 temporadas. Não publicar antes de conferir evidência; nenhum resultado longitudinal medido nesta rodada.

## Primeira auditoria — 15/12/2026
Workflow [49538384156](https://github.com/bravolucas/A-Joia/actions/runs/49538384156), quatro jobs aprovados; dados do fechamento de 2035, 407 clubes por carreira.

| Origem | Política | Abaixo de 22 (todos) | Abaixo de 22 (IA) | Carência posicional (IA) | Abaixo de 11 (IA) |
|---|---|---:|---:|---:|---:|
| Direta A | Sem ações | 39 | 38 | 178 | 0 |
| Legado B | Sem ações | 30 | 29 | 206 | 0 |
| Direta A | Renovar vencimentos | 24 | 23 | 195 | 0 |
| Legado B | Renovar vencimentos | 31 | 30 | 187 | 0 |

A referência histórica de 35/34 (sem ações) sugere resultado misto, não superioridade comprovada. A carreira legado com renovação teve clube humano com zero profissionais no fechamento; a política não executa compras e não garante renovações. Investigar causas antes de inferir falha de mercado. A análise do estoque livre mostra quase todos abaixo de OVR 50; uma simples ampliação de agentes livres não resolve clubes de elite. Não mesclar ainda.

## Gate comparativo pareado
Executar exatamente a base publicada e o candidato em quatro combinações idênticas, mantendo a política de gestão. Medir fechamentos, separar IA/humano, comparar carências numéricas e posicionais. O gate conservador exige que a soma das vagas numéricas da IA, acumulada nos fechamentos de cada política, não piore, nem o número final de clubes IA abaixo de 22, nem a soma das carências posicionais finais; também não admite aumento de registros IA abaixo de 11. Resultados não substituem uma auditoria de 30/45 temporadas. Se falhar, manter PR fora da main e investigar. Não ajustar pesos com base em apenas duas sementes.
