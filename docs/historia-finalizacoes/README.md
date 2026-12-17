# Validação do bloco de partidas do História

O bloco integra finalizações que produzem o placar, xG, gestão automática do banco, minutos, autoria, defesas, notas e arquivo persistente no PR #231.

## Verificações

- 91 testes dirigidos nas suítes de calendário, copas/preparação, autoria, finalizações, Express/transição, cronologia, mundo completo, mundo vivo e histórico individual.
- Temporada de 38 rodadas no História v2, interrompida por serialização/recarga; registros anteriores preservados e fechamento concluído.
- Amostra determinística de 72.000 partidas em três perfis para comparar médias e probabilidades com o modelo pré-jogo.
- Ida/volta, prorrogação, pênaltis, aptidão secundária, banco insuficiente/duplicado, minutos, defesas, autoria, fechamento anual e descompressão.
- Build de produção concluído. Permanecem avisos anteriores de chunks grandes, script registerSW e chave viceFinal duplicada em AJoiaGame.jsx.

## Conferência visual

As capturas usam um cenário sintético renderizado pelo componente real ResumoPartida, com nomes fictícios, 11 titulares e 3 reservas utilizados. Chromium nas larguras de 390 e 1366 px, ficha expandida, 14 atletas e três eventos de troca; nenhum erro de JavaScript ou transbordamento horizontal. As capturas verificam o resumo; não constituem homologação integral de navegação ou publicação.

![Resumo em celular](390.png)

![Resumo em desktop](1366.png)

## Limites do bloco

As chances utilizam parâmetros de design ainda não calibrados com partidas reais. As trocas alteram autoria e minutos, sem recalcular o perfil coletivo durante a partida. Disciplina, substituições manuais, fadiga acumulada e cobertura do novo motor em playoffs/jogos automáticos especiais continuam pendentes. Saves sem eventos não recebem um passado reconstruído. O bloco está em desenvolvimento no PR e não foi publicado em produção.
