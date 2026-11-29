# Validação do encerramento da temporada — Modo Rápido

## Defeito
A última rodada europeia podia ficar depois do marco final por diferença de ponto flutuante (5.800000000000001 contra 5.8). A agenda podia terminar e remover o calendário das ligas antes de confirmar a última rodada. A interface também podia travar a repetição do encerramento após falha de gravação.

## Correções
- Última rodada coincide com o limite da liga; comparação de datas tolera o arredondamento legado.
- Não descartar calendário enquanto houver rodada própria pendente.
- Restaurar saves antigos pela tabela e pelos resultados já arquivados, sem novos sorteios. Se faltar resultado não encerrar prematuramente.
- Retomar rodadas automáticas de copa, corrigir a etapa do calendário e permitir repetir o fechamento após falha de gravação.
- Tratar rejeições de simulação e esperar confirmação da gravação no treinador.

## Critérios de aceitação
```bash
node --test tests/calendario-temporada-jogador.test.mjs tests/calendario-temporada-tecnico.test.mjs
GITHUB_PAGES=true npm run build
# Com preview da build na porta 4173 e Chromium do Playwright:
npx playwright test tests/calendario-temporada-tecnico.spec.mjs --reporter=line
```
1. Real Madrid: 38 partidas, posição final coerente, ano avança uma vez.
2. Salvar e recarregar antes da última rodada sem perder resultados.
3. Recuperar o estado legado com edição de liga completa mas índice atrasado.
4. Recusar fechamento com resultados realmente ausentes.
5. Flamengo, Arsenal e Real Madrid no treinador completam a liga e as copas.
6. Teste de navegador confirma recuperação de carreira antiga e ausência de duplicação.
7. Suite global, build e testes de navegador devem passar antes da publicação.

As verificações isoladas não substituem os testes integrais. A aprovação do CI e a publicação em GitHub Pages ainda precisam ser verificadas. A recuperação de um save real depende da integridade dos resultados armazenados.
