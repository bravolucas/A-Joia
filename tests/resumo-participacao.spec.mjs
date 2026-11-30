import {test, expect} from '@playwright/test';
import {createServer} from 'vite';
import {fileURLToPath} from 'node:url';

let servidor;
let url;

test.beforeAll(async () => {
  servidor = await createServer({
    root: fileURLToPath(new URL('../', import.meta.url)),
    base: '/A-Joia/',
    server: {host:'127.0.0.1', port:0, open:false},
  });
  await servidor.listen();
  const {port} = servidor.httpServer.address();
  url = `http://127.0.0.1:${port}/A-Joia/tests/fixtures/resumo-participacao.html`;
});

test.afterAll(async () => {
  await servidor?.close();
});

const casos = [
  {estado:'titular', status:'Titular', minutos:73},
  {estado:'reserva', status:/Entrou (em campo|no segundo tempo)/, minutos:24},
  {estado:'ausente', status:'Não jogou', minutos:0},
  {estado:'legado', status:'Participação não registrada'},
];

for (const [width, height] of [[320,568],[1280,800]]) {
  test(`participação e minutos aparecem acima dos lances em ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height});

    for (const {estado, status, minutos} of casos) {
      await page.goto(`${url}?estado=${estado}`);
      const resumo = page.getByRole('region', {name:'Resumo da partida'});
      const participacao = resumo.locator('[aria-label="Sua participação na partida"]');
      await expect(participacao.getByText(status, {exact:true})).toBeVisible();
      await expect(participacao).toBeInViewport({ratio:.95});

      if (minutos === undefined) {
        await expect(participacao).not.toContainText(/\bminutos\b/i);
        await expect(participacao).not.toContainText('Não jogou');
      } else {
        const tempo = new RegExp(`^(?:${minutos}\\s*minutos|minutos\\s*${minutos})$`, 'i');
        await expect(participacao.getByText(tempo)).toBeVisible();
      }

      await expect.poll(() => resumo.evaluate(el => {
        const ficha = el.querySelector('.resumo-partida-individual').getBoundingClientRect();
        const lances = el.querySelector('.resumo-partida-lista').getBoundingClientRect();
        return ficha.bottom <= lances.top;
      })).toBe(true);

      await expect.poll(() => page.evaluate(() =>
        document.documentElement.scrollWidth === window.innerWidth
      )).toBe(true);
    }
  });

  for (const {tela, nome, placar, proximo} of [
    {tela:'liga', nome:/Liga em jogo/, placar:'[aria-label="Placar final"]', proximo:'[aria-label="Classificação atual da liga"]'},
    {tela:'copa', nome:/Copa em jogo/, placar:'.cce-resultado .cce-placar', proximo:'[aria-label="Resumo da partida"]'},
  ]) {
    test(`placar e participação antecedem o restante da ${tela} em ${width}px`, async ({page}) => {
      await page.setViewportSize({width, height});
      await page.goto(`${url}?estado=ausente&tela=${tela}`);
      const janela = page.getByRole('dialog', {name:nome});
      const participacao = janela.getByRole('region', {name:'Sua participação na partida'});
      const arte = janela.locator(placar);
      await expect(arte).toHaveCSS('background-image', new RegExp(`pos-jogo-${tela}`));
      expect(await arte.evaluate(async el => {
        const url = getComputedStyle(el).backgroundImage.match(/url\("([^"]+)"\)/)?.[1];
        if (!url) return false;
        const img = new Image();
        img.src = url;
        await img.decode();
        return img.naturalWidth > 0;
      })).toBe(true);
      await expect(participacao).toHaveCount(1);
      await expect(participacao.getByText('Não jogou', {exact:true})).toBeVisible();
      await expect(participacao.getByText(/^(?:0\s*minutos|minutos\s*0)$/i)).toBeVisible();
      await expect(participacao).toBeInViewport({ratio:.95});

      await expect.poll(() => janela.evaluate((el, {placar, proximo}) => {
        const resultado = el.querySelector(placar);
        const ficha = el.querySelector('.resumo-partida-individual');
        const restante = el.querySelector(proximo);
        return resultado?.nextElementSibling === ficha && restante &&
          resultado.getBoundingClientRect().bottom <= ficha.getBoundingClientRect().top &&
          ficha.getBoundingClientRect().bottom <= restante.getBoundingClientRect().top;
      }, {placar, proximo})).toBe(true);

      await expect.poll(() => janela.locator('.cce-corpo').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    });
  }
}

for (const [width, height] of [[320,568],[1280,800]]) {
  test(`liga e copa usam a mesma composição do pós-jogo em ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height});
    const medir = async tela => {
      await page.goto(`${url}?estado=titular&tela=${tela}`);
      const placar = page.getByLabel('Placar final');
      await expect(placar).toBeVisible();
      return placar.evaluate(el => {
        const arredondar = n => Math.round(n);
        const area = el.getBoundingClientRect();
        const ficha = el.nextElementSibling.getBoundingClientRect();
        const estilo = getComputedStyle(el);
        return {
          largura:arredondar(area.width), altura:arredondar(area.height),
          alinhamento:arredondar(area.left-ficha.left),
          espacoAteFicha:arredondar(ficha.top-area.bottom),
          tipografia:getComputedStyle(el.querySelector(':scope > strong')).fontSize,
          colunas:estilo.gridTemplateColumns,
        };
      });
    };
    const copa = await medir('copa');
    const liga = await medir('liga');
    expect(liga).toEqual(copa);
    expect(liga.alinhamento).toBe(0);
  });
}
