# A JOIA • Atlas de direção de interface do Modo História

Direção aprovada em 30/12/2026 • Guia de continuidade para Claude, Codex e equipe de design
Ponto de partida da integração [main após o PR #450](https://github.com/bravolucas/A-Joia/commit/645ccaf46f91fcb3122ca2131477bba9893ef11a).

## Guia de continuidade para Claude

Revisão de 30/12/2026. O desenho do Atlas foi aprovado como direção visual. A implementação está na [branch de trabalho](https://github.com/bravolucas/A-Joia/tree/design/atlas-central-historia). O [último estado auditado](https://github.com/bravolucas/A-Joia/tree/1b419aa6801390dd290cab64b1dfa9807605902b) antecede esta revisão documental. A aprovação da direção não autoriza integrar à main ou publicar.

| Se você precisa… | Abra primeiro |
|---|---|
| Localizar uma mudança e seus arquivos | [Histórico por entrega](#historico) e [mapa do código](#codigo) |
| Entender a intenção de cada cena | [Cinco cenas](#cenas) e [estado implementado](#estado) |
| Encontrar uma referência e entender o uso | [Índice por tarefa](#aplicacao), [consultas](#consultas) e [catálogo de links](#catalogo) |
| Retomar a Caixa de Entrada | [Fluxo compartilhado](#caixa) e [protótipo sugerido](#prototipo) |
| Planejar copas, evolução e cartas | [Sequência proposta](#sequencia) e [aplicações das três fontes novas](#novas) |
| Verificar uma entrega | [Protocolo de validação](#validacao) |

**Decisão de escopo.** Continuar o desenho da carreira do jogador no Modo História. Proteger a abertura aprovada, Express, Treinador, H13, saves antigos, regras de decisão, simulação, escudos e troféus. As notas originais registram intenções do protótipo. Para saber o que funciona hoje, consultar os arquivos e os testes da branch. A demonstração HTML não está versionada nesta árvore. O guia deve permitir retomar o trabalho sem ela.

<a id="historico"></a>
## Histórico por entrega

[Comparar a base do PR #450 ao último estado auditado](https://github.com/bravolucas/A-Joia/compare/645ccaf46f91fcb3122ca2131477bba9893ef11a...1b419aa6801390dd290cab64b1dfa9807605902b). O intervalo cobre oito entregas e 29 arquivos distintos, incluindo este guia, 20 arquivos de interface ou apoio e oito arquivos de teste. Os números abaixo indicam a ordem das entregas. A comparação é com a base da branch, não com a main de hoje.

| Etapa | O que mudou | Para que serve e onde conferir |
|---|---|---|
| 01 · Direção | Registro de cinco cenas e 58 referências originais | Recuperar intenção visual e critérios sem depender da conversa. |
| 02 · Central | Personagem na abertura da semana, alternância de destaque, tratamento da correspondência e prévia da Agenda | Ver a próxima ação e conferir o confronto sem consumir uma rodada. Testar com e sem adversário confirmado. |
| 03 · Cabeçalho | Identidade, OVR e navegação nos seis atalhos | Trocar de área mantendo contexto e acesso à ficha de cálculo. Testar teclado e janela estreita. |
| 04 · Preparação | Comparativo do maior ganho aplicado e destaque do plano ativo | Diferenciar as opções mesmo quando o OVR arredondado permanece igual. Conferir a lista completa antes de confirmar. |
| 05 · Ficha e trajetória | Consulta dos seis atributos, peso por posição e seletor de temporada | Explicar o perfil atual e permitir consultar o passado sem alterar o jogador. |
| [06 · Meu clube](https://github.com/bravolucas/A-Joia/commit/80b01d61e32261b3fde1f97ec022928d49f9acf0) | Busca, filtros, duas fases de jogo e camisas interativas | Consultar companheiros por posição e voltar ao elenco com os filtros preservados. |
| [07 · Liga](https://github.com/bravolucas/A-Joia/commit/5552b3f63a93e3691e70669b95eebb1a5378342a) | Três desenhos táticos, foco por setas, estádio, placar e participação | Distinguir a estratégia antes do clique e entender o resultado depois dele. |
| [08 · Pesquisa](https://github.com/bravolucas/A-Joia/commit/1b419aa6801390dd290cab64b1dfa9807605902b) | Fontes 59–61 e recomendações de uso | Referências para protótipos. Nenhuma dessas ferramentas foi instalada por essa entrega. |

Para recuperar os diffs individuais das oito entregas em um clone com histórico completo, use `git log --reverse --oneline --name-status 645ccaf..1b419aa` e depois `git show SHA` com o identificador retornado. Para consultar a versão corrente de um arquivo, clique no nome abaixo na branch. Para reproduzir a auditoria histórica, use a árvore fixada no topo.

<a id="codigo"></a>
## Mapa do código e dos dados

O ponto de entrada é [ModoRapido.jsx](../src/jogador/ModoRapido.jsx). Procure o símbolo indicado com a busca do editor. O arquivo é compartilhado entre fluxos. Alterar uma regra global aqui pode atingir outros modos.

| Onde chegar no jogo | Componente e estilo | Origem dos dados, ação e limite |
|---|---|---|
| História → evento após a escolha do primeiro clube | [CentralSignature.jsx](../src/jogador/CentralSignature.jsx) · [CentralSignature.css](../src/jogador/CentralSignature.css) | `centralSignature` exige `SAVE_HISTORIA`, etapa `evento` e ausência de `primeiroClube`. `perfil` alterna a chamada localmente. `irPara` desloca o foco. |
| Faixa superior e atalhos | `CartaoCarreira` em ModoRapido · [CabecalhoAtlas.css](../src/jogador/CabecalhoAtlas.css) | `navegarAtalhos` movimenta o foco. Central retorna ao destaque. Caixa, jogador e clube abrem gavetas. Trajetória aponta para `csg-trajetoria`. Conquistas aciona `onEstante`. |
| Central → Caixa de entrada | [CaixaEntradaSignature.jsx](../src/jogador/CaixaEntradaSignature.jsx) · [CSS](../src/jogador/CaixaEntradaSignature.css) · [mensagensCarreira.js](../src/jogador/mensagensCarreira.js) | `gaveta === "inbox"`. `projetarComunicados` e `projetarConversas` alimentam a janela. Preservar total, registros visíveis e ações condicionais. |
| História 2.0 → Agenda ou Mensagens | [CentralHistoria2.jsx](../src/jogador/historia2/CentralHistoria2.jsx) · [CSS](../src/jogador/historia2/CentralHistoria2.css) · [central.js](../src/jogador/historia2/central.js) | `centralHistoria2Disponivel` controla a presença do painel. `projetarCentralHistoria2` prepara o modelo. Verificar [copasJogador.js](../src/jogador/copasJogador.js) para o próximo compromisso. |
| Semana com preparação disponível | [PreparacaoSignature.jsx](../src/jogador/PreparacaoSignature.jsx) · [TreinosSignature.css](../src/jogador/TreinosSignature.css) | `preparacaoSignature` exclui encerramento forçado, evento, resultado de desafio, desafio pendente e automático. [catalogoTreinos.js](../src/jogador/catalogoTreinos.js) organiza opções. [detalheOvr.js](../src/jogador/detalheOvr.js) calcula o impacto. |
| Meu jogador → atributo ou OVR | [MeuJogadorSignature.jsx](../src/jogador/MeuJogadorSignature.jsx) · [CSS](../src/jogador/MeuJogadorSignature.css) | `fichaSignature` exige atleta de História fora do papel de técnico. Conferir `detalharOvr` e `onOvr`. Alternar o atributo só consulta seu peso. |
| Trajetória → temporada | `TemporadaAtlas` em ModoRapido · [TrajetoriaSignature.css](../src/jogador/TrajetoriaSignature.css) | Usa registros concluídos. Com a lista vazia o seletor não aparece. Selecionar uma temporada não deve abrir ou fechar linhas do histórico. |
| Meu clube → Elenco → Tática | [MeuClubeSignature.jsx](../src/jogador/MeuClubeSignature.jsx) · [meuClubeSignature.js](../src/jogador/meuClubeSignature.js) · [CampoAtlas.jsx](../src/jogador/CampoAtlas.jsx) · [CSS](../src/jogador/CampoAtlas.css) | `dadosMeuClube`, `jogadoresDoClube` e `opcoesDaPosicao` sustentam a consulta. Separar o clube de empréstimo do contrato de origem. Não gravar uma escalação. |
| Calendário → liga ou playoff | [PartidaLiga.jsx](../src/treinador/PartidaLiga.jsx) · [PlanoAtlas.jsx](../src/jogador/PlanoAtlas.jsx) · [DiaDeJogoAtlas.css](../src/jogador/DiaDeJogoAtlas.css) · [CompeticoesSignature.css](../src/jogador/CompeticoesSignature.css) | `signature && modoJogador` habilita Atlas. `dadosCalendarioJogador` fornece o confronto. `acaoCalendarioJogador` continua responsável por jogar. [ResumoPartida.jsx](../src/comum/ResumoPartida.jsx) interpreta a participação registrada. |
| Calendário → copas | [CopaEscolha.jsx](../src/treinador/CopaEscolha.jsx) · [CSS compartilhado](../src/treinador/CopaEscolha.css) | Tela existente. A adaptação Atlas ainda é proposta. Procurar as chamadas em `copa`, `copasClubes` e `estadual`. Restringir os estilos ao atleta de História. |

### Artes locais e composição

| Cena | Abrir as artes | Enquadramento e função |
|---|---|---|
| Próxima ação | R32 [desktop](../arte/diamond/r32-tunel-1280.webp) · [celular](../arte/diamond/r32-tunel-768.webp) | O túnel direciona o olhar ao atleta. Reservar o lado da chamada para texto legível. |
| Perfil e confronto | R11 [desktop](../arte/diamond/r11-estadio-noite-1280.webp) · [celular](../arte/diamond/r11-estadio-noite-768.webp) | Estádio como contexto. Na liga, manter o cenário específico quando disponível. Evitar luz forte por trás do placar. |
| Comunicação do clube | R04 [desktop](../arte/diamond/r04-vestiario-prejogo-1280.webp) · [celular](../arte/diamond/r04-vestiario-prejogo-768.webp) | Vestiário para a decisão. Preservar a leitura em papel no arquivo e balões nas conversas. |

[PersonagemCinematico.jsx](../src/comum/PersonagemCinematico.jsx) recebe a identidade do atleta. Tratar corte de busto e enquadramento separadamente do fundo. Verificar nome longo, número de dois dígitos, uniforme claro e idade diferente da usada na demonstração. Não gravar elementos da interface dentro da imagem.

<a id="caixa"></a>
## Caixa de Entrada por dentro

O [painel compartilhado](../src/jogador/CaixaEntradaSignature.jsx) é `CaixaEntradaPainel`. Há dois caminhos. A janela independente usa `showModal()` e restaura o foco anterior ao fechar. A aba Mensagens da História 2.0 incorpora o painel diretamente. Um seletor iniciado por `.cis-dialog` só alcança a janela. Validar ambos sempre que a estrutura comum mudar.

| Situação | Comportamento atual a preservar | Refinamento proposto |
|---|---|---|
| Abrir com uma decisão ou sem conversas | Abre em Comunicados oficiais. Em outros casos abre em Mensagens. | Dar prioridade visual à ação sem criar mensagens fictícias. |
| Trocar de aba | `escolherAba` limpa a seleção anterior. `atual` cai no primeiro registro disponível. | Deslizar o traço da aba. Preservar os contadores e anunciar a seleção com `aria-pressed`. |
| Ler uma correspondência | `.cis-lista` contém os botões. `.cis-leitura` exibe `.cis-documento` ou `.cis-chat`. | Separar visualmente o que está aberto, o foco atual e o que exige resposta. |
| Ir para decisão | `onDecisao` chama `irDecisaoInbox` quando disponível, fecha a gaveta e leva o foco a `csg-proximo-passo`. | Conservar “Ir para decisão”. Só a escolha efetiva pode produzir um resultado. Não rotular a leitura como resposta. |
| Abrir um contrato | `onFicha` permite consultar a ficha quando fornecido. | Evitar um botão sem destino quando o componente for incorporado sem esse callback. |
| Lista vazia ou parcial | Há estados vazios e informação sobre o limite de registros. | Exibir a orientação no espaço da leitura sem preencher a lista com conteúdo inventado. |

**Exemplo de revisão.** Abra uma decisão do treinador, consulte um contrato e volte aos comunicados. A pessoa precisa reconhecer a pendência mesmo com o contrato selecionado. Abra a decisão pelo botão existente, confira o foco no destino e compare o save antes de responder. Na versão incorporada, repita a consulta com os callbacks disponíveis. Um teste de navegação não deve escolher uma resposta automaticamente.


## Leia primeiro

O usuário aprovou as cinco cenas do protótipo A-JOIA-Atlas.html. O pedido é substituir a organização de página por uma experiência de carreira centrada no atleta. Evitar recriar o painel antigo com novas bordas, várias caixas do mesmo peso ou uma nuvem de indicadores. Responder na primeira tela a três perguntas. Quem estou vivendo? O que aconteceu? O que posso fazer agora?

O protótipo usa Caio Lima, Santos, datas, atributos e situações simuladas. Não transportar esses valores para o produto. O estado da carreira é a única fonte de verdade. Trabalhar em branch, mostrar capturas comparativas e aguardar aprovação antes de integrar à main ou publicar. Manter início, saves, demais modos, emblemas, troféus, links de entidades e funcionalidades da História, inclusive H13.

## Especificação de composição para reproduzir sem o HTML

- Base azul #04102B, sombras #030B1C, luz azul #1973DD, marfim #F8F6EB e champagne #FFDF96. Anton em títulos curtos, Inter em controles e texto. Usar fontes locais. O diamante aparece como recorte de luz e como marca de foco.
- Primeiro quadro com proporção próxima a 1,95:1 em desktop. Trilho de navegação horizontal, manchete de duas linhas à esquerda, numeral da camisa ao fundo e atleta à direita com nome e posição. Rodapé para contexto e atalhos. No celular, retrato em cima, ação ao alcance do polegar, área segura para o menu. Nenhum dado depende apenas da cor.
- Usar PersonagemCinematico com o modelo, idade, número e clube da carreira. Fundos locais em arte/diamond. Túnel R32 para preparação, estádio R11 para confronto e vestiário R04 para bastidores. Preservar o contraste do texto em qualquer arte. Evitar distorcer retratos e escudos.
- Referências funcionais e artísticas, sem importar marcas, música, fotografias, código ou layouts proprietários dos outros jogos. Os fóruns registram hipóteses. Os artigos dos criadores explicam intenção. Verificar licenças antes de adotar dependências.

<a id="cenas"></a>
## Roteiro das cinco cenas e limite desta integração

1. **Protagonista**. Integrar primeiro em src/jogador/CentralSignature.jsx e CentralSignature.css, com a condição de exibição de ModoRapido.jsx. Central deve retornar ao destaque. Ver opções deve chegar à ação existente. A troca de cena é local, sem passar o tempo. Ao integrar avanço de calendário, respeitar bloqueios reais, indicar por que parou e oferecer acesso direto à decisão.
2. **Transmissão**. No contexto da agenda real, exibir escudos, competição, data, local e tabela quando disponíveis. Consultar proximoCompromissoJogador em copasJogador.js. A etapa de pré-temporada pode não ter calendário. Não deduzir adversário nem inventar data. Não simular para gerar uma imagem.
3. **Bastidores**. Manter decisões nos comunicados oficiais, com mensagens pessoais em aba vizinha. Abrir a pendência específica, manter o foco ao voltar, distinguir lido de resolvido. Usar o treinador e vestiário para o contexto adequado.
4. **Evolução**. Atleta no centro, especialidades à esquerda e comparação à direita. Linha de fundo, Corte seco e Visão de jogo são exemplos. Treinador, preparador e diretoria poderão ter objetivos diferentes. Insígnias, bônus e efeitos em fama, finanças e mercado aguardam definição de regras. Não conceder atributos ao navegar.
5. **Tática**. Alternar com bola e sem bola, iluminar a camisa selecionada e explicar função, minutos e nota do jogador real. Preservar goleiro de preto e a retirada de SA da criação. Não assumir controle do treinador na carreira do atleta.

<a id="estado"></a>
## Estado da implementação em design/atlas-central-historia

- CentralSignature já usa o personagem real, uniforme, túnel, número e alternância entre próxima ação e perfil com estatísticas. Central devolve foco ao destaque. Ver opções mantém a ação da main (antes chamada Avançar no estudo inicial). O calendário não progride ao navegar.
- A caixa de entrada independente em CaixaEntradaSignature.css ganhou o vestiário nas pendências. Mensagens e Comunicados oficiais continuam lado a lado. Documentos arquivados conservam o papel. A aba embutida da História 2.0 continua com o tratamento anterior.
- A aba Agenda de CentralHistoria2 já apresenta o duelo de liga, playoff ou copa com os escudos disponíveis se houver adversário. Mantenha a elegibilidade original do modo. Abertura de partida pode sobrepor a agenda, então feche a janela da partida para consultar a prévia sem simular.
- Cabeçalho Atlas ativo somente na Central do jogador em História. CartaoCarreira recebe a condição centralSignature e compartilha o botão de OVR com o layout anterior. A camiseta e os dados do atleta vêm do save. Em telas pequenas, o nome do clube permanece no rodapé do destaque. As setas laterais, Home e End movem o foco nos seis atalhos. Enter ou Espaço acionam o destino. Não foi adicionado suporte nativo a gamepad.
- PreparacaoSignature agora mostra o maior ganho individual aplicado em cada opção. O cálculo é impactoCartaOvr(c, original).aplicados, não o nominal da carta. O resumo não substitui a lista de efeitos, especialmente quando o OVR arredondado não muda. A pose acompanha o grupo do treino. Escolher uma carta muda apenas a prévia. A confirmação e a troca continuam usando os callbacks anteriores.
- MeuJogadorSignature passou a usar a composição de três áreas do Atlas no desktop, com identificação, atleta e seis atributos. A seleção local de um atributo mostra seu peso posicional na média ponderada (detalharOvr, campo porPonto). Não tratar essa porcentagem como chance de evoluir ou bônus de treino. Conservar nomes específicos de goleiro, atalhos, características e ficha de OVR.
- Trajetória usa TemporadaAtlas em ModoRapido.jsx no contexto Signature. O seletor percorre c.temporadas em ordem de registro, abre na última temporada concluída e independe da expansão das linhas. Temporadas futuras e dados ausentes não são simulados. Conferir meu-jogador-signature.spec.mjs e trajetoria-signature.spec.mjs.
- Meu clube recebeu o vestiário Atlas, cartões de elenco com busca por nome e filtro de posição e acesso direto à aba Tática. O atleta consultado aparece destacado no grupo. Voltar à aba Elenco conserva os filtros. A história do clube e os troféus continuam acessíveis.
- CampoAtlas.jsx exibe um 4-3-3 didático com 11 camisas, duas fases e consulta por posição. O mapa é ilustrativo, não uma escalação oficial ou uma previsão. Os dois zagueiros consultam o mesmo grupo. Nas laterais e pontas há alternativas para alas e meias abertos. O goleiro permanece de preto. Os nomes vêm da carreira e de jogadoresDoClube, incluindo o destino de empréstimo, com posições secundárias apenas quando apto é verdadeiro. SA legado aparece como ATA na consulta sem alterar a gravação. Não sugerir minutos, notas ou ordens do treinador sem registros específicos.
- Para validar, executar os testes meu-clube-signature.test.mjs e meu-clube-signature.spec.mjs. A captura de teste do mapa usa elenco sintético. O teste de persistência compara o save após a hidratação com o estado depois do fechamento. Manter a leitura do elenco sem conceder ao atleta controle sobre a escalação. Não criar um segundo motor de progresso. Os novos testes estão em central-signature.spec.mjs e treinos-signature.spec.mjs. Incluir ovr-desktop.spec.mjs nas regressões do cabeçalho.
- Para validar, gerar a build com GITHUB_PAGES=true, servir o preview com a mesma variável na porta 4173 e executar Playwright com os arquivos de testes atlas-agenda, central-signature, caixa-entrada-signature, meu-jogador-signature e trajetoria-signature. Conferir ainda os testes Node historia2-central e meu-clube-signature. A captura de referência usa saves sintéticos e o jogo compilado.

### Dia de jogo da liga

- A janela do atleta usa PlanoAtlas e DiaDeJogoAtlas em PartidaLiga quando signature e modoJogador estão ativos. A referência 15 orienta a hierarquia do confronto. A referência 57 orienta o foco pelo teclado. Os diagramas de passe, avanço e cobertura são ilustrações das estratégias, sem relação com a escalação real.
- As setas movem o foco. Clique, toque ou Enter aplicam o plano pelo fluxo existente. A projeção só aparece antes da partida quando preparoRodada existe. Preservar o comando manual, a simulação, a cronologia e a classificação.
- Conferir partida-signature.spec.mjs em 1440, 390 e 320 px. O placar usa o resultado do motor. Preservar a distinção entre ausência de registro e atleta que ficou no banco. Sem nota individual inferida.
- Próxima adaptação sugerida para Claude — levar a mesma hierarquia às copas, mantendo o agregado, os pênaltis e as condições de classificação.

<a id="aplicacao"></a>
## Índice de referências por tarefa

Use a busca do navegador pelo nome da fonte ou vá ao grupo indicado e procure o número em negrito. Cada ficha no [catálogo](#catalogo) inclui o endereço externo. A numeração é estável. Ao acrescentar uma fonte, guarde os números anteriores. Os usos abaixo são interpretações para A JOIA. Artigos oficiais, críticas da comunidade e ideias de portfólio têm pesos diferentes.

| Pergunta de design | Onde investigar | O que observar e como aplicar |
|---|---|---|
| Como apresentar o protagonista? | [Estúdios](#estudios) 01–05 e 09, [vídeos](#videos) 28–29 | Observar a proporção entre atleta, título e comando no primeiro quadro. Na Central, reduzir métricas concorrentes e manter o rosto livre da navegação. Reservar entradas longas para momentos raros. |
| Como dar caráter de futebol aos controles? | [Estúdios](#estudios) 06–08, [conceitos](#videos) 30–31 | Examinar tipografia, materiais, recortes e alinhamento. Na criação, usar a moldura como parte da carta. Em uma lista de mensagens, preferir a leitura contínua. |
| O que merece ocupar a Central? | [Jogos](#jogos) 10–13 e 16, [comunidade](#comunidade) 32–36 | Comparar calendário, pendência e acesso ao próximo compromisso. Usar reclamações para formular testes de navegação, sem inferir que todo jogador encontra o mesmo problema. |
| Como explicar o campo e a partida? | [Jogos](#jogos) 14–15, [código](#repos) 45–47 | Estudar as mudanças entre fases e como identificar papéis. Experimentar o mesmo atleta nas duas fases. No pré-jogo, comparar estratégias sem apresentar as rotas como previsão. |
| Como comunicar a evolução? | [Jogos](#jogos) 17 e [vídeos](#videos) 27–28 | Comparar o destaque da escolha com o detalhe da consequência. Na preparação, mostrar o ganho aplicado. Na ficha, explicar pesos por posição. Guardar insígnias futuras para uma especificação de regras. |
| Como buscar alternativas visuais? | [Acervos](#acervos) 18–26 | Procurar telas de elenco, notificações, resumo e pausa. Comparar a cena inicial, a selecionada e a volta. Os exemplos de outros gêneros servem para estudar hierarquia e navegação. Manter artes e identidade próprias. |
| Como pensar navegação e dados? | [GitHub](#repos) 37–41 e 48–51 | Confrontar a base do projeto com menus de tela cheia e navegação espacial. Verificar destino do foco, persistência e licença antes de reutilizar código. Gamepad permanece uma possibilidade de pesquisa. |
| Quando adotar animação mais complexa? | [Código](#repos) 42–44, [fontes recentes](#recentes) 60–61 | Começar com CSS e SVG. Motion já consta em [package.json](../package.json). Só avaliar uma ferramenta adicional depois de medir a dificuldade e o custo da alternativa local. |
| Como avaliar qualidade? | [UX](#ux) 52–58 e [Taste Skill](#recentes) 59 | Verificar identidade, atenção, orientação e saída. Comparar a mesma carreira nas duas versões. Registrar o primeiro clique, erros e o caminho de volta. |

### Roteiro de consulta das três fontes novas

| Fonte e caminho de busca | Exercício para A JOIA | O que deixar de fora |
|---|---|---|
| 59 · [Taste Skill → Guide](https://www.tasteskill.dev/guide) → “A redesign or review” | Salvar um antes. Descrever a ação do jogador, a informação que a justifica e o que não pode mudar. Revisar o quadro estático em quatro larguras antes de animar. | Exemplos comerciais de páginas e regras genéricas de quantidade de imagens não devem determinar a interface de uma partida. |
| 60 · [Transitions.dev](https://transitions.dev/) → Library → buscar “Tabs sliding”, “Panel reveal” e “Focus ring” | Reproduzir a troca de aba da Caixa. Observar começo, destino e interrupção durante cliques rápidos. [Drawer / sheet](https://transitions.dev/transitions/drawer-sheet/) é opção para leitura no celular. | Evitar travar ações até o fim do movimento e substituir o indicador de foco por efeito dependente do mouse. |
| 60 · [Number subtle change](https://transitions.dev/transitions/number-subtle-change/) | Comparar placar, agregado e nota em momentos diferentes. Marcar apenas o valor que mudou, quando o dado existir. | Não incrementar placares artificialmente nem revelar pênaltis futuros. |
| 61 · [React Bits → Animated List](https://reactbits.dev/components/animated-list) | Observar como a seleção acompanha a navegação. Adaptar a lista de mensagens sem perder a rolagem e sem depender do ponteiro. | Evitar entrada em cascata a cada leitura. A interação deve continuar possível com teclado e toque. |
| 61 · [Tilted Card](https://reactbits.dev/components/tilted-card) e [Glare Hover](https://reactbits.dev/animations/glare-hover) | Testar profundidade na moldura de origem e estilo. Comparar a carta parada, em foco e escolhida. | Preservar o nome legível. [Reflective Card](https://reactbits.dev/components/reflective-card) é referência de material metálico. Descartar o uso de câmera. |
| 61 · [Count Up](https://reactbits.dev/text-animations/count-up) | Estudar uma revelação pontual de premiação já registrada, acompanhada do valor final acessível. | Não usar em um saldo consultado repetidamente, uma negociação ou um valor que o jogador precisa comparar de imediato. |

Se um endereço mudar, use o domínio e o título da ficha. Exemplos de busca reproduzível incluem `site:transitions.dev "Panel reveal"`, `site:reactbits.dev "Tilted Card"` e `site:tasteskill.dev "redesign"`. Registrar URL substituta, data, tela e motivo da substituição. As fontes apontam para exemplos externos. Esta revisão não redistribui seus arquivos nem certifica a disponibilidade de todos os links.

<a id="sequencia"></a>
## Sequência proposta e limites

A revisão da Caixa é a aplicação sugerida das novas referências. As copas seguem como próxima frente esportiva após a liga. Esta ordem é uma recomendação de trabalho, sujeita à avaliação das prévias.

| Frente | Onde e como experimentar | Critério para manter |
|---|---|---|
| 1 · Caixa | Comparar a seleção marfim atual com a proposta azul. Começar em `.cis-tabs`, `.cis-item`, `.cis-leitura` e verificar a precedência de `.cis-dialog`. Em tela larga manter lista e leitura em paralelo. No celular dar acesso direto ao assunto e à ação sem perder o retorno. | O leitor identifica a decisão mesmo ao abrir outra mensagem. As duas apresentações continuam funcionais. |
| 2 · Copas | Em CopaEscolha, usar `d.perna` e `d.idaAnterior` para contextualizar a volta quando presentes. Consultar `r.jogo.agregado` e o estado de pênaltis antes de exibir cada linha. Priorizar resultado do jogo, depois do confronto e da disputa. | Em jogo único não aparecem espaços reservados à ida. Vitória na partida e classificação podem divergir. Preservar travas contra clique duplo e o comando manual. |
| 3 · Origem e estilo | [PacoteSignature.jsx](../src/jogador/PacoteSignature.jsx) e [CSS](../src/jogador/PacoteSignature.css). Esperar terminar `rasgando` e `revelando` para aplicar o reflexo no interior da carta. Evitar disputar a transformação que abre o leque. | Um toque continua suficiente para escolher. Sem movimento, a carta selecionada permanece distinguível. |
| 4 · Criação e ofertas | [Camisa](../src/jogador/CamisaSignature.jsx), [posição](../src/jogador/PosicaoSignature.jsx), [nacionalidade](../src/jogador/NacionalidadeSignature.jsx) e [mesa](../src/jogador/MesaPropostasSignature.jsx) pertencem ao trabalho anterior. Revisar somente a continuidade do foco e da composição ao atravessar essas etapas. | Preservar camisa, campo de criação, goleiro preto, ausência de SA na seleção, ofertas e numeração. Não confundir o campo de criação com CampoAtlas. |
| 5 · Ficha, mercado e conquistas | Reavaliar [mercado](../src/jogador/MercadoSignature.css), [estante](../src/jogador/EstanteSignature.css) e [resumo](../src/jogador/ResumoSignature.css) somente após comparar as propostas anteriores. Reservar efeitos especiais para aquisições e prêmios reais. | Não trocar escudos e troféus por ilustrações genéricas. Conferir valor, temporada, clube e vínculo antes de compor o destaque. |

**Assuntos reservados para outra etapa.** Orientações possivelmente divergentes do treinador, preparador particular e diretoria, desenvolvimento ao longo da temporada e insígnias com efeito em fama, dinheiro, torcida ou interesse de clubes exigem uma decisão de produto e testes de regras. O estudo visual pode reservar espaço para uma explicação futura. Não criar progresso fictício, bônus, novos bloqueios ou mudanças no save para preencher essa área.


<a id="consultas"></a>
## Como retomar a pesquisa

As consultas abaixo são formulações reproduzíveis por objetivo. O histórico literal completo das buscas não está disponível. O catálogo adiante foi extraído do Atlas aprovado e contém 58 fichas originais, complementadas pelas fontes 59–61, com endereços e anotações.

- Autoria e composição — “NBA 2K26 main menu redesign Albert Carmona”, “NBA 2K MyCareer frontend art lead”, “EA Sports FC 24 motion design BUCK Uncommon”, “FIFA Ultimate Team UI designer portfolio”.
- Decisões de produto — “EA FC 25 career mode task list legends return standings”, “FM26 portal reimagined user interface”, “FM26 possession out of possession roles”, “NBA 2K26 MyPLAYER builder scouting reports build by badges”.
- Pesquisa visual — “game UI database sports menus”, “interface in game career overview”, “site:behance.net FIFA career UI concept”, “site:artstation.com FIFA career mode menu”, “NBA2K recap motion graphics”.
- Críticas — “site:forums.ea.com career mode calendar menu”, “site:reddit.com/r/FifaCareers task list issues”, “Football Manager 26 UI navigation feedback”.
- Implementação — “site:github.com Playnite fullscreen theme”, “React spatial navigation gamepad”, “football manager browser mobile TypeScript”, “React soccer lineup”, “Rive React”, “Motion transitions”.
- Acessibilidade — “Xbox accessibility guideline 112 navigation”, “GDC UI personality Double Fine”, “games user research playtest kit”.

## Notas originais do Atlas aprovado

> Registro histórico do conceito. Os exemplos abaixo incluem funcionalidades futuras. Os tempos de transição são sugestões para teste. No protótipo da Caixa, testar primeiro 160 ms para o indicador da aba e 180 ms para a leitura. O valor de 260 ms do estudo original fica como alternativa para comparação.

Os parágrafos desta seção descrevem o protótipo de pesquisa. Não são uma declaração de funcionalidades disponíveis na main.

### Um jogo, cinco ritmos.

Minha escolha é abrir a carreira no Protagonista. A camisa e a expressão do jogador contam de quem é a história. A agenda ocupa a tela no dia do jogo. Quando a escalação sai, a pergunta muda de “o que vai acontecer?” para “qual é minha função?”. É aí que o campo entra.

Esta é uma maquete navegável com artes do projeto. As cinco cenas compartilham um estado temporário no navegador. As datas, pessoas, estatísticas, escalações e projeções são exemplos. Não há conexão com o save, calendário, simulação ou servidor do jogo.

**Experimento A · Entender**

Na Central, tente avançar antes de responder ao treinador. Abra o comunicado pelo alerta. Escolha uma opção. Veja o texto da Central mudar e avance até o clássico.

**Experimento B · Comparar**

Em Meu atleta, alterne entre Corte seco e Visão de jogo. Observe as faixas douradas. Abra Ver no campo e confira a instrução do ponta com a bola.

**Experimento C · Antecipar**

Em Elenco, selecione um lateral. Alterne a posse. Confira a distância até o ponta e compare as funções. No celular, toque diretamente nas camisas.

### O que fica. O que sai.

A JOIA hoje. Na versão da Central consultada, a função irPara leva o foco até uma seção e rola a página. Central e Avançar apontam para o mesmo destino. Minha proposta separa navegar, inspecionar e confirmar. Voltar fecha a camada recente e devolve o foco à escolha anterior. Avançar mostra a data de destino ou abre a pendência específica.

**EA FC · tempo**

A lista de tarefas do FC 25 ganhou companhia após o feedback da comunidade. Jogos e classificação voltaram à Central. Aqui, deixaria adversário, posição na tabela e data sempre à vista no desktop. No celular, no mínimo adversário e data. Um recado informativo nunca deve bloquear o calendário.

**NBA 2K · presença**

Albert Carmona descreve como a equipe experimentou grades e carrosséis e deu protagonismo aos atletas no menu de 2K26. Em A JOIA, usaria poses diferentes após vitória, derrota e convocação. A ação do dia pode mudar de prioridade. As abas não devem trocar de lugar.

**Football Manager · leitura**

O modelo de posse do FM26 permite estudar o que muda em campo. Na carreira de jogador, o objetivo é entender a própria tarefa. O ponta vê onde receber, que espaço atacar e quem precisa acompanhar. Escalação e instruções continuam sob responsabilidade do técnico.

Dois caminhos alternativos. Para quem joga temporadas rápidas, pôr a Transmissão na abertura privilegia adversário, descanso e tabela. Perde-se conexão com o atleta. Para uma carreira mais narrativa, começar pelos Bastidores dá peso à relação com o clube. O risco é transformar toda sessão em leitura de mensagens. Testaria os três pontos de entrada com o mesmo save antes de escolher.

### O toque do controle.

**Foco de console**

Uma tecla por direção, um destino previsível. Realce em marfim, deslocamento curto e símbolo próprio. Reservar o dourado para a opção ativa. Mostrar comandos equivalentes ao último dispositivo usado. Nunca depender de passar o mouse.

**Movimento com propósito**

Testar 120 ms para foco, 260 ms na troca de aba e 420 ms na entrada em campo. O losango abre espaço para o atleta durante a troca. Nenhuma espera para aceitar o próximo toque. Com movimento reduzido, substituir a travessia pela troca direta.

**Som e estádio**

Propor três sons originais curtos para mover, confirmar e voltar. Som de arquibancada só ao entrar no confronto. Oferecer volume separado. Estas prévias são silenciosas e não usam vídeo.

**Caixa de entrada**

Na versão completa, Mensagens e Comunicados oficiais lado a lado. Uma conversa pode ter respostas rápidas. Uma convocação exige documento, prazo e consequência. Separar lido de resolvido. A prévia compara remetentes e demonstra uma decisão obrigatória.

**Treino e especializações**

Antes de investir quatro semanas, comparar o pedido do técnico, o plano particular e a meta do clube. Mostrar o custo de oportunidade em minutos, energia ou evolução apenas se o motor realmente calcular esses efeitos. Nunca inventar bônus de carreira na interface.

**Ritual de jogo**

Para um clássico, estádio e duas equipes em destaque. Para uma partida comum, transição curta. No pós-jogo, substituir o confronto pela nota e por uma jogada decisiva. Reservar as cartas colecionáveis para aquisições e conquistas.

### Primeiro, uma semana.

Construir uma única semana jogável em branch independente. Ler o estado real da carreira, mapear os comandos existentes e comparar com o fluxo anterior. Preservar abertura, arte, escudos, troféus, regras e saves. Adiar qualquer sistema novo de evolução até validar a navegação.

Metas propostas, ainda sem teste com jogadores. Em cinco segundos, o jogador deve apontar o próximo adversário e a pendência. Em até duas ativações, chegar à decisão. Ao voltar, deve reconhecer o que mudou. Testar também caixa vazia, três pendências, nome longo, clube sem escudo, atleta lesionado e semana sem partidas.

Ordem técnica. Primeiro React, CSS e SVG sobre as artes disponíveis. Depois medir navegação por teclado e controle, memória e fluidez em celular real. Avaliar Motion ou Rive somente se resolverem uma transição que a equipe precise editar ou reutilizar. Não exigir WebGL para abrir um menu.

<a id="catalogo"></a>
## Catálogo anotado das 61 referências

<a id="estudios"></a>
### Estúdios e designers

- **01** [Albert Carmona · NBA 2K26](https://albertcarmona.com/blog/nba-2k26-main-menu-redesign) — Veja as opções descartadas e como fotografia, iluminação e engenharia definiram a composição do menu.
- **02** [BUCK · EA Sports FC 24](https://buck.co/work/ea-sports-fc-24) — Observar como uma forma geométrica vira uma família de transições. Aqui, experimentar as faces do diamante.
- **03** [Ian Cofino · MyCAREER](https://iancofino.com/work/nba2k16mycareer/) — Comparar relações e menus de carreira como ambientes de um mesmo universo.
- **04** [Andy Mindler · NBA 2K17](https://andymindler.com/project/nba2k17) — Estudar a passagem da criação de personagem para as demais telas do jogo.
- **05** [2rep.studio · NBA 2K](https://2rep.studio/portfolio/nba-2k/) — Examinar consistência entre elementos de marca e painéis de controle de várias edições.
- **06** [Jane Kim · FIFA Ultimate Team](https://janejiyeonkim.com/index.php/work-ea-fifa/) — Estudar como manter foco e clareza ao exibir muitas escolhas de atleta.
- **07** [Stefan Dinca · FIFA 19](https://stefandinca.ro/fifa19.html) — Comparar escala do jogador, recompensas e leitura rápida de cards.
- **08** [Stefan Dinca · FIFA 20](https://www.stefandinca.ro/fifa20.html) — Observar o que mudou entre edições sem perder identidade visual.
- **09** [Creative Boom · Uncommon](https://www.creativeboom.com/work/uncommon-creates-triangle-based-identity-for-ea-sports-fc/) — Reportagem sobre a identidade triangular da EA. Procurar uma lógica própria no corte da joia.
<a id="jogos"></a>
### Jogos e atualizações

- **10** [EA · FC 25 Career Deep Dive](https://careers.ea.com/games/ea-sports-fc/fc-25/news/pitch-notes-fc-25-career-mode-deep-dive) — Estudar a lista de tarefas e a distinção entre objetivos e próximos passos.
- **11** [EA · Legends Return](https://careers.ea.com/games/ea-sports-fc/fc-25/news/pitch-notes-fc25-legends-return) — Comparar a revisão da Central com a proposta inicial. Ver agenda e classificação reintegradas.
- **12** [EA · FC 26 Career Deep Dive](https://forums.ea.com/blog/ea-sports-fc-game-info-hub-en/ea-sports-fc-26--pitch-notes---career-mode-deep-dive/12403787/replies/12403790) — Separar as informações do mundo simulado das decisões que afetam o atleta hoje.
- **13** [Sports Interactive · Portal do FM26](https://www.footballmanager.com/fm26/features/fm26s-reimagined-user-interface) — Entender a relação entre resumo e aprofundamento. Evitar repetir o mesmo dado em várias camadas.
- **14** [FM26 · Com e sem posse](https://www.footballmanager.com/fm26/features/possession-out-possession-fm26s-new-tactical-evolution) — Referência principal para mostrar duas funções do mesmo jogador no gramado.
- **15** [FM26 · Match Days](https://www.footballmanager.com/the-dugout/maximising-your-match-days-fm26) — Selecionar informações que realmente mudam a preparação para a partida.
- **16** [FM26 Console](https://www.footballmanager.com/fm26/features/football-manager-26-console-new-features-unveiled) — Comparar prioridades de leitura quando há distância entre usuário e tela.
- **17** [2K News · MyPLAYER Builder](https://newsroom-anz.2k.com/news/nbar-2k26-myplayer-builder-delivers-all-new-animation-glossary-scouting-reports-and-build-by-badges-for-increased-customisation) — Pensar na especialização desejada como ponto inicial para comparar caminhos de evolução.
<a id="acervos"></a>
### Acervos visuais

- **18** [Interface In Game](https://interfaceingame.com/) — Pesquisar telas por função. Comparar o que recebe foco primeiro em cada uma.
- **19** [Game UI Database](https://www.gameuidatabase.com/) — Diretório de telas para consultar por padrão de interface. Acesso direto indisponível na pesquisa, ver análises abaixo.
- **20** [Blips · Game UI Database 2.0](https://blog.blips.fm/articles/game-ui-database-20-a-useful-resource-for-designing-better-game-uis) — Guia para explorar o acervo sem limitar a busca ao gênero esportivo.
- **21** [Forbes · Entrevista sobre o acervo](https://www.forbes.com/sites/maxthielmeyer/2022/11/08/why-one-passionate-ui-artist-has-archived-over-42000-video-game-interfaces/) — Entender como um artista organiza referências por problema de design.
- **22** [GameGUI](https://www.gamegui.net/) — Comparar menus, seletores e telas de resultados lado a lado.
- **23** [OpenGame · Vídeos](https://opengame.io/gui/videos) — Ver a duração real de uma troca de estado, além da imagem final.
- **24** [Flomob](https://flomob.com/) — Estudar telas verticais e a distância entre os alvos de toque.
- **25** [Interface In Game · The Finals](https://interfaceingame.com/screenshots/the-finals-game-mode/) — Observar a relação entre silhueta, fundo e escolha de modo.
- **26** [Interface In Game · Hitman 2](https://interfaceingame.com/games/hitman-2) — Examinar a entrada em missões como referência de preparação pré-jogo.
<a id="videos"></a>
### Vídeos e conceitos

- **27** [2K · Vídeo do MyPLAYER Builder](https://www.youtube.com/watch?v=lpGQQtd4gzY) — Ver a sequência que transforma uma escolha em previsão do perfil final.
- **28** [Behance · NBA2K Recap](https://www.behance.net/gallery/203045917/NBA2K-Recap-Environments-and-Motion-Graphics) — Estudar iluminação de ambiente e grafismos para retrospectiva de temporada.
- **29** [Behance · NBA 2K21 Game Mode Animations](https://www.behance.net/gallery/130463649/NBA-2K21-_Game-Mode-Animations) — Comparar a entrada de cada modo e o momento em que o texto se torna legível.
- **30** [Behance · FIFA Career Mode Concept](https://www.behance.net/gallery/88253465/EA-Sports-Fifa-Career-Mode-Concept-Design) — Conceito independente. Comparar quantos níveis de informação cabem na Central.
- **31** [ArtStation · FIFA 20 Career Concept](https://www.artstation.com/artwork/Pm6bBr) — Conceito independente. Examinar distribuição de espaço entre atleta e menu.
<a id="comunidade"></a>
### Comunidade

- **32** [EA Forums · Calendário](https://forums.ea.com/discussions/fc-25-game-modes-en/please-return-the-calendar-to-the-main-screen/7867435) — Relato sobre o custo de sair da tela para planejar as próximas partidas.
- **33** [EA Forums · Tempo de resposta](https://forums.ea.com/discussions/fc-26-feedback-en/career-modes-menus/13059347) — Testar se um efeito visual atrasa entradas repetidas.
- **34** [FifaCareers · Task List Issues](https://www.reddit.com/r/FifaCareers/comments/1fnro4g) — Separar recados persistentes de ações obrigatórias já resolvidas.
- **35** [FifaCareers · Desconforto visual](https://www.reddit.com/r/FifaCareers/comments/1h08jll) — Motivo para testar movimento reduzido, contraste e sessões longas.
- **36** [Football Manager · Utilidade da interface](https://www.reddit.com/r/footballmanager/comments/1oeydo4) — Verificar quantas informações úteis se perderam ao simplificar uma tela.
<a id="repos"></a>
### GitHub e código

- **37** [A JOIA · CentralSignature.jsx](https://github.com/bravolucas/A-Joia/blob/main/src/jogador/CentralSignature.jsx) — Ponto de partida da revisão. Conferir irPara e os destinos de Central e Avançar.
- **38** [Playnite ModernUI](https://github.com/davidkgriggs/PlayniteModernUI) — Estudar um menu de tela cheia pensado para distância. Referência visual, sem integração direta com React.
- **39** [Aniki Lite](https://github.com/Mike-Aniki/Aniki-Lite) — Comparar foco de controle e economia de texto em modo tela cheia.
- **40** [Playhub](https://github.com/AnthelI/Playhub) — Observar como o destaque da seleção estrutura o restante da tela.
- **41** [Norigin Spatial Navigation](https://github.com/NoriginMedia/norigin-spatial-navigation) — Avaliar navegação direcional em React. Testar retorno de foco depois de um modal.
- **42** [Motion](https://github.com/motiondivision/motion) — Candidato para animar mudanças de posição e compartilhamento de elementos entre telas.
- **43** [Rive React](https://github.com/rive-app/rive-react) — Avaliar uma animação interativa para uma insígnia ou abertura de pacote.
- **44** [React Three Fiber](https://github.com/pmndrs/react-three-fiber?ref=spot) — Reservar para uma cena realmente tridimensional que justifique o custo.
- **45** [React Soccer Lineup](https://github.com/giustini/react-soccer-lineup) — Comparar modelos de coordenadas e posicionamento. O campo da prévia foi desenhado em HTML e SVG.
- **46** [JorgeQuijano · Football Manager](https://github.com/JorgeQuijano/football-manager) — Estudar uma temporada móvel no navegador e o fluxo de jogo ao vivo.
- **47** [OpenFoot Manager](https://github.com/leb90/OpenFoot/blob/main/README.md) — Referência de simulação e elenco. Código GPLv3, analisar obrigações antes de reutilizar.
- **48** [ZenGM](https://github.com/zengm-games/zengm) — Estudar navegação por estatísticas e histórico. Licença restritiva, sem incorporar o código.
- **49** [ZenGM · Licença](https://github.com/zengm-games/zengm/blob/master/LICENSE.md) — Ler os limites expressos pelo autor antes de considerar qualquer reaproveitamento.
- **50** [Gamepad API Mappings](https://github.com/ensemblejs/gamepad-api-mappings) — Investigar diferenças entre controles. Validar com aparelhos reais.
- **51** [MDN · Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API) — Documentação para conexão, botões e consulta do estado do controle no navegador.
<a id="ux"></a>
### UX e testes

- **52** [Game Developer · Ben Humphreys](https://www.gamedeveloper.com/game-platforms/quick-dev-insights-03-creating-ui-for-games-ben-humphreys) — Relacionar escolhas de interface às necessidades específicas do jogo.
- **53** [Game Developer · APICO](https://www.gamedeveloper.com/design/deep-dive-multiple-menu-systems-ui-design-in-i-apico-i-) — Estudar a convivência de vários menus e decidir quando fechar uma camada.
- **54** [GDC · Celia Hodent](https://www.gamedeveloper.com/design/games-psychology-and-ux-with-celia-hodent---gdc-podcast-ep-8) — Aplicar psicologia da atenção ao primeiro contato com a Central.
- **55** [Double Fine · Joe Kowalski](https://www.gamedeveloper.com/design/video-how-double-fine-s-joe-kowalski-makes-ui-with-personality) — Procurar personalidade no comportamento dos controles, além da decoração.
- **56** [Accessible Game Design · Menus](https://accessiblegamedesign.com/guidelines/menus.html) — Conferir orientação, saída e legibilidade com diferentes dispositivos.
- **57** [Xbox Accessibility Guideline 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) — Procurar caminhos sem saída e inconsistências de navegação.
- **58** [Games User Research · Playtest Kit](https://gamesuserresearch.com/playtest-kit/) — Preparar sessões de teste com tarefas observáveis e perguntas neutras.
<a id="recentes"></a>
### Direção e movimento

- **59** [Taste Skill](https://www.tasteskill.dev/) · [Guia de revisão](https://www.tasteskill.dev/guide) — definir a tarefa do jogador, registrar o que preservar e comparar a mesma cena em várias larguras antes e depois.
- **60** [Transitions.dev](https://transitions.dev/) · [Tabs sliding](https://transitions.dev/transitions/tabs-sliding/) · [Panel reveal](https://transitions.dev/transitions/panel-reveal/) · [Focus ring](https://transitions.dev/transitions/focus-ring/) · [Number subtle change](https://transitions.dev/transitions/number-subtle-change/) — orientar deslocamento, leitura e resposta dos controles.
- **61** [React Bits](https://reactbits.dev/) · [Animated List](https://reactbits.dev/components/animated-list) · [Tilted Card](https://reactbits.dev/components/tilted-card) · [Glare Hover](https://reactbits.dev/animations/glare-hover) — estudar seleção de linhas, profundidade e tratamento de superfície.

<a id="novas"></a>
## Aplicações propostas para as referências 59–61

Consulta de 30/12/2026. Páginas oficiais e exemplos acima. As durações e os tratamentos abaixo são hipóteses para o Atlas. Esta revisão é documental. Nenhum pacote, comando de instalação ou serviço externo é necessário para seguir as propostas. Conferir a licença da versão escolhida caso se decida incorporar código de terceiros.

<a id="prototipo"></a>
### Primeiro protótipo sugerido • Caixa de Entrada

As regras comuns de `.cis-item` usam fundo e borda. Na janela independente, as regras de `.cis-dialog` já usam linhas transparentes, divisórias e seleção marfim. Comparar o resultado nas duas versões antes de mudar a cor. Separar as perguntas “o que estou lendo?” e “o que precisa de resposta?”.

1. Compor uma lista contínua em azul profundo com divisórias finas. Remetente em primeiro plano, prévia em segundo. Reservar a composição editorial maior para o comunicado aberto, com a identidade do remetente quando disponível.
2. Ao alternar Mensagens e Comunicados oficiais, mover um traço champagne sob a aba ativa em 160 ms. Manter contadores e rótulos parados. Na lista, destacar a conversa aberta com uma faixa azul. Usar contorno marfim para foco de teclado e um losango com “Ação necessária” na decisão pendente, inclusive quando outra linha estiver selecionada.
3. Na troca de remetente, revelar o texto com deslocamento de 8 px em 180 ms. Conservar a posição da lista. No celular, priorizar o assunto e a ação ao abrir a leitura. Ao voltar, devolver o foco à linha anterior. Evitar animar todas as mensagens em sequência.
4. Comparar o mesmo save com uma decisão pendente e outra mensagem aberta. A pendência deve continuar identificável sem cor. Navegação e foco não podem responder uma decisão nem avançar a carreira.

### Onde testar depois

| Cena | Aplicação proposta | Limite |
|---|---|---|
| Central e Agenda em `CentralHistoria2.jsx` | Manter atleta e navegação estáveis. Deslocar o indicador entre seções e revelar apenas o conteúdo atualizado. | Preservar o botão Avançar e a sinalização de bloqueio. Não repetir a entrada da cena inteira. |
| Copas | Na volta, manter os dois escudos fixos. Dar destaque ao agregado e, se houver disputa, apresentar os pênaltis em linha própria. | Atualizar apenas o número alterado com um pulso curto. Não contar desde zero, inventar gols intermediários ou antecipar o vencedor. |
| Origem e estilo em `PacoteSignature.css` | Após a revelação, testar inclinação de até 4° na arte interna e um reflexo estreito na moldura da carta em foco. Manter o nome imóvel. | Já existem rasgo, leque, brilho e revelação. Reaproveitar o reflexo atual. Não sobrepor outra animação, exigir mouse ou acessar câmera. |

### Critérios para Claude e Codex

- Começar pela composição estática. Remover molduras repetidas e identificar uma ação principal antes de estudar movimento. Usar as artes e dados reais da carreira.
- Comparar 1440, 768, 390 e 320 px com textos longos e lista vazia. Verificar recortes, foco visível, contraste e navegação por toque e teclado. Com movimento reduzido, exibir imediatamente o estado final sem perder a indicação da seleção.
- Preferir CSS local e animações curtas de transformação e opacidade. Evitar fundos WebGL permanentes, partículas contínuas, cursores decorativos e efeitos em cada linha. Nenhuma ação do motor deve depender do fim de uma animação.

<a id="validacao"></a>
## Protocolo de validação

Os comandos abaixo são um roteiro para a próxima alteração visual. Nesta revisão documental, foram executados os quatro arquivos Node do primeiro bloco, com 18 testes aprovados. A conferência do documento inclui destinos locais, numeração e âncoras. O roteiro de navegador não equivale a uma nova homologação nesta revisão.

Na raiz do projeto, em ambiente de desenvolvimento com dependências instaladas, execute o grupo de lógica. Em um clone novo, rode `npm ci` antes. A suíte de navegador exige Chromium e `@playwright/test`, instalado separadamente nos [fluxos do projeto](../.github/workflows/validar-capitulo6-historia.yml).

```bash
node --test tests/historia2-central.test.mjs tests/meu-clube-signature.test.mjs tests/cronologia-partida.test.mjs tests/cores-partida.test.mjs
```

Para comparar o jogo compilado, prepare o ambiente de teste e mantenha o preview aberto no primeiro terminal. O prefixo `GITHUB_PAGES=true` define a base `/A-Joia/` usada pelos testes locais. Estes comandos de build e preview não fazem deploy.

```bash
npm install --no-save --no-package-lock @playwright/test
npx playwright install chromium
GITHUB_PAGES=true npm run build
GITHUB_PAGES=true npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

No segundo terminal, execute os grupos correspondentes à mudança.

```bash
npx playwright test tests/central-signature.spec.mjs tests/ovr-desktop.spec.mjs tests/atlas-agenda.spec.mjs tests/caixa-entrada-signature.spec.mjs --workers=1
npx playwright test tests/treinos-signature.spec.mjs tests/meu-jogador-signature.spec.mjs tests/trajetoria-signature.spec.mjs tests/meu-clube-signature.spec.mjs --workers=1
npx playwright test tests/partida-signature.spec.mjs tests/competicoes-signature.spec.mjs --workers=1
```

| Evidência | O que conferir |
|---|---|
| [Central](../tests/central-signature.spec.mjs), [OVR](../tests/ovr-desktop.spec.mjs), [Agenda](../tests/atlas-agenda.spec.mjs) | Alternar destaque, abrir ficha e voltar. Conferir o calendário com e sem confronto. Não avançar ao navegar. |
| [Caixa](../tests/caixa-entrada-signature.spec.mjs) | Conferir pendência, conversa, vazio, Escape e restauração do foco. Validar a aba embutida. Acrescentar cenário de troca rápida ao prototipar. |
| [Preparação](../tests/treinos-signature.spec.mjs), [ficha](../tests/meu-jogador-signature.spec.mjs), [trajetória](../tests/trajetoria-signature.spec.mjs) | Distinguir visualização de confirmação. Comparar impactos aplicados e dados já registrados. |
| [Clube no navegador](../tests/meu-clube-signature.spec.mjs) e [dados do elenco](../tests/meu-clube-signature.test.mjs) | Revisar filtros, posições, empréstimo, fases e persistência após fechar. Identificar os elencos sintéticos nas capturas. |
| [Partida](../tests/partida-signature.spec.mjs) e [calendário](../tests/competicoes-signature.spec.mjs) | Mover o foco sem simular. Confirmar uma vez, verificar índice da liga, placar e atleta sem minutos. |
| [Copas](../tests/copas-calendario.spec.mjs), [retomada](../tests/copas-jogador-retomada.spec.mjs) e [pênaltis](../tests/penaltis-arte.spec.mjs) | Ampliar a cobertura ao iniciar a frente de copas. Conferir também ida, volta, jogo único, derrota com classificação e retorno ao save. |

### Entrega de cada revisão visual

1. Identificar branch, commit de origem, tela e tarefa. Salvar o mesmo estado de teste antes e depois. Para persistência, comparar o save após a hidratação com o retorno da consulta.
2. Repetir em 1440, 768, 390 e 320 px. Incluir manualmente qualquer largura ausente na suíte. Validar teclado, toque, cursor e movimento reduzido. Em movimento normal gravar o início, a interrupção e o fim da transição.
3. Guardar imagens de antes e depois com nomes diferentes. Anotar se o cenário é sintético e se há dados ausentes. Usar vídeo para avaliar ritmo. Uma captura isolada só demonstra o quadro escolhido.
4. Registrar no guia a referência por número, o problema observado, a decisão, os arquivos, os testes executados e as limitações. Marcar como implementado só após conferir o código na branch. Apresentar ao responsável antes de integrar ou publicar.


## Outros endereços registrados durante a pesquisa

- <https://www.reddit.com/r/footballmanagergames/comments/1xjogi1/i_dont_mind_spreadsheets_i_dont_mind_clicking_i/>
- <https://panoramix.top/>
