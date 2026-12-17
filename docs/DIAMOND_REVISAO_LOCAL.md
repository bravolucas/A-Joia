# Diamond — homologação local do lote completo

## Estado do lote em 11/12/2026

Nove cenários, 18 WebP: R01, R02, R03, R06, R07, R08, R09, R10 e R11.
As dimensões reais são 1280×720 e 768×432. O ZIP externo A-Joia-acervo-novo-diamond.zip foi conferido localmente (decodificação das 18 imagens e SHA-256 de cada arquivo contra sua ficha). O manifesto versionado continua vazio. Não confundir a conferência do ZIP com integração no jogo.

A galeria local A-Joia-revisao-visual-diamond.html permite comparar os dois recortes, anotar ajustes e exportar uma revisão visual JSON. Não é captura do jogo, não envia dados a terceiros, não modifica o manifesto e não constitui aprovação de direitos.

## Instalação após revisão

1. Em um checkout de feat/f10-pendencias-projetadas (ou nova branch baseada nela), extrair o ZIP em diretório **fora** do repositório.
2. Rodar `node scripts/importar-cenarios-diamond.mjs /caminho/lote`. O modo sem --aplicar é diagnóstico e não grava arquivos.
3. Conferir as fichas, os termos aplicáveis, a ausência de marcas/semelhanças indevidas e a permissão de distribuição. Registrar o responsável e a data apenas depois de revisão efetivamente realizada. Não marcar as fichas automaticamente com base na galeria.
4. Rodar `node scripts/importar-cenarios-diamond.mjs /caminho/lote --aplicar`. O importador bloqueia pares incompletos, arquivos divergentes, duplicações, dimensões incorretas e revisão pendente.
5. Rodar `node --test tests/diamond-direitos-imagens.test.mjs tests/diamond-cenarios.test.mjs tests/diamond-v12-guardrails.test.mjs tests/diamond-estadios.test.mjs tests/diamond-importador-lote.test.mjs tests/diamond-registro-build.test.mjs`.
6. Rodar `GITHUB_PAGES=true npm run build` e `GITHUB_PAGES=true npm run preview -- --host 127.0.0.1 --port 4173`. Testar /A-Joia/?visualDiamond=1 e /A-Joia/ sem piloto em 390 e 1366 px.
7. Inspecionar cada tela efetivamente instalada: central/agenda R01-R02, academia R03, negociação R06, apresentação modular R07/R10/R11/R03, serviços de scouting R08 e pré-jogo de ligas mapeadas R09/R10. Verificar recorte, contraste, texto, interação, ausência de erro de carregamento e fallback. Não substituir R04/R05/R12, abertura, escudos ou troféus neste lote.
8. Medir solicitações de rede e tamanho inicial do build com o acervo instalado. O teste 48891594975 confirma emissão de WebP separado para fixture; não comprova impacto real do lote instalado.
9. Commit conjunto de WebP e manifesto revisado em branch própria. Rodar homologação integrada e conferir capturas antes de considerar publicação. Não mesclar diretamente em main.

## Candidatos

PR #309: candidato anterior com validação geral concluída.
PR #310: segundo bloco de desenvolvimento; sem conflito na última consulta. A galeria e o ZIP ainda não foram transferidos ao GitHub. Não reiniciar a bateria aprovada de #309 por alterações em #310.
