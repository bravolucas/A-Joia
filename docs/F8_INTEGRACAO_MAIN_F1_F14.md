# F8 — Conciliação com a main após #293

Main 3df62fd (merge #293; 15/15 workflows aprovados no PR). Branch de trabalho anterior 2c6ac54. Comparação com a base e5a13f8: 51 arquivos alterados no mercado, 29 no #293, dois em comum.

Conciliação verificada por correspondência exata com a base comum: CarreiraTecnico.jsx preserva a confirmação de saída para seleção e insere o alerta de vencimentos do mercado; ScoutingHistoria.jsx conserva as categorias, propostas abertas e negociação livre, usando o catálogo centralizado de nomes de atributos do #293. Os outros 27 arquivos aprovados são incorporados pelos respectivos blobs. O commit registra os dois pais, sem reescrever histórico.

Não modifica os PRs #304/#305, nem a main. A publicação de #293 e a homologação do candidato combinado ainda não estão confirmadas. Não houve build ou execução de testes neste commit; verificação estática de conciliação não equivale a CI.
