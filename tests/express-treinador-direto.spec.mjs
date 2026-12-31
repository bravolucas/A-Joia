import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {dispensarCelebracaoExpress} from './helpers/celebracao-express.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarTreinadorExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {dilemaTecnicoExpress} from '../src/jogador/express/dilemasTecnico.js';
const url='http://127.0.0.1:4173/A-Joia/';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2027,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const agir=(s,a)=>avancarCarreiraExpress(s,a,cat);
for(const width of [320,390,1440])test('começar direto como treinador '+width,async({page})=>{
 await page.setViewportSize({width,height:900});const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await page.getByRole('button',{name:/Modo Express/}).first().click();
 await page.getByRole('group',{name:'Começar como'}).getByRole('button',{name:'Treinador'}).click();
 await expect(page.getByLabel('Número da camisa')).toHaveCount(0);
 const roupas=page.getByRole('group',{name:'Vestimenta do treinador'}).getByRole('button');
 await expect(roupas).toHaveText(['Terno','Jaqueta','Agasalho']);await expect(roupas.nth(0)).toHaveAttribute('aria-pressed','true');
 await roupas.nth(1).click();await expect(roupas.nth(1)).toHaveAttribute('aria-pressed','true');await expect(roupas.nth(0)).toHaveAttribute('aria-pressed','false');
 await page.getByLabel('Nome do treinador').fill('Professor');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 await page.getByRole('button',{name:'Ver propostas de clubes'}).click();
 await expect(page.getByRole('heading',{name:'Primeiro time no banco'})).toBeVisible();
 if(await page.locator('.pa-opcao').count())await page.locator('.pa-opcao').first().click();await page.locator('.pa-carta:not([disabled])').first().click();await dispensarCelebracaoExpress(page);
 const s=await lerSave(page,SAVE_EXPRESS_ANUAL);
 expect(s.perfil.soloTecnico).toBe(true);expect(s.perfil.vestimenta).toBe('jaqueta');expect(s.tecnicoExpress.temporadas).toHaveLength(1);
 await expect(page.getByRole('button',{name:'Cartas',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:/Voltar ao menu/}).click();
 await page.getByRole('button',{name:'Hall da Fama'}).click();
 await expect(page.getByRole('complementary',{name:'Carreiras arquivadas'})).toContainText('REP');
 await expect(page.locator('.cx-hall .cx-carta')).toHaveCount(0);await expect(page.locator('.cx-hall')).not.toContainText(/cartas/i);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);expect(erros).toEqual([]);
});
test('vestimenta desconhecida ou ausente vira terno',()=>{
 for(const vestimenta of [undefined,'pijama'])expect(criarTreinadorExpress({codigo:'v',nome:'V',nac:'BRA',vestimenta},cat).perfil.vestimenta).toBe('terno');
});
for(const width of [390,1440])test('dilema do banco mostra chance e grava o resultado '+width,async({page})=>{
 let s,d;for(let k=0;k<60&&!(d&&d.opcoes[0].resultados.length>1);k++){s=criarTreinadorExpress({codigo:'dil-'+k,nome:'Professor',nac:'BRA'},cat);s=agir(agir(s,{tipo:'clube-tecnico',clube:s.tecnicoExpress.ofertas[0].clube}),{tipo:'simular-tecnico',plano:'equilibrio'});d=dilemaTecnicoExpress(s);}
 const o=d.opcoes[0];await page.setViewportSize({width,height:900});
 await page.goto(url);await instalarSave(page,s,SAVE_EXPRESS_ANUAL);await page.reload();await page.getByRole('button',{name:/Modo Express.*Professor/}).click();
 await expect(page.getByRole('heading',{name:d.titulo})).toBeVisible();
 if(width===1440)expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight)).toBe(true);
 const carta=page.locator('.pa-opcao').filter({hasText:o.nome});await expect(page.locator('.pa-carta:not([disabled])')).toHaveCount(0);await carta.click();await page.locator('.pa-carta').filter({hasText:'Ficar no'}).click();
 const c=agir(s,{tipo:'dilema-tecnico',opcao:o.id,plano:'equilibrio'}).tecnicoExpress.temporadas.at(-1).dilema;
 await expect(carta.locator('[data-sorteado=true]')).toContainText(c.texto);await dispensarCelebracaoExpress(page);
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).tecnicoExpress.temporadas.at(-1).dilema).toEqual(c);
 page.once('dialog',x=>x.accept());await page.getByRole('button',{name:'Encerrar carreira de treinador'}).click();
 await expect(page.getByRole('region',{name:'Resumo como treinador'})).toBeVisible();await expect(page.getByRole('button',{name:'Como jogador'})).toHaveCount(0);
});
// O resumo final precisa seguir as temporadas que existem no fim, não as que existiam quando a tela abriu.
for(const parado of [false,true])test('treinador direto encerra na mesma visita e vê o resumo do banco'+(parado?' sem ter treinado':''),async({page})=>{
 const erros=[];page.on('pageerror',e=>erros.push(e.message));page.on('dialog',d=>d.accept());
 await page.setViewportSize({width:390,height:900});await page.goto(url);
 await instalarSave(page,criarTreinadorExpress({codigo:'fim-direto',nome:'Professor',nac:'BRA'},cat),SAVE_EXPRESS_ANUAL);await page.reload();await page.getByRole('button',{name:/Modo Express.*Professor/}).click();
 if(!parado){await page.locator('.pa-carta:not([disabled])').first().click();await dispensarCelebracaoExpress(page);}
 await page.getByRole('button',{name:'Encerrar carreira de treinador'}).click();
 await expect(page.getByRole('region',{name:'Resumo como treinador'})).toContainText('Professor');
 await expect(page.getByRole('region',{name:'Resumo da carreira',exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Jogar de novo'})).toBeVisible();expect(erros).toEqual([]);
});
