import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
const url='http://127.0.0.1:4173/A-Joia/';
const titulos=[{tipo:'liga',nome:'Brasileirão'},{tipo:'continental',nome:'Libertadores'}],premios=[{tipo:'premio',nome:'Bola de Ouro'}];
for(const width of [320,390,1366])for(const quantidade of [0,1,3])test('Encerramento Express '+quantidade+' conquistas em '+width+'px',async({page},info)=>{
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const card={ano:2032,idade:22,clube:'Flamengo',ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:1,ovrAntes:85,ovrDepois:87,jogos:48,gols:24,assist:10,nota:7.8,papel:'Titular',titulos:quantidade===0?[]:titulos.slice(0,quantidade===1?1:2),premios:quantidade===3?premios:[],campanhas:[{nome:'Brasileirão',tipo:'liga',resultado:'1º lugar',campeao:'Flamengo'}]};
 const estado={versao:1,etapa:'resumo',ano:2033,clube:'Flamengo',perfil:{codigo:'encerramento-'+quantidade,nome:'Atleta do Palco',nac:'BRA',posicao:'ATA',idade:23,ovr:87,potencial:95,aparencia:{modelo:'modelo-01',tom:'original'}},temporadas:[card],totais:{jogos:48,gols:24,assist:10},ofertas:[],transferencias:[],divisoes:{}};
 await page.goto(url);await instalarSave(page,estado,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta do Palco/}).click();
 await expect(page.getByRole('heading',{name:'Resumo da temporada'})).toBeVisible();
 const palco=page.getByRole('region',{name:'Encerramento da temporada'});
 await expect(palco).toBeVisible();
 const painel=await page.locator('.ex-v6-resumo-col').boundingBox(),p=await palco.boundingBox();
 expect(p.width).toBeGreaterThanOrEqual(painel.width-2);
 await expect(palco.locator('.ex-palco-tacas li')).toHaveCount(quantidade);
 if(quantidade){await expect(palco.getByRole('heading',{name:'CAMPEÃO!'})).toBeVisible();await expect(palco.locator('.ex-v6-taca-destaque [data-origem-taca]')).toHaveCount(1);
 await expect(palco.locator('.ex-v6-personagem')).toHaveAttribute('data-modelo','modelo-01');
 if(quantidade===3){await palco.getByRole('button',{name:/Bola de Ouro/}).click();await expect(palco.locator('.ex-v6-cena')).toHaveAttribute('data-cena','gala');await expect(palco.getByRole('heading',{name:'PREMIADO!'})).toBeVisible();await expect(palco.locator('.ex-v6-personagem')).toHaveAttribute('data-pose','premio-1');await palco.getByRole('button',{name:/Libertadores/}).click();await expect(palco.locator('.ex-v6-personagem')).toHaveAttribute('data-pose','comemoracao');}}
 else await expect(palco).toContainText('Sem títulos ou prêmios');
 await expect(palco.locator('.ex-fim-ovr')).toContainText('+2');
 const avancar=page.getByRole('button',{name:/Permanecer no/});
 await expect(avancar).toBeVisible();
 const mercado=page.getByRole('region',{name:'Propostas da próxima temporada'});
 if(width>=1000){const a=await palco.boundingBox(),b=await mercado.boundingBox();expect(b.x).toBeGreaterThanOrEqual(a.x+a.width);expect(Math.abs(b.y-a.y)).toBeLessThan(110);}else{await expect(page.getByRole('link',{name:'Ver propostas'})).toBeVisible();}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 await expect(page.locator('.ex-campanha')).toBeVisible();
 await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'docs/qa-v6/resumo-'+width+'-'+quantidade+'.jpg',type:'jpeg',quality:86,fullPage:true,animations:'disabled'});
 if(quantidade===3){await palco.getByRole('button',{name:/Bola de Ouro/}).click();await palco.screenshot({path:'docs/qa-v6/gala-'+width+'.jpg',type:'jpeg',quality:86,animations:'disabled'});}
 await avancar.click();
 await expect(page.getByRole('heading',{name:'Como você vai jogar?'})).toBeVisible();
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas).toHaveLength(1);
 expect(erros).toEqual([]);
});

test('Vice-campeonato exibe cena própria sem registrar título fictício',async({page},info)=>{
 await page.setViewportSize({width:390,height:850});
 const card={ano:2032,idade:22,clube:'Flamengo',ligaId:'brasileirao',ligaNome:'Brasileirão',posLiga:3,ovrAntes:85,ovrDepois:86,jogos:48,gols:24,assist:10,nota:7.8,papel:'Titular',titulos:[],premios:[],campanhas:[{nome:'Libertadores',tipo:'continental',resultado:'Final',campeao:'Palmeiras'}]};
 const e={versao:1,etapa:'resumo',ano:2033,clube:'Flamengo',perfil:{codigo:'vice-v6',nome:'Atleta Vice',nac:'BRA',posicao:'ATA',idade:23,ovr:86,potencial:95,aparencia:{modelo:'modelo-01',tom:'original'}},temporadas:[card],totais:{jogos:48,gols:24,assist:10},ofertas:[],transferencias:[],divisoes:{}};
 await page.goto(url);await instalarSave(page,e,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta Vice/}).click();
 const palco=page.getByRole('region',{name:'Encerramento da temporada'});
 await expect(palco.getByRole('heading',{name:'Vice-campeão'})).toBeVisible();
 await expect(palco.locator('.ex-v6-personagem')).toHaveAttribute('data-pose','decepcao');
 await expect(palco.locator('.ex-v6-personagem')).toHaveAttribute('data-modelo','modelo-01');
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas[0].titulos).toEqual([]);
 await palco.screenshot({path:'docs/qa-v6/vice-390.jpg',type:'jpeg',quality:86,animations:'disabled'});
});
