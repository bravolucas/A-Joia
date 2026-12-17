# História 2.0 — execução aprovada em 16/12/2026

Fonte: Plano Diretor H1–H16 (Word v1.0 aprovado pelo proprietário). Este registro operacional não substitui o documento integral. Escopo: jogador História e continuidade pós-aposentadoria. Nenhuma ativação no Express, treinador independente, completo ou desafios. Preservar abertura, escudos, troféus, museu, saves e identidade Diamond. Não fundir com candidatos F em andamento sem homologação conjunta.

## Roteiro
| Fase | Pacotes de trabalho | Dependências |
|---|---|---|
| H1 | 1 inventário; 2 baseline; 3 contratos; 4 migração/flags/backup; 5 orquestração e idempotência | F16 |
| H2 | 1 central e navegação; 2 agenda e situação; 3 caixa de entrada; 4 próxima ação e atalhos; 5 responsividade/arte | H1, Diamond |
| H3 | 1 identidade; 2 prólogo opcional; 3 avaliações por posição; 4 ofertas de base/contrato; 5 marcos | H1/H2/H4 |
| H4 | atributos/potencial; evolução mensal; trajetórias não lineares; envelhecimento; auditoria | H1/F1/F2 |
| H5 | técnico, concorrência, papel, confiança e feedback | H4/F4/F6 |
| H6 | participação, minutos, instruções, lances e ritmos | H4/H5/F3/F4 |
| H7 | treino individual, carga, condição, lesões e retorno | H4/H6/F5 |
| H8 | empresário, sondagens, janelas, propostas e contratos | H5/H6/F8 |
| H9 | personalidade, escolhas, consequências, memória e narrativa | H5–H8/F6/F13 |
| H10 | imprensa, reputação, notícias e repercussão | H9/F13 |
| H11 | companheiros, rivais, liderança e idolatria | H5/H9/F6 |
| H12 | convocação, concorrência, calendário e legado internacional | H6/H8/F12 |
| H13 | finanças, patrimônio, vida pessoal e limites esportivos | H8/H9 |
| H14 | estatísticas, histórico, prêmios, recordes | H6/H12/F14/F15 |
| H15 | despedida, retrospectiva, museu e transição técnica | H11/H14/F15 |
| H16 | calibração, >=100 carreiras, saves, desktop/mobile e release | H1–H15/F16 |

Blocos: B1 H1/H2; B2 H4/H5/H7 (integrar após H6); B3 H6; B4 H8; B5 H9/H10/H11; B6 H3/H12/H13; B7 H14/H15; B8 H16. Desenvolvimento em branches; integração somente após regressão.

## H1.1 — inventário inicial comprovado por leitura de main
- App.jsx: entrada História; ModoRapido.jsx (2621+): estado {etapa,c,card,...}, escolha de slot, criação, fila de gravação, orquestração de agenda e pós-temporada. Criação e treinador compartilham componente, não estado/slot.
- rapido.js (264,1564,2001,4272+): criação, jogarTemporada, fecharTemporada (já retorna edição registrada para repetição do ano, e rejeita agendas pendentes), persistência v1. Não substituir esse fechamento.
- copasJogador.js (101+,223+,334+): chave de decisão de copa, agenda unificada, liga, playoffs, copa, seleção e marcos; ritmos jogo a jogo/principais/até data. A chave obsoleta de copa já é rejeitada; avanço de liga depende de registro do placar. Não criar segunda súmula.
- projetosCarreira.js: projeto, confiança e reputação consolidados no fechamento anual; JornadaUI/jornadaJogador: memórias, duplas, empresário e relação com clube. TreinosPretemporada, mercadoEmpresario, ProgressaoCarreiraUI alimentam H2.
- chavesCarreira.js: ajoia_rapido_v1, ajoia_treinador_v1, ajoia_express_v1, ajoia_express_anual_v1. O primeiro também comporta treinador pós-aposentadoria. Checar fase e c.tecnico, não apenas slot.
- armazenamentoMundo.js: IndexedDB, localStorage, fila, checkpoints e recuperação; importarBackupHistoria atualmente valida treinador História V2. Não reutilizar importação para jogador sem contrato próprio.
- ModoRapido.jsx: setEstado salva antes de publicar estado; aposFechar usa trava por museuId/codigo + ano, liberada em erro. Há chamadas que calculam estado antes de entrar na fila; auditoria de duplo clique/concorrência é necessária, não afirmar bug sem reproduzir.
- carregarRapido retorna null em exceção ou envelope inválido; não tratar null como autorização para sobrescrever um slot ocupado. Investigar recuperação e abertura seletiva antes de integrar migração.

