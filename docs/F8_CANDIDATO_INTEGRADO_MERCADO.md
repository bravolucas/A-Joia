# F8/F13 — Candidato integrado de mercado e sustentabilidade dos elencos

Integra as entregas #296, #297, #298/#300, #299/#301/#303 e #302 a partir da main e5a13f8. Concilia explicitamente lib.js (renovações + empréstimos de academia), mercadoTecnico.js (propostas abertas + agentes livres + cessão manual) e ScoutingHistoria.jsx (cotação flexível + interface categorizada). Mantém documentação e testes de cada pacote. Não inclui as frentes independentes #282/#293/#294/#295, que exigem integração posterior.

## Referência antes das correções
Auditoria #296, execução 48787479593, sementes direta A e legado B, 10 temporadas, 407 clubes. Fechamento 2035:
| Indicador | Direta | Legado |
|---|---:|---:|
| Abaixo de 22 | 112 | 120 |
| Abaixo de 11 | 1 | 0 |
| Abaixo de 7 | 1 | 0 |
| Carências posicionais | 238 | 249 |
| Vagas numéricas | 311 | 327 |
| Vagas posicionais | 613 | 620 |
| Livres | 539 | 546 |
| Empréstimos ativos | 9 | 10 |
| Sem margem salarial | 186 | 188 |

CSA: 14 profissionais e 12 jovens no início de 2035, 0 profissionais e 12 jovens ao fechamento, margem salarial 54 (€ mil/mês). Confiança: 4 profissionais ao fim de 2028. Os logs resumidos não provam a composição das saídas nem se era clube humano. Consultar JSON por clube/fluxo antes de atribuir causa. A comparação deve monitorar também clubes humanos separadamente, sem contratação automática contra a vontade do jogador.

A mesma rotina #296 será executada pelo CI com as mesmas sementes. Resultados ainda pendentes. Não publicar antes da comparação, da correção de regressões e da homologação visual. Nenhuma garantia de eliminação de carências: restrições financeiras e decisões humanas permanecem.
