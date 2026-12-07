# Auditoria Express — 45 anos
Base: 83e6621c386d2cad82eab57735ff3e515bf14510. Catálogo sintético: 80 clubes, 4 ligas, 60 seleções. Três carreiras de 2046 a 2090 (45 temporadas cada), reabertura JSON anual, aposentadoria aos 85.
| Seed | Clube | Seleção | Sem clube | Títulos | Demissões | Copas do Mundo no universo | Save final (bytes) |
|---|---:|---:|---:|---:|---:|---:|---:|
| longa-1 | 39 | 6 | 0 | 3 | 3 | 12 | 426221 |
| longa-2 | 39 | 6 | 0 | 1 | 0 | 12 | 428608 |
| longa-3 | 39 | 6 | 0 | 8 | 0 | 12 | 418406 |
Resultados obtidos no orquestrador real em sandbox JavaScript, com módulos recuperados da base GitHub. Não são testes do navegador, do catálogo completo ou do IndexedDB. Nenhum ano desempregado ocorreu nesses três cenários; caminho permanece sujeito a teste dirigido. Os quatro testes de transição da base também foram executados com sucesso no sandbox.
CI oficial da base: [55/55 e build aprovados](https://github.com/bravolucas/A-Joia/actions/runs/47905509960). CI integral [47905509840](https://github.com/bravolucas/A-Joia/actions/runs/47905509840) em execução ao registrar. Esta branch guarda o novo teste sem interromper a CI do PR 224.

## Catálogo real e desemprego dirigido
Mesmo SHA-base 83e6621. Catálogo extraído das declarações CLUBES/LIGAS/NACIONALIDADES/CONFEDERACAO_POR_NACAO da fonte data.js, seguindo a composição CAT do Express: 407 clubes, 22 ligas, 83 seleções, zero nomes de clubes duplicados. Orquestrador real executado em sandbox JavaScript. Seed auditoria-catalogo-real, 2046–2055: dez temporadas sem cargo, sem partidas ou títulos pessoais, sem vínculo fantasma, com atualização do universo e save/reabertura JSON anual. Retorno em 2056: Botafogo-SP, cinco campanhas seguidas até 2060, zero títulos e zero demissões. Quatro Copas do Mundo no universo, saldo não negativo, legado intacto. Save final 722966 bytes. O teste permanente utiliza os imports normais do catálogo e ainda deve rodar no Node oficial. Não é teste de desempenho do browser nem armazenamento IndexedDB. O PR principal não foi alterado para não interromper a CI integral.
