# F8/F13 — Reposição final com agentes livres

Piloto de correção isolado. Após as rodadas ordinárias de compra/venda e reforço preventivo, os clubes IA do História V2 reavaliam a profundidade posicional (incluindo posições secundárias aptas) e buscam jogadores profissionais livres já existentes. A meta é 22 profissionais com cobertura e, excepcionalmente, até 26 se houver carências por posição. Uma contratação por clube por rodada, com os menores plantéis primeiro. Os valores 18/22/26 e a tolerância de OVR -18/-15 são parâmetros iniciais de design, sujeitos à comparação pareada.

Não há taxa de transferência; salário real ocupa a margem do teto vigente. Sem caixa/teto verificável, candidato compatível ou margem, a carência permanece. Não cria jogador, salário artificial, caixa ou dívida. Exclui jogador controlado, indisponíveis, aposentados e registros sem contrato zero. Mantém mercado legado e clube humano intactos. Preserva a rotina central de transferência e identidade.

O limite de três reforços ordinários continua para compras; a última rodada de agentes livres não usa esse limite, mas respeita cobertura e teto. Não implementa empréstimo de atleta exclusivamente da academia nem modifica a cobrança humana de contratação livre. A auditoria #296 fornece a base para comparação. A rotina não garante 22 em todos os clubes: depende do estoque, adequação, orçamento e promoções.

Validação: cinco testes focados adicionados, além de CI geral e auditoria de formação 30 temporadas. Resultados pendentes. Não publicar antes de avaliar regressões e comparar estoque/distribuição de elencos com sementes equivalentes.
