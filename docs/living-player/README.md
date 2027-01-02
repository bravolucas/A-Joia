# Living Player 2.5D — lote 01

## Integração
- A Central usa os 12 quadros calibrados de cada identidade segundo o evento real em `posesCentral.js`.
- Quatro perfis de presença animam a composição inteira; o número e o escudo acompanham o movimento. Sem alterações em saves, resultados, motor de simulação ou Express.
- Meu Jogador oferece 12 poses opcionais mais o retrato original, mediante compatibilidade. A pausa é local à tela. CSS respeita movimento reduzido; IntersectionObserver e visibilitychange pausam fora da tela.
- O quadro anterior só permanece durante o preparo de uma nova pose quando identidade, cabelo, pele, grau de grisalho, clube, uniforme e número coincidem.

## Banco de arte
- `arte/jornada/personagens/living-identidades/modelo-XX/central-transicao-bracos.webp`, 720 × 768 RGBA.
- Os quadros novos são candidatos para a passagem sorriso → braços cruzados. O uniformizado segue usando as poses homologadas. Ainda não usar os candidatos como quadros de produção: calibrar individualmente as máscaras de tecido, cabelo e pele, coordenadas de escudo e avaliar a continuidade.
- Alguns candidatos têm braços quase completamente cruzados: devem ser considerados quadros de aproximação do final, não garantidamente a metade do movimento.
- Laboratório: abra `docs/living-player/preview.html` na árvore local do projeto (ou com servidor estático) e selecione a identidade. Prévia deliberadamente sem personalizações.

## Homologação
- `node --test tests/living-player.test.mjs tests/poses-central.test.mjs`
- `npm run validar:personagens`
- `npm run build`
- `tests/meu-jogador-signature.spec.mjs`: cenário de seleção, pausa, movimento reduzido, número, identidade e persistência. Executar no CI Playwright.
- Sem merge/publicação até homologação. Não confundir presença sintética com rig 3D ou animação articulada.
