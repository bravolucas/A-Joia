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
