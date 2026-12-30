import {lerArquivo} from './helpers/arquivo-browser.mjs';
import {test, expect} from '@playwright/test';
import {dispensarCelebracaoExpress} from './helpers/celebracao-express.mjs';
import {instalarSave, lerSave} from './helpers/save-browser.mjs';
import {aposentar,criarJogador} from '../src/jogador/rapido.js';
import {avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {POSICOES} from '../src/dados/data.js';
import {CLUBES_EXPRESS,LIGAS_EXPRESS} from '../src/jogador/express/catalogoExpress.js';
// O mesmo catálogo da tela: sem as terceiras divisões, o sorteio de ofertas seria outro.
const cat={clubes:CLUBES_EXPRESS,ligas:LIGAS_EXPRESS,posicoes:POSICOES};
import {SAVE_HISTORIA, SAVE_EXPRESS, SAVE_EXPRESS_ANUAL, SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
import {iniciarCarreiraTecnicoDireta} from '../src/treinador/tecnico.js';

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
  await expect(page.getByRole('heading', {name: 'Primeiro clube'})).toBeVisible();
  await expect(page.locator('.ex-oferta')).toHaveCount(3);
  await page.locator('.ex-oferta').first().click();
  await dispensarCelebracaoExpress(page);
  await expect(page.getByRole('region', {name: 'Decisão da temporada'})).toBeVisible({timeout:30000});
  await page.reload();
  await page.getByRole('button', {name: /Modo Express.*Atleta Express/}).click();
    await expect(page.getByRole('region',{name:'Decisão da temporada'})).toBeVisible();
  await expect.poll(async () => (await lerSave(page, SAVE_EXPRESS_ANUAL)).etapa).toBe('resumo');
  expect(await page.locator('.pa-carta').count()).toBeGreaterThanOrEqual(2);
  const express = await lerSave(page, SAVE_EXPRESS_ANUAL);
  expect(express.temporadas).toHaveLength(1);
  expect(express.ano).toBe(antiga.ano + 1);
  await page.getByRole('button', {name: 'Voltar ao menu'}).click();

  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', {name: 'Nova carreira · Modo Express'}).click();
  await expect(page.getByRole('heading', {name: 'Crie seu atleta'})).toBeVisible();
  await page.getByRole('button', {name: 'Voltar ao menu'}).click();
  await expect(page.getByRole('button', {name: /Modo Express.*Atleta Express/})).toBeVisible();
  expect((await lerSave(page, SAVE_EXPRESS_ANUAL)).temporadas).toHaveLength(1);

  await page.getByRole('button', {name: /Modo Treinador/}).click();
  await page.getByLabel('Nome do treinador').fill('Treinador Direto');
  await page.getByLabel('Idade inicial').fill('32');
  await page.getByRole('radio', {name: 'Ofensivo'}).check();
  await page.getByRole('button', {name: 'Ver propostas de clube'}).click();
  await expect(page.getByRole('heading', {name: 'Oferta inicial'})).toBeVisible({timeout: 30000});
  await page.getByRole('button', {name: /^Começar no /}).first().click();
  await expect(page.getByRole('button', {name: /Simular sem escolher|Simular temporada completa/})).toBeVisible({timeout: 30000});
  await page.reload();
  await page.getByRole('button', {name: /Modo Treinador.*Treinador Direto/}).click();
  await expect(page.getByRole('button', {name: /Simular sem escolher|Simular temporada completa/})).toBeVisible({timeout: 30000});
  const treinador = await lerSave(page, SAVE_TREINADOR);
  expect(treinador.c.tecnico).toMatchObject({idadeInicio: 32, estilo: 'ofensivo', clubeInicialEscolhido: true});
  expect(treinador.c.temporadas).toHaveLength(0);
  expect((await lerSave(page, SAVE_HISTORIA)).c.nome).toBe('Atleta da História');
  expect((await lerSave(page, SAVE_EXPRESS_ANUAL)).perfil.nome).toBe('Atleta Express');

  await page.getByRole('button', {name: 'Ver legado como treinador'}).click();
  await expect(page.getByText('Legado no banco')).toBeVisible();
  expect((await lerSave(page, SAVE_TREINADOR)).etapa).toBe('tecnico');
  await page.getByRole('button', {name: 'Voltar à carreira'}).click();
  await expect(page.getByRole('button', {name: /Simular sem escolher|Simular temporada completa/})).toBeVisible();
  await page.getByRole('button', {name: /Simular sem escolher|Simular temporada completa/}).click();
  await expect.poll(async () => {
    const t = (await lerSave(page, SAVE_TREINADOR)).c.tecnico;
    return t.fase==='resultado' && t.temporadas?.length===1 && !t.copasEmJogo && !t.temporadaPausada && !t.finaisPendentes?.length;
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
 await expect(page.locator('.ex-mini-campo button')).toHaveCount(12);
 await expect(page.getByRole('button',{name:'Ala esquerdo',exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Ala direito',exact:true})).toHaveCount(0);
 await page.getByText('Personalizar aparência',{exact:true}).click();
 await expect(page.getByRole('button',{name:'Mais claro',exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Mais bronzeado',exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Mais escuro',exact:true})).toHaveCount(0);
 await page.getByText('Personalizar aparência',{exact:true}).click();
 await page.getByRole('button',{name:'Ponta direita',exact:true}).click();
 await page.getByLabel('Número da camisa').fill('27');
 await page.getByRole('button',{name:'Ver ofertas da base'}).click();
 await expect(page.locator('.ex-oferta')).toHaveCount(3);
 await page.locator('.ex-oferta').first().click();
 await dispensarCelebracaoExpress(page);
 await expect(page.getByRole('region',{name:'Decisão da temporada'})).toBeVisible();
 const antes=await lerSave(page,SAVE_EXPRESS_ANUAL);
 expect(antes.perfil.aparencia.tom).toBe('original');expect(antes.perfil.numero).toBe(27);expect(antes.perfil.posicao).toBe('PD');expect(antes.temporadas[0].ovrAntes).toBe(50);
 await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Novo atleta/}).click();
 await expect(page.getByRole('region',{name:'Decisão da temporada'})).toBeVisible();
 expect(await lerSave(page,SAVE_EXPRESS_ANUAL)).toEqual(antes);
 expect((await lerSave(page,SAVE_EXPRESS)).c.nome).toBe('Atleta clássico');
 await page.getByRole('button',{name:'Voltar ao menu'}).click();
 await expect(page.locator('.menu-grade .menu-modo-entrada').filter({hasText:'Modo Express'})).toHaveCount(1);
 await expect(page.getByRole('button',{name:/Express clássico/})).toHaveCount(0);
 await page.getByText('Recuperar carreira anterior',{exact:true}).click();
 await expect(page.getByRole('button',{name:'Abrir carreira arquivada · Atleta clássico'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
});

for(const width of [390,1366]) test('Express abre uma decisão por ano em quatro temporadas consecutivas e preserva a decisão em '+width+'px',async ({page})=>{
 test.setTimeout(120000);
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);
 await page.getByRole('button',{name:/Modo Express/}).click();
 await page.getByLabel('Nome do atleta').fill('Mercado anual');
 await page.getByRole('button',{name:'Ver ofertas da base'}).click();
 await page.locator('.ex-oferta').first().click();
 for(let i=0;i<4;i++){
  await dispensarCelebracaoExpress(page);
  await expect(page.getByRole('region',{name:'Decisão da temporada'})).toBeVisible();
  await expect(page.getByRole('region',{name:'Decisão da temporada'})).toBeVisible();
  const antes=await lerSave(page,SAVE_EXPRESS_ANUAL);
  expect(antes.temporadas).toHaveLength(i+1);
  expect(antes.etapa).toBe('resumo');
  const janela=avancarCarreiraExpress({...antes,experiencia:3},{tipo:'continuar'},cat);
  expect(['mercado','fim','emprestimo','retorno','dilema']).toContain(janela.janela);
  const cartas=janela.ofertas.length+Number(!!janela.permanencia)+Number(!!janela.dono);
  expect(cartas).toBeGreaterThanOrEqual(2);
  await expect(page.locator('.pa-carta')).toHaveCount(cartas);
  expect(janela.ofertas.every(o=>o.renovacao||o.clube!==antes.clube)).toBe(true);
  if(i===1){
   await page.reload();
   await page.getByRole('button',{name:/Modo Express.*Mercado anual/}).click();
   await expect(page.getByRole('region',{name:'Decisão da temporada'})).toBeVisible();
   expect(await lerSave(page,SAVE_EXPRESS_ANUAL)).toEqual(antes);
  }
  if(janela.janela==='dilema')await page.locator('.pa-opcao').first().click();
  await page.locator('.pa-carta:not([disabled])').first().click();
  await expect.poll(async()=> (await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas.length).toBe(i+2);
  const depois=await lerSave(page,SAVE_EXPRESS_ANUAL);
  if(janela.janela!=='dilema')expect(depois.clube).toBe(janela.ofertas[0].clube);
 }
 expect(erros).toEqual([]);
});

test('retoma um treinador ativo que a versão anterior deixou na tela de legado', async ({page}) => {
  const base = criarJogador({nome: 'Treinador Recuperado', nac: 'BRA', posicao: 'MC', ritmo: 'intenso'});
  const c = iniciarCarreiraTecnicoDireta({...base, idade: 30, clubeNome: null}, 'ofensivo');
  await page.goto(url);
  await instalarSave(page, {v: 1, etapa: 'fim', c}, SAVE_TREINADOR);
  await page.reload();
  await page.getByRole('button', {name: /Modo Treinador.*Continuar · Treinador Recuperado/}).click();
  await expect(page.getByRole('heading', {name: 'Oferta inicial'})).toBeVisible();
  await expect.poll(async () => (await lerSave(page, SAVE_TREINADOR)).etapa).toBe('tecnico');
});

test('Meu museu lista Express e Treinador direto e arquiva o legado do Express', async ({page}) => {
  const express = criarJogador({nome: 'Atleta do Acervo', nac: 'BRA', posicao: 'ATA'});
  express.museuId = 'express-acervo';
  const tecnico = iniciarCarreiraTecnicoDireta({...express, nome: 'Técnico do Acervo', museuId: 'tecnico-acervo', idade: 30}, 'ofensivo');
  await page.goto(url);
  await instalarSave(page, {v: 1, etapa: 'fim', c: aposentar(express)}, SAVE_EXPRESS);
  await instalarSave(page, {v: 1, etapa: 'tecnico', c: tecnico}, SAVE_TREINADOR);
  await page.reload();
  await page.getByText('Recuperar carreira anterior', {exact:true}).click();
  await page.getByRole('button', {name: 'Abrir carreira arquivada · Atleta do Acervo'}).click();
  const dialogo = page.getByRole('dialog', {name: 'Museu pessoal da carreira'});
  await expect(dialogo).toBeVisible();
  await dialogo.getByRole('button', {name: 'Fechar museu pessoal'}).click();
  await page.getByRole('button', {name: 'Voltar ao menu', exact: true}).click();
  await page.getByRole('button', {name: 'Meu museu', exact: true}).click();

  const seletor = page.getByLabel('Carreira em exposição');
  await expect(seletor.getByRole('option')).toHaveText(['Atleta do Acervo · Express clássico', 'Técnico do Acervo · Treinador']);
  await seletor.selectOption({label: 'Técnico do Acervo · Treinador'});
  await expect(page.getByRole('tab', {name: 'Treinador'})).toHaveAttribute('aria-selected', 'true');
  expect(Object.keys(JSON.parse(await lerArquivo(page,'ajoia_museus_encerrados_v1')).carreiras)).toContain('rapido:express-acervo');
});
