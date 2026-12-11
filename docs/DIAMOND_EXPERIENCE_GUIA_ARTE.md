# Guia visual oficial — Realismo editorial esportivo
Direção aprovada por Lucas: visual de FIFA/EA FC Modo Carreira, identidade própria A JOIA. O azul é da interface, não da iluminação de todos os cenários. A abertura do túnel permanece intacta.
## Regras de aceitação
- Cena plausível em clube profissional ou de divisões menores; mobiliário, materiais e equipamentos de uso cotidiano.
- Luz natural, luz de teto convencional ou refletores reais; cores moderadas, sombras coerentes, anatomia e geometria corretas.
- Sem hologramas, painéis flutuantes, luz neon, estética sci-fi, salas de comando fictícias, fumaça artificial desnecessária.
- Sem texto inserido na arte, escudos inventados como oficiais ou retratos fictícios atribuídos a atletas reais.
- Enquadramento amplo com espaço para interface, versões mobile quando necessário, contraste AA verificado na composição final.
- Estádio pequeno e CT simples devem ser opções reais; luxo somente quando contextual. Evitar usar o mesmo cenário em todos os departamentos na entrega final.
## Lote artístico prioritário — 12 posições
| ID | Cena | Direção | Uso |
|---|---|---|---|
| R01 | Escritório treinador | Mesa comum, janela para CT, quadro magnético, luz diurna | Central |
| R02 | Banco de reservas | Cadeiras e gramado, luz natural | Menu treinador |
| R03 | Campo de treino | Cones, bolas, arquibancada pequena | Academia |
| R04 | Vestiário | Bancos, armários, roupas penduradas | Pré-jogo |
| R05 | Sala de imprensa | Mesa, microfone, parede neutra | Coletiva |
| R06 | Negociação | Documentos, caneta, mesa de reunião simples | Mercado |
| R07 | Apresentação | Espaço para camisa/atleta, fundo neutro | Contratação |
| R08 | Observação | Olheiro com bloco e partida ao fundo | Scouting |
| R09 | Estádio pequeno | Arquibancada modesta, gramado, luz diurna | Ligas menores |
| R10 | Estádio grande | Arquibancadas realistas, sem efeitos exagerados | Ligas principais |
| R11 | Estádio noturno | Refletores convencionais, visão lateral | Copas |
| R12 | Sala de fisioterapia | Maca, faixas elásticas, equipamento comum | Médico |
Não foram geradas novas imagens nesta rodada. O acervo atual foi inspecionado e imagens de campo/estádio foram escolhidas provisoriamente. R01–R12 aguardam seleção/produção, licença e validação visual.
## V07/V08 — implementação inicial
Mercado: banner e janela, métricas em destaque, filtros com controles 44px, tabela com fundos e foco consistentes. Ficha: faixa de identidade limpa, dados e abas; mantém iniciais e escudos de terceiros. Não mexe em regras, pesquisa ou propostas; não sobrescreve candidato F8. Liga: marca existente e cor secundária, cabeçalho de calendário, tabela e ligas externas; copas: reduzir formas decorativas e valorizar escudos, troféus e confronto. Alterações opt-in, sem publicar. A composição e o contraste em navegador ainda precisam de homologação. Não há nova navegação nem mudança nas regras de competição.

## Direitos e procedência
Aplicar docs/DIAMOND_DIREITOS_E_PROCEDENCIA.md e manifesto arte/diamond/manifesto.json para novas artes. Não liberar acervo legado apenas porque existe crédito ou licença de código no repositório de origem.

## R01–R12 — triagem de reutilização (11/12/2026)
Nesta rodada, apenas R05 e R12 receberam novas aplicações CSS de arquivos existentes. R03 e R11 já utilizavam cenários provisórios. Não foram produzidas, licenciadas ou adicionadas novas imagens. A origem abaixo é a declaração do acervo, não certificação de direitos; inspeção visual e homologação pendentes.

