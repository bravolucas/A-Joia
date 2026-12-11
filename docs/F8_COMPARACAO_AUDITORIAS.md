# F8/F13 — Comparação pareada de auditorias

Executar:
```sh
node --test tests/fm-f8-comparar-auditorias.test.mjs
node scripts/comparar-auditorias-mercado-f8.mjs antes.json depois.json comparacao.json
```

Exige auditorias concluídas, mesma origem, semente, quantidade de temporadas, anos e catálogo de clubes. Em cada fechamento, o conjunto IA pareado exclui os clubes classificados como controlados em qualquer dos cenários. IA total, mercado mundial e clubes controlados aparecem separadamente. Delta = depois menos antes. Margem ou dívida desconhecida não é confundida com zero; dívida conhecida não representa necessariamente dívida total. A comparação usa a classificação do relatório; não identifica autonomamente mudanças de treinador dentro da temporada.

## Controle local 11/12/2026
Três testes focados aprovados em Node 22.16.0. Comparação do relatório original consigo mesmo: dez fechamentos, todos os deltas zero. Referência: artefato 16526420861, run 48787479593, carreira direta A. Em 2035: 406 clubes IA, 9264 profissionais, 111 abaixo de 22, nenhum abaixo de 11, 289 vagas numéricas, 591 posicionais, 39 clubes deficitários sem margem salarial, 72 com margem positiva, 236 endividados, dívida conhecida de 2448238 mil euros. Mercado mundial: 539 livres, 9 empréstimos, 3852 candidatos de academia e zero duplicidades identificadas. CSA controlado com zero profissionais.

A comparação consigo mesmo valida o processamento, não o efeito das alterações. As sementes iguais não garantem trajetórias iguais quando regras de mercado e consumo de RNG mudam. Não publicar com base apenas nesses testes. Aguardar os relatórios #304/#305; comparar também distribuição de clubes críticos e evolução de dívida, e conferir comportamento visual. Ajuste adicional: o script de auditoria cria o diretório do arquivo de saída com dirname(resolve(saida)), aceitando caminhos absolutos e relativos.

Branch de trabalho sem novo PR, para não reiniciar ou ampliar a fila existente.
