import {test, expect} from '@playwright/test';
import {instalarSave, lerSave} from './helpers/save-browser.mjs';
import {criarJogador} from '../src/jogador/rapido.js';
import {SAVE_HISTORIA, SAVE_EXPRESS, SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';

const url = 'http://127.0.0.1:4173/A-Joia/';

for (const width of [320, 390, 1366]) test(`menu ocupa a tela e funciona por teclado em ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height: 850});
  await page.emulateMedia({reducedMotion: 'reduce'});
  const erros = [];
  page.on('pageerror', erro => erros.push(erro.message));
  await page.goto(url);
  const historia = page.getByRole('button', {name: 'Começar carreira'});
  const express = page.getByRole('button', {name: /Modo Express/});
  const treinador = page.getByRole('button', {name: /Modo Treinador/});
  await expect(page.getByRole('heading', {name: 'Modo História'})).toBeVisible();
  await expect(page.getByRole('radiogroup')).toHaveCount(0);
  await historia.focus();
  await page.keyboard.press('Tab');
  await expect(express).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(treinador).toBeFocused();
  const menu = await page.locator('.menu-carreiras').boundingBox();
  expect(menu.width).toBe(width);
  expect(menu.height).toBeGreaterThanOrEqual(850);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', {name: 'Seu primeiro vestiário'})).toBeVisible();
  expect(erros).toEqual([]);
});

test('História, Express e Treinador direto salvam e retomam carreiras próprias', async ({page}) => {
  test.setTimeout(120000);
  await page.setViewportSize({width: 390, height: 844});
  await page.emulateMedia({reducedMotion: 'reduce'});
  const erros = [];
  page.on('pageerror', erro => erros.push(erro.message));
  await page.goto(url);
  const antiga = criarJogador({nome: 'Atleta da História', nac: 'BRA', posicao: 'ATA', origem: 'base', ritmo: 'normal'});
  antiga.flags.baseEscolhida = true;
  await instalarSave(page, {v: 1, etapa: 'evento', c: antiga}, SAVE_HISTORIA);
  await page.reload();
  await page.getByRole('button', {name: /Continuar · Atleta da História/}).click();
  await expect(page.getByRole('main')).toBeVisible();
  await expect.poll(async () => (await lerSave(page, SAVE_HISTORIA)).c.ritmo).toBe('intenso');

  await page.getByRole('button', {name: 'Voltar ao menu', exact: true}).click();
  await page.getByRole('button', {name: /Modo Express/}).click();
  await page.getByLabel('Nome do atleta').fill('Atleta Express');
  await page.getByRole('button', {name: 'Ver ofertas da base'}).click();
  await page.getByRole('button', {name: /Assinar com o/}).first().click();
  await expect(page.getByRole('heading', {name: 'Consequência da escolha'})).toBeVisible();
  await page.reload();
  await page.getByRole('button', {name: /Modo Express.*Atleta Express/}).click();
  await page.getByRole('button', {name: 'Simular temporada'}).click();
  await expect(page.getByRole('heading', {name: 'Resumo da temporada'})).toBeVisible({timeout: 30000});
  await page.getByRole('button', {name: 'Próxima temporada'}).click();
  await expect.poll(async () => (await lerSave(page, SAVE_EXPRESS)).etapa).toBe('decisao');
  const express = await lerSave(page, SAVE_EXPRESS);
  expect(express.c.temporadas).toHaveLength(1);
  expect(express.c.ano).toBe(antiga.ano + 1);
  await page.getByRole('button', {name: 'Voltar ao menu'}).click();

  await page.getByRole('button', {name: /Modo Treinador/}).click();
  await page.getByLabel('Nome do treinador').fill('Treinador Direto');
  await page.getByLabel('Idade inicial').fill('32');
  await page.getByRole('radio', {name: 'Ofensivo'}).check();
  await page.getByRole('button', {name: 'Ver propostas de clube'}).click();
  await expect(page.getByRole('heading', {name: 'Oferta inicial'})).toBeVisible({timeout: 30000});
  await page.getByRole('button', {name: /^Começar no /}).first().click();
  await expect(page.getByRole('button', {name: 'Começar temporada'})).toBeVisible({timeout: 30000});
  await page.reload();
  await page.getByRole('button', {name: /Modo Treinador.*Treinador Direto/}).click();
  await expect(page.getByRole('button', {name: 'Começar temporada'})).toBeVisible({timeout: 30000});
  const treinador = await lerSave(page, SAVE_TREINADOR);
  expect(treinador.c.tecnico).toMatchObject({idadeInicio: 32, estilo: 'ofensivo', clubeInicialEscolhido: true});
  expect(treinador.c.temporadas).toHaveLength(0);
  expect((await lerSave(page, SAVE_HISTORIA)).c.nome).toBe('Atleta da História');
  expect((await lerSave(page, SAVE_EXPRESS)).c.nome).toBe('Atleta Express');
  await page.getByRole('button', {name: 'Começar temporada'}).click();
  await expect.poll(async () => {
    const t = (await lerSave(page, SAVE_TREINADOR)).c.tecnico;
    return Boolean(t.copasEmJogo || t.temporadaPausada);
  }, {timeout: 30000}).toBe(true);
  expect(erros).toEqual([]);
});
