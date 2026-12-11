# Auditoria de elencos, agentes livres e cessões — F0.1/F2/F8/F9/F13

## Evidência anterior
Fonte: https://github.com/bravolucas/A-Joia/actions/runs/48781786159 (PR #293, 30 temporadas por origem; logs dos jobs direta e legado). É um candidato, não o deploy da main.

| Indicador | Direta 2026 | Direta 2055 | Legado 2026 | Legado 2055 |
|---|---:|---:|---:|---:|
| Clubes com carência posicional (407) | 60 | 356 | 66 | 372 |
| Profissionais vinculados | 9343 | 8542 | 9343 | 8456 |
| Profissionais livres | 184 | 489 | 172 | 509 |
| Jovens na academia | 1268 | 4021 | 1264 | 3980 |
| Clubes abaixo de 11 profissionais | 0 | 1 | 0 | 1 |

As carências posicionais não equivalem ao número de clubes abaixo de 22 profissionais. A auditoria antiga não fornece essa distribuição. Não houve W.O. inicial registrado, mas há partidas com equipe reduzida. O estoque final vinculado está abaixo de 407 x 22 = 8954. Não se assume que todos os livres sejam elegíveis nem que todos os jovens devam ser emprestados.

## Hipóteses verificadas no código
A reposição IA de emergência tem meta 11, a busca ordinária tem limite de compras, e a academia promove por mérito após o mercado. A IA pode vender um atleta mesmo sem cobertura ideal. Renovação tem restrição financeira e o retorno de empréstimos reduz o plantel receptor. Livres têm busca anual probabilística; a contratação humana de livre carrega custo inicial de 2 salários no pedido. Academia ainda não profissional não entra na pesquisa normal de empréstimos. A auditoria adicionada mede estoque, margem salarial, posições, profissionais abaixo de 22/11/7, disponibilidade, base e fluxos líquidos por clube. As categorias de fluxo representam mudanças observadas entre fotografias, não todos os negócios intermediários nem motivos de rejeição.

## Próximos passos de produto (não implementados neste PR)
1. IA: reposição iterativa com prioridade 7/11/22, preferindo agentes livres aptos e empréstimos sustentáveis, sem fabricação de atletas, caixa ou veto absoluto ao usuário. Calibrar contra o cenário base.
2. Agentes livres: separar taxa de transferência zero, luvas, salário, prazo e interesse; ampliar busca de emprego conforme déficit e orçamento. Validar janela e consistência de contratos.
3. Cessão de atleta ainda na academia: consentimento dos dois clubes, vínculo suficiente, identidade única, inscrição profissional temporária, divisão de salário, retorno ao proprietário, histórico e desenvolvimento por minutos. Não duplicar atleta entre academia e mundo; não promover artificialmente nem gerar atleta para preencher vaga. Iniciar como piloto de pré-temporada, depois estudar janela intermediária.
4. Medir resultados antes/depois em mesmas sementes, 10/30 temporadas, clubes frágeis e fortes, com relatórios de caixa, folha e W.O. por competição.

O PR é somente diagnóstico, sem alteração do motor. A nova auditoria usa duas carreiras de 10 temporadas e salva JSON por clube e janela. Resultados pendentes da execução CI.
