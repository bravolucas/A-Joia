# História 2.0 — candidato integrado H16
Base main: 8be415ae8319f5ba6864493da3558f2c2ff320b8. Origem do candidato: #350, 13da570f. Comparação com main antes do H16: 60 commits à frente, zero atrás, 35 arquivos; todos os blocos H1–H15 presentes. Correção de instalação de dependências presente. Não publicar e não encerrar os PRs de origem antes de revisar o candidato único.

## Ativação de homologação
- Sem parâmetro: fluxo legado. Não ativar novos cálculos.
- ?historia2=preview: central e comparador, visualização. Prólogo opcional explicitamente escolhido pelo usuário pode registrar formação; não habilita H1/H6.
- ?historia2=pilot: nova carreira livre recebe extensão H1 opt-in; na temporada iniciada pelo fluxo normal, livro H6 recebe partidas capturadas. H9 registra deltas de escolhas elegíveis e H15 congela resumo no encerramento. A URL não migra saves existentes nem altera Carreira do Dia, Express ou treinador direto. Remover URL oculta interface; o opt-in persistido permanece na carreira piloto. Nenhum cálculo novo de OVR/lesão/escalação é ativado.
- Se qualquer operação de homologação falhar, preservar a versão atual de produção. Não usar piloto em save importante; utilizar perfil de navegador separado.

## Verificação disponível
- H1/H2 e Bloco 2: contratos/baseline aprovados nos candidatos anteriores. H8, H9–H11, H3/H12/H13: workflows de contratos e baseline aprovados nos SHAs consultados. H14/H15 e H16 precisam de evidência própria; aprovação anterior não é aprovação do SHA final.
- CI de main: lógica, build, regressões, carreiras massivas e Playwright. Workflow H16 adicional roda duas larguras (390,1366), nove abas, capturas, identidade e temporadas do save legado, preview desligado e erros JS. Não cobre toda matriz de dispositivos, recuperação real de falhas ou revisão humana de imagens.
- Auditoria H16 de 100 carreiras naturais: dez partes disjuntas; exige 100 seeds únicas e sucesso, agrega p95, número de temporadas, diferenças de títulos e métricas não conciliadas. Usa motor automático legado e retrospectivas H14/H15; não representa o novo motor interativo. Divergências registradas no relatório exigem análise posterior, não são automaticamente sanadas. npm install sem lockfile; dependências não totalmente reproduzíveis.

## Gates restantes (bloqueiam release integral)
- H1: backup/restauração e migração controlada, falhas de armazenamento, reabertura real.
- H2: revisar capturas desktop/mobile, navegação e duplicidade de UI legada; validação visual Diamond.
- H3: base jogável, avaliações/rejeição/ofertas de clubes.
- H4/H5/H6/H7: cobertura completa de partidas/seleção, escalação real, substituições, notas, janelas mensais verificadas, recuperação e conciliação anual; aplicar evolução somente uma vez. Piloto mede fatos existentes.
- H8: mercado durante temporada, pré-contratos, propostas formais, negociação e persistência de transferências.
- H9/H10/H11: efeitos narrativos, entrevistas/redes fictícias, relações de atletas por identidade e eventos confirmados.
- H12: convocação contextual, cobertura e nacionalidades históricas.
- H13: livro transacional, patrocínios, escolhas pessoais.
- H14/H15: estatística por partida, premiação contextual, transição natural e continuidade de treinador.
- H16: revisão das falhas e 100 carreiras, p95 comparativo com baseline equivalente, browser 360/390/768/1024/1366/1920, testes dos saves e proteção dos demais modos, proveniência de artes e rollback. Nenhum gate declarado completo sem relatório no SHA candidato.

## Reversão
Não alterar main neste PR draft. Se o candidato falhar, corrigir branch integrada. Só após homologação, merge controlado e verificar SHA de deploy. Para rollback de código, reverter merge aprovado (sem reverter ou sobrescrever saves dos usuários). Testar leitura de extensões antigas e futuras antes da liberação.

