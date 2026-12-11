# F8/F9/F13 — Resultado das 80 temporadas (11/12/2026)
## Evidência
Execução 48842904110, commit bf8a51539db665fc5f389f9b65adcabcde76aeee. Oito trabalhos concluídos com sucesso, dez temporadas cada. Origem direta seed A e origem legado seed B; quatro políticas de auditoria. As ações usam operações reais do motor, exclusivamente no simulador de auditoria, não automatizam decisões do jogador na interface.
## Fechamentos de clube controlado com menos de 11 profissionais
| Política | Direta A | Legado B | Total |
|---|---:|---:|---:|
| Sem ações | 3 | 4 | 7 |
| Renovar vencimentos | 4 | 1 | 5 |
| Renovar e promover base | 1 | 1 | 2 |
| Gestão completa | 0 | 1 | 1 |
No cenário direta A com renovação simples, o último fechamento não tem clube controlado: não contabilizar desemprego como elenco vazio. Portanto os denominadores com clube são 20, 19, 20 e 20, respectivamente. Comparação descritiva, não causal: trajetórias, clubes e orçamento podem mudar. A diferença entre sete e uma ocorrência representa 85,7% menos ocorrências nesta amostra, não garantia universal.
## IA
Zero ocorrências de clube IA abaixo de 11 profissionais em todos os 80 fechamentos. Ocorrências clube-temporada abaixo de 22 (não clubes únicos): sem ações 427; renovação 413; renovação e base 407; gestão completa 407. O mínimo de 11 e a referência de 22 são critérios distintos; não declarar todos os elencos completos.
## Pontos de continuidade
- Quantificar ações aceitas/recusadas de cada tipo e custos a partir dos oito JSONs dos artefatos, antes de atribuir resultados a promoções ou contratações específicas.
- Investigar legado B: as três políticas ativas produziram a mesma série de profissionais [22,18,24,19,16,15,12,11,9,11]. Verificar elegibilidade, orçamento e efetividade real das operações adicionais.
- Não contratar automaticamente para clube humano nem criar atletas artificiais para preencher vagas. Priorizar avisos de vencimentos, profundidade e opções de reposição disponíveis.
- Auditar meta 22 por posição e faixa de orçamento, não apenas contagem total. Separar saídas obrigatórias, transferências voluntárias e mudança de clube.
## Estado de integração
O comparador e as políticas experimentais estão nesta ramificação de auditoria, não equivalem à publicação do jogo. O candidato PR #309 contém a proteção funcional anterior e a interface de alertas; a bateria de 80 temporadas não é uma prova de que a política experimental foi integrada ao runtime.
Links: https://github.com/bravolucas/A-Joia/actions/runs/48842904110 e https://github.com/bravolucas/A-Joia/pull/309.