| ID | Candidato / estado | Decisão |
|---|---|---|
| R01 | cenarios/diretoria-premium.webp | Produzir escritório mais cotidiano; não promover candidato sem inspeção |
| R02 | Nenhum candidato dedicado confirmado | Produzir banco de reservas |
| R03 | cenarios/treino-premium.webp e variante mobile | Provisório na academia; avaliar realismo e recorte |
| R04 | jornada/vestiario.webp | Candidato original declarado em arte/jornada/CREDITOS.md; não substituir cena de túnel ou placar |
| R05 | cenarios/imprensa-premium.webp e variante mobile | Aplicado no cabeçalho de imprensa do piloto; origem declarada em arte/CREDITOS.md |
| R06 | criacao/primeiro-contrato.webp | Não reutilizar cena narrativa de primeiro contrato como negociação genérica; produzir mesa neutra |
| R07 | cenarios/imprensa-premium.webp | Provisório; produzir espaço próprio de apresentação |
| R08 | Nenhum candidato dedicado confirmado | Produzir observação de campo |
| R09 | Nenhum candidato dedicado confirmado | Produzir estádio modesto |
| R10 | Nenhum candidato dedicado confirmado | Produzir estádio grande diurno |
| R11 | cenarios/estadio-premium.webp e variante mobile | Provisório; avaliar iluminação |
| R12 | cenarios/recuperacao-premium.webp | Aplicado no departamento médico do piloto; origem declarada em arte/CREDITOS.md |

As imagens R05/R12 foram localizadas no GitHub antes da aplicação. Escudos e troféus permanecem intactos conforme orientação do responsável pelo projeto; isso não constitui validação de licenças. Não usar fotos obtidas em pesquisa como arquivos do jogo. Não adicionar um arquivo novo ao manifesto sem documentação de origem e revisão de distribuição. A composição final, contraste sobre imagens, cortes e desempenho devem ser aferidos em navegador. O piloto continua opt-in, sem publicação.

### R04 — pré-jogo
Aplicado `arte/jornada/vestiario.webp` somente no confronto de liga antes do resultado, via CSS opt-in. Origem declarada em arte/jornada/CREDITOS.md. Não altera fundo da transmissão, escudos ou placar final. Sem nova imagem; recorte, contraste e revisão de uso pendentes.

### R01 — nova arte de escritório (11/12/2026)
Arte inédita criada por OpenAI Image Generation nesta conversa, geração 4e4c610f-6492-469c-92ed-1e0841035688. Cenário fictício, sem foto de clube real como fonte e sem logotipo aparente; inspeção de detalhes e revisão de distribuição ainda pendentes. Arquivos preparados localmente, WebP qualidade 80:
- r01-escritorio-treinador-1280.webp — 1280 × 720, 49052 bytes, SHA-256 6446d65d6b2c5235be26130a5de4ae7352f38c92c90e5e6e1350bc6778a307ba.
- r01-escritorio-treinador-768.webp — 768 × 432, 24090 bytes, SHA-256 a7fa60439275f1632c566a64f07a47c5f8c8ba7c0cef5fc5663608ca22b61bad.
Os bytes ainda não estão no GitHub; o manifesto não foi alterado e não há referência de runtime a arquivos ausentes. Após upload real e revisão, incorporar ao manifesto e ao picture responsivo da central, medir contraste, enquadramento e carregamento. Preservar a abertura, os escudos e as taças.

### Integração R01 — condição de ativação
O seletor de cenários utiliza o par `r01-escritorio-treinador-1280.webp` e `r01-escritorio-treinador-768.webp` em `arte/diamond/`, apenas quando ambos existem no bundle e as fichas do manifesto registram revisão de uso e distribuição. Enquanto isso, o cenário de treinamento permanece ativo. O teste de integridade compara SHA-256 dos arquivos e manifesto; não marcar revisão como concluída apenas pela existência do arquivo. A dimensão 1280 × 720 foi conferida no arquivo WebP local; o hash original permanece correto.
