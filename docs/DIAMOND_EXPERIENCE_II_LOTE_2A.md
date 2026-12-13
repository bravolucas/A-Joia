# Diamond Experience II — Pacote 2A
Base: main após publicação do PR #309. Branch isolada. Não publicar nem ativar o piloto por padrão.
## Escopo congelado
9 imagens-base, 18 arquivos WebP (1280×720 e 768×432). O plano anterior enumerou 20 cenas, não 18; esta etapa mantém as nove da seleção final. Reusar IDs reservados R04 (vestiário), R05 (imprensa) e R12 (fisioterapia) do guia original, sem colidir com os nove pares publicados. R23 entra no 2A; despedida fica em 2B. Os 11 conceitos restantes são backlog, não compromisso de nove arquivos.
| ID de arquivo (prefixo) | Direção de arte original | Integração pretendida e gate |
|---|---|---|
| r04-vestiario-prejogo | Bancos de madeira, armários simples, camisas genéricas dobradas, luz de teto convencional; sem atletas identificáveis. | PartidaLiga.jsx: somente pré-jogo; conservar R09/R10 nas ligas mapeadas, usar R04 como alternativa contextual onde não há estádio dedicado. |
| r05-sala-imprensa | Mesa, microfones, cadeiras, parede neutra, janela lateral; sem patrocinadores ou textos. | ImprensaHistoria.jsx: cabeçalho, preservar fallback atual e controles. |
| r12-departamento-medico | Maca, rolos, faixas, equipamentos de fisioterapia, janela diurna; vazio. | PainelMedicoHistoria.jsx: cabeçalho; preservar dados, dias e select. |
| r20-reuniao-tatica | Quadro magnético convencional, mesa, fichas, membros de staff fictícios vistos de costas; sala cotidiana. | Localizar painel de estratégia/plano existente; não criar etapa obrigatória. |
| r23-categorias-base | Jovens atletas fictícios em treino ao fundo, cones, rede e campo simples; composição não identificável. | Academia da História V2; manter R03 como fallback; não alterar recrutamento. |
| r24-apresentacao-treinador | Mesa de coletiva com camisa genérica dobrada, cadeira vazia e luz natural; espaço para identidade dinâmica. | Localizar momento real de contratação do treinador; não inventar evento. |
| r26-derrota-eliminacao | Banco vazio e atleta genérico de costas, estádio sem marcas, luz natural; sem placar embutido. | Resultado negativo comprovado; distinguir derrota de eliminação; preservar dados. |
| r27-conquista-titulo | Jogadores genéricos vistos de costas celebrando, papel picado moderado; sem taça na arte. | FechamentoTemporada.jsx e PopUpTitulo em CarreiraTecnico.jsx; manter TacaCompeticao e escudos como camadas independentes. |
| r30-renovacao-contrato | Mesa de madeira, caneta, folhas sem texto legível; luz natural; sem marcas. | GestaoElenco.jsx, confirmação tipo renovacao; localizar equivalente do jogador; não trocar cenário R06 de compra. |
## Critérios
- Referências de pesquisa não são arquivos de distribuição. Gerar arte inédita, inspecionar rostos, marcas, texto, geometria e recorte. Registrar referência de geração, data, termos, hash SHA-256 e transformação; revisão assistida não é certificação jurídica.
- Pares completos antes de ativar: resolverCenarioDiamond exige ambos arquivos e manifesto revisado. Sem entradas fictícias. Usar picture ou CSS responsivo com URL local validada; fallback intacto sem opt-in ou sem arte aprovada.
- 390/1366 px: capturas reais, contraste, legibilidade, foco, rolagem, controles, sem erros JS. Testar fluxo integrado onde aplicável, persistência e resultado idêntico, tráfego inicial com/sem piloto. Não alterar Express, abertura, escudos, troféus, RNG, saves ou regras.
- Tamanho alvo por imagem 768 até 100 kB, 1280 até 250 kB; exceção documentada. Não pré-carregar todos os arquivos.
- Publicação: PR draft, revisão de cada arte, suíte geral no candidato, integração somente após gate, CI da main e deploy Pages. Não confundir existência de código com entrega de imagens.
## Backlog 2B / expansão
Vestiário intervalo, túnel, chegada estádio, diretoria, recuperação indoor, comissão técnica, observação treino, demissão, despedida, premiação, rivalidade. Alocar IDs livres após conferir guia original; não reutilizar R12 ou R04/R05.
## Estado
Planejamento fechado; nenhuma nova imagem produzida, revisada ou publicada nesta etapa. A localização exata dos gatilhos de R20 e R24 ainda depende de inspeção do fluxo. A implementação deve começar por imprensa e médico, que já têm pontos reais de integração.

## Regra visual revisada pelo responsável — 12/12/2026
- Nenhum escudo, marca, patrocinador, logotipo fictício, nome de clube ou identidade de equipe deve estar incorporado ao arquivo fotográfico. Uniformes neutros; números esportivos simples são aceitáveis. Equipamentos e sinalização funcional neutra não representam identidade de clube.
- Se for desejável apresentar a identidade do clube, usar exclusivamente os componentes existentes (Escudo, LinkEntidade e TacaCompeticao), como camadas independentes da fotografia, alimentados pelo clube/competição atual. Não inferir escudo a partir da imagem, não fixar um clube, não adicionar novas marcas de terceiros. Não alterar o acervo existente.
- Em troca de clube, eventual camada de identidade deve acompanhar o estado atual confirmado; não mostrar o destino de uma proposta recusada. Na ausência de clube, omitir a camada. Validar troca de clube, ausência de clube e recarregamento, em 390/1366 px; preservar a identidade já exibida nos controles e evitar duplicação de escudos.
- Triagem visual das versões desktop efetivamente presentes no ZIP de cinco cenários: R04/R05/R12/R20/R30 sem escudos fixos aparentes; manter R20 de geração 0411913e-76af-4f03-8127-70a82126f8ac, não as alternativas com escudo genérico. Aprovação limitada à identidade visual, não certifica procedência nem direitos de terceiros. R23/R24/R26/R27 aguardam arte final neutra. Os 10 WebP seguem locais; não foram importados no manifesto.
- Prioridade: finalizar quatro cenários sem marcas fixas e resolver transferência de binários antes de homologar as imagens em execução. Não adicionar overlay meramente decorativo onde a interface já identifica o clube.
