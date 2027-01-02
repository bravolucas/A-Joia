# Living Player 2.5D — lotes 01, 02 e 03

## Integração
- A Central usa os 12 quadros calibrados de cada identidade segundo o evento real em `posesCentral.js`.
- Quatro perfis de presença animam a composição inteira; o número e o escudo acompanham o movimento. Sem alterações em saves, resultados, motor de simulação ou Express.
- Meu Jogador oferece 12 poses opcionais mais o retrato original, mediante compatibilidade. A pausa é local à tela. CSS respeita movimento reduzido; IntersectionObserver e visibilitychange pausam fora da tela.
- O quadro anterior só permanece durante o preparo de uma nova pose quando identidade, cabelo, pele, grau de grisalho, clube, uniforme e número coincidem.

## Banco de arte
- `arte/jornada/personagens/living-identidades/modelo-XX/central-transicao-bracos.webp`, 720 × 768 RGBA.
- Os dez quadros têm calibração individual de tecido, escudo, cabelo e pele em `src/comum/calibracaoLiving.js`. `quadrosLiving.js` resolve a identidade; `PersonagemCentral.jsx` prepara e mostra o quadro por 190 ms nas duas direções sorriso ↔ braços cruzados quando a aparência e o clube permanecem idênticos. Falhas no quadro opcional não impedem a pose final. A pausa e movimento reduzido suprimem essa etapa. Para retratos sem personalização ou clube, a troca permanece estática.
- Alguns quadros têm braços quase completamente cruzados: são quadros de aproximação do final, não garantidamente a metade do movimento. A sequência é uma transição estilizada de três poses, não movimento articulado contínuo.
- Laboratório: abra `docs/living-player/preview.html` na árvore local do projeto (ou com servidor estático) e selecione a identidade. Prévia deliberadamente sem personalizações.

## Homologação
- `node --test tests/living-player.test.mjs tests/poses-central.test.mjs`
- `npm run validar:personagens`
- `npm run build`
- `tests/meu-jogador-signature.spec.mjs`: cenário de seleção, pausa, movimento reduzido, número, identidade e persistência. Executar no CI Playwright.
- CI do lote 01: cinco workflows concluídos com sucesso. Lote 02: 16 testes específicos locais; nova homologação Playwright deve verificar a transição, incluindo movimento reduzido.
- Sem merge/publicação até homologação. Não confundir presença sintética com rig 3D ou animação articulada.

## Lote 03 — piscadas
- Dez quadros `central-piscada.webp` individuais, no mesmo diretório de cada identidade.
- `piscadaLiving.js` alinha os dois olhos de cada modelo com elipses pequenas e bordas suaves; compõe apenas as pálpebras sobre o retrato original. Nada muda fora das regiões; alfa permanece idêntico. A personalização usa a máscara original depois da composição, conservando uniforme, escudo e cor.
- `usePiscadaLiving.js` prepara o quadro em cache e alterna por 120 ms a cada 4–7 s na pose de braços cruzados. O disparo é independente do motor da carreira e não consome a aleatoriedade da simulação. Pausa, visibilidade e configuração de movimento reduzido interrompem o ciclo.
- Inspeção local dos dez rostos compostos e dos pixels: 2587–3037 pixels efetivamente alterados por identidade (menos de 0,6% do quadro), zero alterações no alfa. Teste automatizado assegura que nada fora das duas elipses seja modificado.
- A validação de navegador do último lote é executada pelo CI. As outras poses ainda não possuem quadros de piscada próprios.
