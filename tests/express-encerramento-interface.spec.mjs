import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
const url='http://127.0.0.1:4173/A-Joia/';
const titulos=[{tipo:'liga',nome:'Brasileirão'},{tipo:'continental',nome:'Libertadores'}],premios=[{tipo:'premio',nome:'Bola de Ouro'}];
for(const width of [320,390,1366])for(const quantidade of [0,1,3])test('Encerramento Express '+quantidade+' conquistas em '+width+'px',async({page})=>{
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const card={ano:2032,idade:22,clube:'Flamengo',ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:1,ovrAntes:85,ovrDepois:87,jogos:48,gols:24,assist:10,nota:7.8,papel:'Titular',titulos:quantidade===0?[]:titulos.slice(0,quantidade===1?1:2),premios:quantidade===3?premios:[],campanhas:[{nome:'Brasileirão',tipo:'liga',resultado:'1º lugar',campeao:'Flamengo'}]};
 const estado={versao:1,etapa:'resumo',ano:2033,clube:'Flamengo',perfil:{codigo:'encerramento-'+quantidade,nome:'Atleta do Palco',nac:'BRA',posicao:'ATA',idade:23,ovr:87,potencial:95},temporadas:[card],totais:{jogos:48,gols:24,assist:10},ofertas:[],transferencias:[],divisoes:{}};
 await page.goto(url);await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta do Palco/}).click();
 await expect(page.getByRole('heading',{name:'Resumo da temporada'})).toBeVisible();
 const palco=page.getByRole('region',{name:'Encerramento da temporada'});
 await expect(palco).toBeVisible();
 await expect(palco.locator('.ex-palco-tacas li')).toHaveCount(quantidade);
 if(quantidade){await expect(palco.getByRole('heading',{name:'CAMPEÃO!'})).toBeVisible();await expect(palco.locator('[data-origem-taca]')).toHaveCount(quantidade);}
 else await expect(palco).toContainText('Sem títulos ou prêmios');
 await expect(palco.locator('.ex-fim-ovr')).toContainText('+2');
 const avancar=page.getByRole('button',{name:'Próxima temporada',exact:true});
 await expect(avancar).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 await page.getByText('Campanhas da temporada',{exact:true}).click();
 await expect(page.locator('.ex-campanha')).toBeVisible();
 await avancar.click();
 await expect(page.getByRole('heading',{name:'Janela de transferências'})).toBeVisible();
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas).toHaveLength(1);
 expect(erros).toEqual([]);
});
