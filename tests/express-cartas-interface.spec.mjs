import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
const url='http://127.0.0.1:4173/A-Joia/';
const estado={versao:1,etapa:'decisao',ano:2029,perfil:{codigo:'colecao-teste',nome:'Atleta da Coleção',nac:'BRA',posicao:'ATA',idade:19,ovr:83,potencial:94,aparencia:{tom:'original',cabelo:'original'}},clube:'Flamengo',divisoes:{},ofertas:[],temporadas:[
 {ano:2026,idade:16,clube:'Flamengo',ligaId:'brasileirao',ligaNome:'Brasileirão',ovrAntes:58,ovrDepois:64,jogos:22,gols:5,assist:4,titulos:[]},
 {ano:2027,idade:17,clube:'Flamengo',ligaId:'brasileirao',ligaNome:'Brasileirão',ovrAntes:64,ovrDepois:75,jogos:38,gols:18,assist:9,titulos:[]},
 {ano:2028,idade:18,clube:'Flamengo',ligaId:'brasileirao',ligaNome:'Brasileirão',ovrAntes:75,ovrDepois:83,jogos:44,gols:30,assist:10,titulos:[{tipo:'continental',nome:'Libertadores'}]}
]};
for(const width of [320,390,1366])test('coleção modular de cartas em '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta da Coleção/}).click();
 const carta=page.locator('.cx-carta');
 await expect(carta).toHaveClass(/cx-elite/);
 await expect(carta.locator('.cx-arte')).toBeVisible();
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','gratidao');
 await page.locator('.cx-album summary').click();
 await page.locator('.cx-mini').filter({hasText:'Libertadores'}).click();
 await expect(carta).toHaveClass(/cx-libertadores/);
 await expect(carta.locator('.cx-trofeu')).toBeVisible();
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','comemoracao');
 await expect(carta).toHaveAttribute('data-fundo','luz');
 await expect(page.locator('.cx-editor')).toHaveCount(0);
 await expect(page.getByRole('table',{name:'Histórico por idade'})).toBeVisible();
 await expect(page.getByLabel('Vitrine de troféus')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 const antes=await lerSave(page,SAVE_EXPRESS_ANUAL);
 await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta da Coleção/}).click();
 await expect(carta.locator('.cx-retrato')).toHaveAttribute('data-pose','gratidao');
 await page.locator('.cx-album summary').click();
 await page.locator('.cx-mini').filter({hasText:'Libertadores'}).click();
 await expect(carta).toHaveAttribute('data-fundo','luz');
 expect(await lerSave(page,SAVE_EXPRESS_ANUAL)).toEqual(antes);
 expect(erros).toEqual([]);
});
