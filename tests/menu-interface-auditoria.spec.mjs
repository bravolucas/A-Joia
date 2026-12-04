import {test, expect} from '@playwright/test';
import {instalarSave, lerSave} from './helpers/save-browser.mjs';
import {criarJogador} from '../src/jogador/rapido.js';
import {SAVE_HISTORIA, SAVE_EXPRESS, SAVE_EXPRESS_ANUAL, SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';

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
  await expect(page.getByRole('heading', {name: 'Seu primeiro clube'})).toBeVisible();
  await expect(page.locator('.ex-oferta')).toHaveCount(3);
  await page.locator('.ex-oferta').first().click();
  await expect(page.locator('.ex-focos')).toBeVisible();
  await page.reload();
  await page.getByRole('button', {name: /Modo Express.*Atleta Express/}).click();
  await page.locator('.ex-focos .ex-foco').first().click();
  await expect(page.getByRole('heading', {name: 'Resumo da temporada'})).toBeVisible({timeout: 30000});
  await page.getByRole('button', {name: 'Próxima temporada'}).click();
  await expect(page.getByRole('heading', {name:'Janela de transferências'})).toBeVisible();
  await expect.poll(async () => (await lerSave(page, SAVE_EXPRESS_ANUAL)).etapa).toBe('mercado');
  expect(await page.locator('.ex-oferta').count()).toBeGreaterThanOrEqual(1);
  const express = await lerSave(page, SAVE_EXPRESS_ANUAL);
  expect(express.temporadas).toHaveLength(1);
  expect(express.ano).toBe(antiga.ano + 1);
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
  expect((await lerSave(page, SAVE_EXPRESS_ANUAL)).perfil.nome).toBe('Atleta Express');
  await page.getByRole('button', {name: 'Começar temporada'}).click();
  await expect.poll(async () => {
    const t = (await lerSave(page, SAVE_TREINADOR)).c.tecnico;
    return Boolean(t.copasEmJogo || t.temporadaPausada);
  }, {timeout: 30000}).toBe(true);
  expect(erros).toEqual([]);
});

for(const width of [320,1366]) test('Express anual preserva carreira clássica e retoma resumo em '+width+'px',async ({page})=>{
 await page.setViewportSize({width,height:850});
 await page.goto(url);
 const legado=criarJogador({nome:'Atleta clássico',nac:'BRA',posicao:'ATA',origem:'base',ritmo:'intenso'});
 await instalarSave(page,{v:1,etapa:'decisao',c:legado},SAVE_EXPRESS);
 await page.reload();
 await expect(page.locator('.menu-grade .menu-modo-entrada').filter({hasText:'Modo Express'})).toHaveCount(1);
 await expect(page.getByRole('button',{name:/Express clássico/})).toHaveCount(0);
 await page.getByText('Recuperar carreira anterior',{exact:true}).click();
 await expect(page.getByRole('button',{name:'Abrir carreira arquivada · Atleta clássico'})).toBeVisible();
 await page.getByText('Recuperar carreira anterior',{exact:true}).click();
 await page.getByRole('button',{name:/Modo Express/}).click();
 await page.getByLabel('Nome do atleta').fill('Novo atleta');
 await expect(page.getByLabel('Posição').locator('option')).toHaveCount(10);
 await page.getByLabel('Número da camisa').fill('27');
 await expect(page.locator('.ex-preview-carta .cx-numero')).toHaveText('#27');
 await page.getByRole('button',{name:'Ver ofertas da base'}).click();
 await expect(page.locator('.ex-oferta')).toHaveCount(3);
 await page.locator('.ex-oferta').first().click();
 await page.locator('.ex-focos .ex-foco').first().click();
 await expect(page.getByRole('heading',{name:'Resumo da temporada'})).toBeVisible();
 const antes=await lerSave(page,SAVE_EXPRESS_ANUAL);
 expect(antes.perfil.numero).toBe(27);
 await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Novo atleta/}).click();
 await expect(page.getByRole('heading',{name:'Resumo da temporada'})).toBeVisible();
 expect(await lerSave(page,SAVE_EXPRESS_ANUAL)).toEqual(antes);
 expect((await lerSave(page,SAVE_EXPRESS)).c.nome).toBe('Atleta clássico');
 await page.getByRole('button',{name:'Voltar ao menu'}).click();
 await expect(page.locator('.menu-grade .menu-modo-entrada').filter({hasText:'Modo Express'})).toHaveCount(1);
 await expect(page.getByRole('button',{name:/Express clássico/})).toHaveCount(0);
 await page.getByText('Recuperar carreira anterior',{exact:true}).click();
 await expect(page.getByRole('button',{name:'Abrir carreira arquivada · Atleta clássico'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
});

for(const width of [390,1366]) test('Express abre mercado em quatro temporadas consecutivas e preserva a decisão em '+width+'px',async ({page})=>{
 test.setTimeout(120000);
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);
 await page.getByRole('button',{name:/Modo Express/}).click();
 await page.getByLabel('Nome do atleta').fill('Mercado anual');
 await page.getByRole('button',{name:'Ver ofertas da base'}).click();
 await page.locator('.ex-oferta').first().click();
 for(let i=0;i<4;i++){
  await page.locator('.ex-focos .ex-foco').first().click();
  await expect(page.getByRole('heading',{name:'Resumo da temporada'})).toBeVisible();
  await page.getByRole('button',{name:'Próxima temporada'}).click();
  await expect(page.getByRole('heading',{name:'Janela de transferências'})).toBeVisible();
  const antes=await lerSave(page,SAVE_EXPRESS_ANUAL);
  expect(antes.temporadas).toHaveLength(i+1);
  expect(antes.etapa).toBe('mercado');
  expect(antes.ofertas).toHaveLength(3);
  expect(new Set(antes.ofertas.map(o=>o.clube)).size).toBe(3);
  expect(antes.ofertas.every(o=>o.clube!==antes.clube)).toBe(true);
  if(i===1){
   await page.reload();
   await page.getByRole('button',{name:/Modo Express.*Mercado anual/}).click();
   await expect(page.getByRole('heading',{name:'Janela de transferências'})).toBeVisible();
   expect(await lerSave(page,SAVE_EXPRESS_ANUAL)).toEqual(antes);
  }
  const mudar=i%2===0||antes.renovacao?.obrigatorio;
  const destino=mudar?antes.ofertas[0].clube:antes.clube;
  if(mudar)await page.locator('.ex-oferta').first().click();
  else await page.getByRole('button',{name:/Permanecer no|Renovar com/}).click();
  await expect(page.locator('.ex-focos')).toBeVisible();
  const depois=await lerSave(page,SAVE_EXPRESS_ANUAL);
  expect(depois.clube).toBe(destino);
  expect(depois.transferencias.length).toBe(1+Math.ceil((i+1)/2));
  expect(depois.temporadas).toHaveLength(i+1);
 }
 expect(erros).toEqual([]);
});
