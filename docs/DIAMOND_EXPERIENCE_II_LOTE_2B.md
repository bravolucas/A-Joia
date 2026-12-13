# Diamond Experience II — Pacote 2B

Onze cenários R31–R41, com 22 arquivos WebP: pares desktop 1280×720 e mobile 768×432. O tema diamante é opt-in, e as imagens são decorativas: nenhum gatilho altera o save ou o motor de simulação.

| ID | Cena | Condição de exibição |
|---|---|---|
| R31 | Vestiário no intervalo | História V2, intervalo aos 45 minutos e partida ainda aberta |
| R32 | Túnel de acesso ao campo | Início de partida manual, minuto zero |
| R33 | Chegada ao estádio | Primeiro clube confirmado, antes da primeira temporada de História V2 |
| R34 | Reunião com a diretoria | Reunião pendente em História V2; mantém o fallback existente |
| R35 | Recuperação indoor | Atleta em retorno gradual no painel médico |
| R36 | Comissão técnica | Painel nominal de comissão já existente |
| R37 | Observação de treino | História V2 com plano e treino previsto disponíveis |
| R38 | Desligamento | Modal de demissão em História V2; mantém o fallback existente |
| R39 | Despedida do treinador | Encerramento de carreira de História V2 |
| R40 | Premiação individual | Slide real de premiação quando há vencedor da Bola de Ouro |
| R41 | Rivalidade | Clássico com técnico rival identificado |

## Origem e revisão

- Cada arquivo registra origem, referência de geração, transformação, SHA-256, revisão visual/documental e dimensões no `manifesto.json`.
- R34 e R38 vêm do pacote `diamond-II-2B-candidatos.zip`; tamanho e hash foram conferidos contra `candidatos.json`.
- R36 do pacote inicial foi descartado por semelhança facial. A versão integrada mostra profissionais genéricos conversando no CT, sem treinador identificável.
- As demais cenas foram geradas para o projeto, sem referência visual externa. Não foram identificadas marcas, logos ou texto legível na revisão visual.
- A revisão visual/documental não é análise jurídica e não garante exclusividade nem ausência de direitos de terceiros.

## Preservações

Os componentes alterados apenas selecionam cenários decorativos com base em estado existente. Saves, Modo Express, escudos, troféus e tela inicial não receberam mudanças de conteúdo nem lógica.

## Validação

Os testes do lote, de procedência/dimensões, do fallback responsivo e de exibição dos cenários passaram. O build de produção e as regressões centrais de save/Express também passaram. A suíte de lógica organizada pelo CI registrou 1.902 aprovações e uma falha apenas no nível do worker de `pretemporada-rapida`; a reexecução isolada do mesmo arquivo passou 7/7, inclusive as carreiras de 30 temporadas. A matriz de 32 transições jogador–técnico está em execução nas quatro partições do CI.

A revisão visual do conjunto desktop/mobile foi feita por contato de imagens e não encontrou marcas ou textos comerciais legíveis. A checagem interativa do jogo em viewport desktop e mobile depende dos testes Playwright do CI: o navegador deste ambiente bloqueou a aba local e não permitiu observá-la.
