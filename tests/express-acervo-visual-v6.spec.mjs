import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {CLUBES,LIGAS,POSICOES,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
function resumo(){
 let e=criarCarreiraExpress({codigo:'qa-acervo-v6',nome:'Atleta Visual',nac:'BRA',posicao:'ATA'},cat);
 e=avancarCarreiraExpress(e,{tipo:'clube',clube:e.ofertas[0].clube},cat);
 return avancarCarreiraExpress(e,{tipo:'simular',treino:'equilibrio'},cat);
}
for(const width of [320,390,1366])test('Resumo e acervo '+width+'px',async({page},info)=>{
 test.setTimeout(90000);
 const erros=[];
 page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:850});
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 await instalarSave(page,resumo(),SAVE_EXPRESS_ANUAL);
 await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta Visual/}).click();
 async function captura(nome){
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:info.outputPath(nome+'-'+width+'.png'),fullPage:true,animations:'disabled'});
 }
 await expect(page.getByRole('heading',{name:'Resumo da temporada'})).toBeVisible();
 await expect(page.getByRole('region',{name:'Propostas da próxima temporada'})).toBeVisible();
 await captura('resumo');
 await page.getByRole('button',{name:'Cartas',exact:true}).click();
 await expect(page.getByRole('region',{name:'Coleção de cartas'})).toBeVisible();
 await captura('cartas');
 await page.getByRole('button',{name:'Histórico',exact:true}).click();
 await expect(page.getByRole('region',{name:'Histórico da carreira'})).toBeVisible();
 await captura('historico');
 await page.getByRole('button',{name:'Títulos',exact:true}).click();
 await captura('titulos');
 expect(erros).toEqual([]);
});
