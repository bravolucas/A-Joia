# F0.2 — persistência segmentada e estabilidade em dispositivos
Base de trabalho: d06dd2a141a8705f209565c0ff1ba0c57ffd7e34 (PR #258). Branch isolada; não integrar antes da homologação F0.1. Escopo inicial: Treinador História v2, carreira direta e pós-aposentadoria.

## Evidências da F0.1
- Workflow Capítulo 1 (run 48576377526): 305/305 testes e build aprovados.
- Auditoria 30 temporadas (run 48576377436): ambas as origens aprovadas, 518.061 partidas registradas, 319.629 com evidência de emergência, 198.432 sem evidência, zero W.O. inicial comprovado, 100 jogos com equipes reduzidas e zero violações. Nenhum clube acima do teto salarial nas avaliações anuais.
- Na edição de 2055, carência posicional em 366/407 clubes na carreira direta e 375/407 no legado; nenhum abaixo de sete elegíveis na avaliação. Melhorar planejamento preventivo posteriormente sem reintroduzir veto.
- Métricas Node da edição de 2055: universo serializado de 165.927.005 bytes na origem direta e 180.754.257 bytes na origem legado. O campo arquivoCompactado antigo ignorava Blob.size e recaía no tamanho bruto. **Não interpretar esses valores como gzip medido.** Corrigida a medição para ArrayBuffer.byteLength ou Blob.size, registrar formato e tipo. O teste real de Chromium já usa ambos os campos.
- Run 48580188925: 45 temporadas com persistência no Chromium em andamento, duas origens. Não equivale a testar aparelho físico.

## Diagnóstico confirmado no código
1. O armazenamento já separa universo do estado mutável e evita regravar arquivo se sua referência não mudou.
2. A virada anual cria uma nova referência do universo e dispara nova compressão do histórico inteiro, inclusive edições antigas imutáveis.
3. A leitura inicial percorre os registros principais e hidrata todos os universos referenciados antes de popular o cache; o codec ainda materializa JSON completo na leitura.
4. Compactação gzip direta em fluxo está disponível e já é utilizada na gravação. Acima de 16 MiB usa Blob. Não regredir para serialização monolítica sem necessidade.
5. Universo contém edições, mapas de clubes e atletas com históricos, seleções e índices derivados. Segmentar apenas edições não elimina todo o crescimento; medir antes de alterar mapas.

## Roteiro de implementação (sem integração nesta revisão)
| Bloco | Entrega | Critério de aceite |
|---|---|---|
| F0.2-A | Medir bytes efetivos, tempo de compressão, escrita, leitura, heap, quota estimada, bytes por componente e por slot | Distinguir JSON bruto, gzip, fallback JSON e Blob; métricas reproduzíveis |
| F0.2-B | Codec experimental de edições históricas por ano e manifesto ordenado | Reconstrução JSON equivalente, preservar ordem, campos desconhecidos, IDs e resultados; falhar quando faltar segmento |
| F0.2-C | Persistência versionada com gravação transacional de segmentos novos e manifesto | Reutilizar anos imutáveis sem recompactação; não publicar ponteiro parcial; falha preserva último save |
| F0.2-D | Leitura sob demanda e cache com limite | Consultar temporada específica sem hidratar todas; manter APIs síncronas antigas até migração segura |
| F0.2-E | Migração de gzip-v1/JSON/embutido, exportação e checkpoints | Compatibilidade bidirecional da exportação lógica, validar identidade; sem apagar o original até confirmação |
| F0.2-F | Auditoria 6/30/45 temporadas e aparelhos físicos | Desktop, Android Chrome e iOS Safari reais quando disponíveis; aferir tempo, memória e recuperação após interrupção |

## Restrições
- Nenhuma perda de informação, redução arbitrária de histórico ou exclusão automática de saves.
- Identidade, chaves de edição, súmulas, lances, conquistas, tabelas e histórico de cada atleta preservados.
- O fechamento do ano continua sendo a única origem de atualização esportiva. A leitura não simula.
- Isolar Express, História legado e demais modos; não alterar regras esportivas nesta fase.
- Sem metas numéricas inventadas de desempenho: estabelecer baseline com logs de 45 temporadas; comparar mesma carreira e dispositivo. Avaliar redução de escrita e memória separadamente.
- Até homologação: não integrar ao PR #258, não publicar.

## Progresso F0.2-B — codec experimental
- Implementado em src/simulacao/arquivoHistoricoSegmentado.js: manifesto versionado com ordem global, agrupamento anual, reconstrução das chaves originais, reaproveitamento de segmentos pela identidade das edições imutáveis, identificação de alterações e remoções. Dados de clubes, atletas e demais campos permanecem integralmente no restante do universo.
- Compressão por ano utiliza o codec existente. Leitura de um ano não solicita os outros. Segmento ausente, ano incompatível, descritor duplicado e ordem incompleta são rejeitados.
- A identidade referencial permite reaproveitamento dentro da mesma sessão; após recarga, a estratégia persistente ainda precisa de controle de versão/integridade transacional. Não detecta mutações indevidas in-place nem substituição de um segmento por outro do mesmo ano e quantidade. Não ativar em produção antes da F0.2-C.
- Quatro testes dirigidos e workflow isolado configurados (revisão 2692723). Nenhuma alteração no IndexedDB, nos saves ativos ou nas regras esportivas.

## Baseline F0.1 — 45 temporadas aprovado
Run 48580188925, duas origens concluídas. Direta: save bruto 359.309.895 bytes, gzip 154.758.996 bytes, gravação 9.820 ms, abertura largura 390 px 2.529 ms; legado: 361.410.763 bytes, gzip 156.755.868 bytes, gravação 8.803 ms, abertura 390 px 2.383 ms. Ambas preservaram os hashes de universo e demais componentes verificados. Métricas de Chromium em CI, não equivalem a celular físico.

## Progresso F0.2-C — persistência experimental
- Banco próprio ajoia-historia-segmentada-experimental-v1. Sem mudanças no banco de produção, nos marcadores do localStorage, ou no fluxo ativo.
- Gravação prepara compressão fora da transação; cabeçalho, segmentos novos/alterados e remoções são aplicados atomicamente na mesma transação. Comparação de revisão impede sobrescrita concorrente; segmento reutilizado precisa existir. Recarga completa reconstitui o plano referencial. Consulta anual usa uma transação consistente e descomprime só o segmento solicitado (o cabeçalho ainda inclui o restante codificado).
- Testes com fake-indexeddb: recarga, inclusão de ano, concorrência, rollback com erro injetado, segmento ausente e isolamento de slots/banco. Workflow 48584137800 iniciado. Dependência de teste instalada apenas no workflow experimental; antes de integrar à suíte geral, declarar dependência de desenvolvimento e testar no Chromium real.
- Limites: restante do universo ainda é recodificado a cada gravação; o codec supõe snapshots imutáveis; não há verificação criptográfica de conteúdo nem cache limitado. Não há integração de saves, migração, exportação ou checkpoints ativos. Não publicar antes desses controles e homologação.

## F0.1 integrada e F0.2-D — manifesto leve e cache
- F0.1 PR #258 integrado em main 9dc869b: 17/17 workflows de PR aprovados, auditorias de 30 e 45 temporadas aprovadas. Deploy condicionado à CI da main (run 48586720946), ainda não confirmado.
- Persistência experimental v2 separa manifesto do restante do universo; consulta anual lê apenas manifesto e segmento solicitado. Migração experimental v1→v2 na mesma transação, 11/11 testes aprovados no run 48586580793. Não é migração do save de produção.
- Cache LRU experimental por slot/ano/revisão: padrão de 3 anos e 12 MiB em bytes JSON UTF-8 (não heap real); valores configuráveis, não aferidos em aparelho físico. Confirma existência e revisão no IndexedDB, evita reabrir segmento imutável em cache; clone defensivo para consumidores, descarte por quantidade/orçamento, limpeza por slot. Não detecta corrupção de conteúdo que preserve chave/revisão; validação criptográfica ainda pendente. Limite aplica-se apenas ao cache, não à memória total do jogo. Testes de revisão, isolamento, mutação, LRU e ausência adicionados, run 48588346465. Ainda sem conexão com saves ativos.

## Integridade de conteúdo — manifesto experimental v3
- Baseline de cache: 13/13 testes aprovados (run 48588400540). Novo selo SHA-256 em blocos de 4 MiB, com formato e tamanhos na raiz, para cada edição anual e o restante do universo. Detecta alterações acidentais mesmo com chave/ano/quantidade/revisão idênticos. A leitura verifica o registro persistido antes de devolver conteúdo em cache; evita descompressão repetida, mas volta a ler e calcular o hash do segmento para não mascarar corrupção.
- V1/v2 experimentais ainda legíveis; primeira gravação v3 sela e regrava todos os segmentos uma única vez, mantendo a atomicidade. Posteriormente, anos imutáveis reutilizam selos e registros, sem recalcular hash no salvamento. A existência de segmentos reutilizados é verificada na transação; conteúdo integral é verificado na leitura, não em toda gravação.
- Não é assinatura autenticada: não protege de alteração coordenada do conteúdo e dos selos, nem sela a ordem do manifesto. Exige crypto.subtle (contexto seguro). Medir custo adicional dos hashes em Chromium e dispositivos móveis. Testes de corrupção de objeto, Blob e mapas restantes incluídos; nova homologação em andamento. Sem migração do banco de produção ou ativação no jogo.

## F0.2-E — migração experimental de backup lógico
- Integridade v3: 16/16 testes aprovados no run 48589661187. Nova migração em src/simulacao/migracaoSegmentadaHistoria.js aceita envelope lógico História v2 validado pelo validador de produção. Separa os universos em lote de preparação exclusivo, preserva envelopes, ordem, campos e referências compartilhadas. Universos distintos continuam distintos. Selos de principal, metadados e universos; reconstrução e comparação lógica integral antes de publicar descritor com add (sem sobrescrita concorrente).
- Somente banco experimental; não lê diretamente os registros ativos de produção, não troca marcador localStorage e não apaga original nem checkpoints. Falha deixa lote experimental possivelmente órfão, sem backup publicado. Coleta de lotes órfãos e integração do commit de produção permanecem pendentes. Comparação integral exige memória e tempo adicionais; medir com backup de 45 anos antes de propor ativação.
- Cinco testes adicionados: equivalência, origens e universos diferentes, falha parcial, concorrência e corrupção de referências. Workflow da revisão 90b61ba configurado. Ainda falta comparar desempenho real, validar em navegador real e implementar migração de produção com rollback.

## Fechamento da F0 — posição de 10/12/2026
- F0.1: publicação confirmada em GitHub Pages, run 48596053934, main 9dc869b; todos os três jobs de publicação concluídos. CI da main run 48586720946 aprovada. Pontos de cobertura das competições e carências posicionais permanecem como limitações conhecidas, sem alegar que todos os W.O. de partidas sem evidência foram verificados.
- F0.2: 21/21 testes experimentais aprovados no run 48590521189. Dependência fake-indexeddb declarada no package.json para a suíte geral.
- Benchmark opt-in run 48605802508 (revisão 75ed86f): carreiras reais de 6 e 45 temporadas nas duas origens; compara mesmo universo em gzip monolítico e banco segmentado, abertura integral, consulta de uma edição anual, cache, bytes de valores armazenados (não quota real) e gravação de uma alteração isolada em um ano. Hash lógico idêntico requerido. A alteração isolada não representa uma virada real de temporada. Compressão monolítica direta como referência; segmentado inclui selos na leitura/gravação. Não confundir com teste de migração completa, aparelhos físicos ou memória total. Sem resultados ainda.
- Migração experimental: limpeza de lote privado não publicado adicionada para falha e concorrência; valida existência de publicação antes de excluir apenas chaves com o UUID exato. Se a aba morrer ou a limpeza falhar, órfãos ainda podem existir. Testes atualizados, CI pendente.
- Critérios para concluir F0.2: validar benchmark, medir memória e migração integral em Chromium; decidir se ganho compensa complexidade e custo dos selos; implementar integração opt-in com rollback e compatibilidade de exportação/checkpoints; testes de saves reais e CI geral; publicação confirmada. Não considerar F0.2 concluída só com testes experimentais.
