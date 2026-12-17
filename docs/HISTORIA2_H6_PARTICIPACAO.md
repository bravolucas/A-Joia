# H6 — participação individual (piloto)
Base: PR #344, commit 5314d146. Mantém o fluxo e os placares de copasJogador.js. A correção de CI (ausência de lockfile) foi aplicada tanto à branch H1/H2 quanto à H4/H5/H7; usar npm install como o projeto sem lockfile requer. Não é instalação totalmente reproduzível; registrar isso no baseline.

## Evidência e limites
O motor História predefine produção anual; lancesJogadorCopa distribui parte dessa produção em partidas com minutos/titularidade e eventos. CalendarioRecentes conserva somente 8 jogos. A liga usa placar canônico mas não fornece ficha universal do atleta. Copa tem lances em jogos decididos, sem nota por jogo e sem registro integral de substituições. Playoff atualmente sem lances individuais. Não reconstruir esses dados a partir de gols ou nota anual. Seleção e momentos individuais têm fluxo distinto ainda não conectado.

## Entrega
- participacao.js: livro versionado opt-in, por atleta/edição/clube, separado do resultado oficial. Inicialização explícita, nunca automática. Registro de placar com identidade fornecida pelo ponto canônico, e ficha de participação quando válida; caso contrário ficha null. Não confundir 0 minutos confirmados com ausência de ficha. Gols/assistências limitados ao placar; entrada derivada somente do modelo existente de reserva em 90 minutos; saída e nota desconhecidas permanecem null. Nenhum sorteio.
- copasJogador.js: registrarRecente encaminha liga, copa e playoff ao livro quando existente. Chaves específicas de origem. O legado permanece sem livro e sem mudanças no resultado. Penalidades ainda pendentes não são capturadas como partida concluída. Sem recuperar jogos antigos da lista limitada.
- Resumo: cobertura, jogos, titularidades, minutos, gols e assistências confirmados. Conflito de chave não sobrescreve resultado nem bloqueia carreira, mas impede consumo H4.
- Ponte H4: janela explicitamente fechada com limites de data, mês de edição e total esperado independente, pelo menos 2 fichas e 50% de cobertura. Datas europeias negativas não são automaticamente transformadas em meses brasileiros. Sem inferir participação ou treino onde falta dado.
- Cinco testes novos; o workflow existente executa a suíte. Nenhum teste de browser/partida completa executado nesta rodada.

## Próxima etapa
1. Capturar livro em carreira nova de teste (opt-in de homologação), comparar mesma seed com piloto desligado e checar carga/tempo de save.
2. Identificar jogos de seleção e automatizados, chaves canônicas de copa por partida (não por decisão de pênaltis) e duração real de prorrogação; conciliar cobertura com calendário independente. Reavaliar robustez das fichas.
3. Evoluir H6 para escalação real por concorrência, entradas/saídas, avaliação contextual por posição e integração H5/H7. Não substituir participação anual antes de validar todos os campeonatos.
4. Só integrar saldo H4 ao OVR após conciliação anual e migração homologada; não conceder bônus duas vezes.
5. Testar pausa/reabertura, progressão, desktop/mobile e saves de outros modos. Não publicar.

## Rodada adicional
- Central H2 mostra cobertura, partidas, minutos, gols, assistências e titularidades quando o livro pertence ao atleta e à edição em curso. Conflitos visíveis, sem atribuir completude à amostra.
- Reconhecimento de prorrogação estruturada do motor e validação de clube/placar na ficha.
- Teste de integração por calendário real de Flamengo, seed H6CAL-FLAMENGO, comparando piloto ligado/desligado e reabertura JSON após cada passo; exige mais de oito partidas retidas, sem alteração do resultado ou duplicidade. Aguardando CI deste commit.
- Evidência anterior: workflows 49805244798 e 49805256554 concluídos com sucesso (contratos e baseline); workflow 49805546230 concluído com sucesso (contratos H6 e baseline antes destes novos commits). Não equivale a homologação do navegador.
