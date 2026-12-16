# História 2.0 — H6: nota individual contextualizada por ações posicionais

## Escopo do candidato
- Base: PR #358, branch de desenvolvimento derivada de `fadc829f`. Nenhuma alteração em `main` nem ativação para saves existentes.
- A nota H6 existente permanece intacta na ausência de ficha posicional válida ou quando o perfil experimental não ativa `posicional:1`.
- A ficha de passes/desarmes/interceptações é calculada **antes** da nota. Somente após `validarPosicionalH6`, e com o mesmo atleta, clube, edição e posição exigidos por `avaliarNotaH6`, acrescenta-se um componente moderado.
- Passes: bônus ou penalidade de precisão apenas quando existe amostra mínima; limite individual de -0,16 a +0,16.
- Defensores: bônus de ações defensivas ponderadas por minutos, limitado a +0,18. Atacantes não recebem esse bônus.
- Goleiro: bônus de defesas de até +0,28 **somente** quando finalizações foram conciliadas pelo motor, o goleiro foi titular integral e gols sofridos conferem com o placar.
- Total adicional posicional limitado entre -0,16 e +0,38 antes do limite de nota 3 a 10. Gols, assistências e efeitos coletivos preexistentes permanecem. Não altera diretamente classificação, placar, finalizações, saves, sorteios nem RNG. Notas anuais recalculadas podem afetar indiretamente premiações e rankings; isso permanece sujeito a calibração.
- Não transforma esses números em estatísticas reais de scout: passes e desarmes são **simulados**. Fichas ausentes geram bônus zero.

## Testes e homologação
- Novo teste `tests/historia2-notas-posicionais.test.mjs`: legado inalterado; opt-in; invalidação de ficha; goleiro titular/integral/placar; defensor/atacante; recarga JSON e limites.
- Reexecutar `node --test tests/historia2-notas*.test.mjs tests/historia2-estatisticas-posicionais.test.mjs`, suíte H16 e `npm run build` no checkout integral.
- Inspecionar visualmente notas/fichas no fluxo de temporada, copas e prorrogação (desktop/mobile); comparar sementes equivalentes, inclusive saves antigos e preview desligado.
- Próximo gate: calibrar distribuições por posição nas carreiras de longo prazo e evitar efeito não desejado sobre rankings e premiações. **Não publicar** este candidato sem testes integrados e verificação de CI do SHA final.
