# Marcas das ligas

Esta pasta recebe PNGs de 330 px (ou o tamanho original menor) importados pelo script `node scripts/sincronizar-logos-ligas.mjs`. Os arquivos precisam ter registro em `fontes.json` com origem, autor, licença, descrição da transformação e SHA-256. São marcas de terceiros, destinadas à identificação das competições no simulador; não indicam parceria nem endosso. Conferir os créditos e a adequação de uso antes de publicar.

`PartidaLiga.jsx` dá preferência aos arquivos locais. Quando não existe um PNG aprovado, conserva a referência externa e a taça local como fallback. O agrupamento genérico sul-americano não possui logotipo oficial.

O fluxo de importação não altera o motor de jogo nem o workflow de publicação. A revisão dos arquivos importados é feita em branch separada antes de integrar na main e executar o CI normal.
