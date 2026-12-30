import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {CHAVE_PREVIA_CARTAS} from '../src/jogador/express/cartasVisiveis.js';
const url='http://127.0.0.1:4173/A-Joia/';
// As cartas estão escondidas no jogo; aqui a prévia fica ligada para continuar testando a coleção.
test.beforeEach(({page})=>page.addInitScript(k=>localStorage.setItem(k,'1'),CHAVE_PREVIA_CARTAS));
const estado={versao:1,etapa:'decisao',ano:2029,perfil:{codigo:'colecao-teste',nome:'Atleta da Coleção',nac:'BRA',posicao:'ATA',idade:19,ovr:83,potencial:94,aparencia:{tom:'original',cabelo:'original'}},clube:'Flamengo',divisoes:{},ofertas:[],temporadas:[
 {ano:2026,idade:16,clube:'Flamengo',ligaId:'brasileirao',ligaNome:'Brasileirão',ovrAntes:58,ovrDepois:64,jogos:22,gols:5,assist:4,titulos:[]},
 {ano:2027,idade:17,clube:'Flamengo',ligaId:'brasileirao',ligaNome:'Brasileirão',ovrAntes:64,ovrDepois:75,jogos:38,gols:18,assist:9,titulos:[]},
 {ano:2028,idade:18,clube:'Flamengo',ligaId:'brasileirao',ligaNome:'Brasileirão',ovrAntes:75,ovrDepois:83,jogos:44,gols:30,assist:10,titulos:[{tipo:'continental',nome:'Libertadores'}],premios:[{tipo:'premio',nome:'Bola de Ouro'}]}
]};
for(const width of [320,390,1366])test('coleção modular de cartas em '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta da Coleção/}).click();
 // Os totais do clube e da seleção são grupos distintos desde a reformulação anual.
 const linha=page.getByRole('table',{name:'Temporadas por clubes'});
 await expect(linha.locator('.pa-ano')).toHaveCount(3);
 await expect(linha.locator('.pa-ano').nth(2)).toContainText('44');
 await expect(linha.locator('tfoot td').nth(3)).toHaveText('0');
 await page.getByRole('button',{name:'Cartas',exact:true}).click();
 const carta=page.locator('.cx-carta');
 await expect(carta).toHaveClass(/cx-elite/);
 await expect(carta.locator('.cx-arte')).toBeVisible();
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','gratidao');
 await page.locator('.cx-album summary').click();
 await page.locator('.cx-mini').filter({hasText:'Libertadores'}).click();
 await expect(carta).toHaveClass(/cx-libertadores/);
 await expect(carta.locator('.cx-trofeu')).toBeVisible();
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','comemoracao');
 await page.getByLabel('Fundo da carta').selectOption('noturno');
 await expect(carta).toHaveAttribute('data-fundo','noturno');
 await expect.poll(async()=> (await lerSave(page,SAVE_EXPRESS_ANUAL)).visuaisCartas?.['libertadores:2028']?.fundo).toBe('noturno');
 await page.locator('.cx-pose select').selectOption('neutro');
 await expect(carta).toHaveClass(/cx-elite/);
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','neutro');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).perfil.ovr).toBe(83);
 await page.getByLabel('Fundo da carta').selectOption('facetas');
 await expect(carta).toHaveAttribute('data-fundo','facetas');
 await expect.poll(async()=> (await lerSave(page,SAVE_EXPRESS_ANUAL)).visuaisCartas?.atual?.fundo).toBe('facetas');
 await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta da Coleção/}).click();
 await page.getByRole('button',{name:'Cartas',exact:true}).click();
 await expect(carta).toHaveAttribute('data-fundo','facetas');
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','neutro');
 await page.locator('.cx-album summary').click();
 await page.locator('.cx-mini').filter({hasText:'Libertadores'}).click();
 await expect(carta).toHaveAttribute('data-fundo','noturno');
 await page.getByLabel('Retrato da carta selecionada').selectOption('arquivo:derrota');
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','arquivo:derrota');
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-enquadramento','busto');
 await expect.poll(async()=> (await lerSave(page,SAVE_EXPRESS_ANUAL)).visuaisCartas?.['libertadores:2028']?.pose).toBe('arquivo:derrota');
 await page.locator('.cx-mini').filter({hasText:'Bola de Ouro'}).click();
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','gala');
 const gala=page.getByLabel('Retrato da carta selecionada');
 await expect(gala.locator('option[value="arquivo:derrota"]')).toHaveCount(0);
 await gala.selectOption('arquivo:gala-decepcao');
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','arquivo:gala-decepcao');
 for(const fundo of ['aurora','arena','constelacao','cristal']){
  await page.getByLabel('Fundo da carta').selectOption(fundo);
  await expect(carta).toHaveAttribute('data-fundo',fundo);
  await expect(carta.locator('[data-acabamento="'+fundo+'"]')).toHaveCount(1);
  await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','arquivo:gala-decepcao');
  await expect.poll(async()=> (await lerSave(page,SAVE_EXPRESS_ANUAL)).visuaisCartas?.['bola:2028']?.fundo).toBe(fundo);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 expect(erros).toEqual([]);
});