## Rodada de integração H4–H7
- cicloTemporada.js: baseline de atributos capturado na abertura da temporada piloto; cruzamento de cada rodada consumida com identidade, data, mando e adversário do registro H6. Janelas de mês de edição (não mês civil) fecham somente quando todas as rodadas programadas daquele intervalo foram consumidas. Exige registro de cada rodada e cobertura de fichas mínima do H4. Copas/seleções não entram no denominador. Se faltam registros, sinaliza; não inventa partidas ou minutos.
- Tendência de titularidade das últimas cinco rodadas com pelo menos três e fichas completas. Carga observada de liga nos últimos sete dias equivalentes (conversão de 30 dias por mês simulado), sem estimar disponibilidade, fadiga, lesão ou sessões de treino.
- Central mostra evolução fracionária projetada e estados de janelas, titularidade e carga. Fechamento anual grava resumo de auditoria e OVR real separado, sem somar saldo experimental aos atributos. Não modifica a fórmula anual nem simulação de placares. O escopo é parcial (liga somente).
- Cinco testes novos; aguardam CI. Na revisão anterior be53b771: contratos H1, núcleo técnico e Copa do Mundo aprovados, CI geral/H16 ainda em fila ao consultar. Não afirmar aprovação deste SHA. Próximo: testar fechamento real em liga completa com piloto, corrigir cobertura de copas/seleção e implementar política de escalação/treinamento e conciliação do saldo antes de ativar efeitos.

## Rodada de cobertura de copas
- Conciliação H6 na finalização da campanha de clube. Desdobra confrontos agregados em duas partidas oficiais (ida/volta); pênaltis não são terceira partida. Preserva fichas existentes e recupera somente placares ausentes, com data/ficha nulas. Compara multiplicidade de mando e placar; não prova identidade individual em confrontos com placares idênticos. Arquivo inválido ou registro excedente impede recuperação automática. Não altera placares, lances ou classificação; apenas piloto.
- Central informa total oficial, placares conciliados, fichas, faltantes, excedentes e entradas inválidas das copas encerradas. Sem reconstruir minutos, titularidade, lesão ou treino para partidas sem ficha. Janelas H4 continuam exclusivamente de liga; a cobertura da seleção ainda não foi implementada.
- Quatro testes unitários de conciliação e um teste integrado de temporada inteira do Flamengo com reabertura JSON, liga/copas, resolução da pausa de seleção existente quando necessária, auditoria de cobertura e fechamento idempotente. Não equivale a teste de IndexedDB ou seleção interativa completa. Resultados dependem de CI do novo SHA.

## Rodada H12 — participação internacional
- Livro de seleção por atleta, edição e nacionalidade, separado do H6 de clubes. Captura lances existentes da Copa compartilhada quando resultado definitivo, incluindo conclusão de disputa de pênaltis como a mesma partida; amistosos usam linha do atleta (id usuario) na súmula já produzida pelo motor. Sem ficha válida = dados desconhecidos. Não simular minutos nem mudar convocações, sorteios, resultado ou estatísticas existentes.
- Central Seleção apresenta partidas, fichas, jogos, minutos, gols e assistências por Copa do Mundo, continental e amistosos, da edição em curso ou última temporada registrada; conflito visível. A captura não alimenta evolução H4, não reconstitui seleções de saves legados e ainda não cobre integralmente o resolvedor de seleção antigo nem reconcilia o arquivo oficial de todas as campanhas.
- Quatro testes unitários e um teste integrado de Copa 48 com comparação exata piloto/legado, reabertura JSON e conciliação de gols/assistências e identidade. Aguardando CI. SHA anterior 47c0c85b ainda estava em fila/pending no início da rodada; não declarar aprovação. Evitar novos commits meramente documentais enquanto o candidato é validado.