## H1.2 — baseline a executar
Fixar SHA, seeds e casos: criação goleiro/linha, legado sem extensão H, transferência/empréstimo, lesão, título, calendário parcialmente salvo, fechamento repetido, aposentadoria/transição. Registrar idade, ano, OVR, totais, títulos, contagem de súmulas, bytes JSON (não confundir com bytes reais IndexedDB), latência de gravação e reabertura, falhas. Comparar mesma seed com flag desligada. Sem baseline medido nesta entrega.

## H1.3 — contrato piloto
Módulo isolado historia2/contratos.js: projeção de atleta, identidade fornecida pelo fluxo canônico, evento, oferta, participação e progresso. Ausência de dados vira null; não inventar minutos, IDs ou histórico. Chave de participação/progresso exige identificador canônico e não usa placar ou posição da lista. Sem efeitos no motor.
## H1.4 — proteção piloto
Extensão aditiva opt-in, somente slot História em fase de jogador, desativada por padrão; não ativa em envelope desconhecido, corrompido, técnico ou aposentado. Versão futura desconhecida preservada. Não migrar saves automaticamente. Exportação/importação real pendente; não usar storage neste módulo.
## H1.5 — orquestração
Manter autoridade de rapido.js/copasJogador.js e fila de ModoRapido. Registro piloto idempotente por chave canônica; conflito rejeitado, nunca substituir resultado. Refatoração do fluxo ativo depende de baseline e testes.
## Gate
Testes unitários do módulo, CI geral/build, baseline reproduzível de navegador, saves legados, equivalência nos outros modos. Não publicar nem ativar flag antes dos gates. H2 pode avançar como projeção somente leitura depois do contrato.

## Rodada 2 — H1.2 e H2.1–H2.5 (candidato)
- H1.2: script scripts/baseline-historia2.mjs e job baseline: 2 seeds, GOL/ATA, uma temporada cada, OVR, totais, títulos, tamanho JSON, tempo de motor e fechamento repetido após serialização. Não equivale a teste real de IndexedDB ou a carreira completa. Aguardando resultado do workflow.
- H2: central.js projeta atleta, contrato, moral, confiança, próximo compromisso fornecido pelo calendário canônico, acumuladores confirmados de liga e última temporada encerrada. Não mostra projeções anuais como estatística real. Caixa de entrada de decisões, avisos, contratos e sondagens do ano; sem fabricar mensagens.
- CentralHistoria2.jsx/CSS: visão geral, agenda, mensagens, atalhos reais de ficha/OVR/conquistas entre temporadas; prévia de leitura no ModoRapido.jsx. Só para jogador História com primeiro clube escolhido. URL ?historia2=preview; nenhuma flag persistida. Sem preview, a central não aparece. Sem nova ação sobre o motor ou modificação de dados esportivos.
- Seis testes de projeção e isolamento adicionados à rotina dedicada. Ainda faltam validação de navegador a 390/1366, checagem de overflow, interação com janelas e autoavanço, carregamento de save real, decisão sobre integração definitiva com Diamond e remoção de duplicidade visual com a central legada.
- H1.4/5 continuam parciais; não migrar saves automaticamente. H2 ainda é prévia e não autoriza publicação. Nenhuma aprovação de CI deve ser presumida.