## Candidato contemporâneo — integração com main e hotfix continental
- Reunião do candidato H15/H16 (PR #381, f87f1fd), main atual (5287846: F16 e estaduais Express) e correção continental independente (PR #383, eca8ed2).
- A única resolução textual na união com o hotfix foi em prepararCopasJogador: guardar vagas da Sul-Americana e edição externa da Libertadores antes de executar o callback de inicialização H6. Ambos os mecanismos permanecem ativos.
- O teste de motor integral ganhou cenário de Sul-Americana com todos os flags H ativos, verificando a repescagem pela edição externa, o fechamento anual e o arquivo de campeões. A suíte de exclusividade das 200 temporadas também integra o gate H16.
- Para PR à main, a regressão geral ocorre no workflow Validar A JOIA (toda a suíte, matrizes e agregadores). H16 mantém verificações rápidas, testes focados, navegador e 100 carreiras naturais. Não considerar a execução H16 isolada como aprovação; os dois workflows devem concluir no mesmo SHA. Em bases intermediárias e dispatch permanece a suíte geral própria, com timeout de 75 minutos.
- Nenhuma ativação padrão dos flags, alteração de saves encerrados ou publicação. As 100 carreiras naturais ainda são do motor legado; não confundir com 100 carreiras inteiras no engine ativo. Os gates restantes documentados acima continuam aplicáveis.

## Continuidade do engine ativo — teste multitemporada
- Dois cenários determinísticos com todos os flags ativos: ATA (Flamengo, Flamengo, Porto) e GOL (Benfica, Benfica, Flamengo). Três temporadas seguidas por carreira, com virada de ano/idade pelo fechamento real e transferência explícita antes da terceira. Não é uma simulação natural de mercado nem de aposentadoria completa.
- Reabre pelo carregador real `carregarRapido` no meio e no encerramento do calendário, com JSON em localStorage simulado (não IndexedDB real). Exige identidade, flags, livro H6 preservados, fechamento idempotente, H4/H6 aplicados e histórico H14 posicional completo. Compara cada temporada antiga e cada campeão continental já arquivado, incluindo os cinco torneios sul-americanos/europeus, com o estado após o próximo fechamento. Exige zero divergência de títulos e de métricas conhecidas; valores ausentes não são inventados. A aposentadoria em idade preparada testa o legado H15 na transição para técnico.
- Execução local inicial: 2/2 cenários, 6 temporadas, 336 partidas de clube registradas, 108 participações do atleta, zero divergências de títulos ou métricas conhecidas nos seis relatórios. Libertadores/Sul-Americana e as três copas UEFA com campeões distintos em todos os anos. Duração aproximada: 151 s. Após observar os relatórios, as duas verificações de divergência foram também transformadas em asserts; o workflow remoto deve testar essa versão estrita no SHA final.
- Workflow isolado de continuidade para o PR intermediário e main. Não interrompe os jobs do PR #384 nem ativa flags em produção. A suite geral continua obrigatória; os gates de storage real, carreira natural do motor ativo e demais frentes seguem abertos.

## Rodada 18/12/2026 — 100 carreiras naturais no motor ativo
- `simularCarreiraAutomatica` ganhou a opção `motorAtivo`, desligada por padrão: com ela, cada temporada é percorrida pelo calendário interativo (`proximoCompromissoJogador`, momentos, seleção e avanço até a data), com todas as flags H opt-in e o fechamento real. Sem a opção, o fluxo legado não muda.
- `scripts/auditar-historia2-motor-ativo.mjs` roda carreiras do início à aposentadoria, com 10 posições e 8 nacionalidades. Registra por carreira: temporadas conciliadas pelo H6, divergências de títulos, métricas não conciliadas, legado H15 serializado, tempo, bytes e os campos maiores do estado.
- Workflow `validar-historia2-motor-ativo.yml`: 20 partes × 5 carreiras e agregado que exige 100 códigos únicos, todas aposentadas, sem falhas e sem divergência de títulos.
- Execução local da primeira carreira (GOL): 20 temporadas, 8 clubes, 20/20 temporadas conciliadas no H6, 0 divergências de títulos e 0 métricas não conciliadas, em cerca de 32 s por temporada (643 s no total).
- Tamanho do estado (JSON sem compressão), mesmo código e mesmo ATA, 3 temporadas: motor ativo 29,5 MB contra 28,3 MB no legado (+4%). A diferença por temporada vem de `torneios` (110–180 KB), `livroH6` (~25 KB) e `treinoH7` (~17 KB). O crescimento grande, de cerca de 4,5 MB por temporada, está no `universo` e no `mundo` e ocorre igualmente no legado: em 20 temporadas o estado chega a cerca de 138 MB sem compressão. É tema do F16.4 (benchmarks de 30/45 temporadas e compactação), não do motor H.
- Prêmios H14 (`premiosH14.js`): defesas conciliadas do goleiro e trilha das entradas da Bola de Ouro, só com opt-in integral; integrados com 5 testes unitários.
- Desempenho: a carreira legada equivalente (GOL, 20 temporadas, 134,9 MB) levou 135 s, contra 643 s no motor ativo (cerca de 4,7× por temporada). Bloqueia a ativação padrão até haver perfil e otimização.
- Continua pendente: IndexedDB real, backup e restauração do jogador História (H1) e mercado durante a temporada (H8). A ativação padrão, decidida para carreiras novas, só entra depois desses gates.
