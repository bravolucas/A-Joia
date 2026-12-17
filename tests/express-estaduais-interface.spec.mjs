import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {CLUBES,LIGAS,NACIONALIDADES,POSICOES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'})),anoInicio:2026};
function fixture(){
 for(let i=0;i<150;i++){
  const inicio=criarCarreiraExpress({codigo:'visual-estadual-'+i,nome:'Atleta Estadual',nac:'BRA',posicao:'ATA',fluxoDireto:true},cat);
  for(const o of inicio.ofertas){
   const fim=avancarCarreiraExpress(inicio,{tipo:'clube-e-simular',clube:o.clube},cat);
   const titulo=fim.temporadas[0].titulos.find(t=>t.tipo==='estadual');
   if(titulo)return {fim,titulo:titulo.nome};
  }
 }
 throw Error('Nenhum campeão estadual no conjunto de sementes.');
}
for(const width of [390,1366])test('Express: estadual real na campanha, histórico e galeria após recarga '+width,async({page})=>{
 const {fim,titulo}=fixture();
 await page.setViewportSize({width,height:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 await instalarSave(page,fim,SAVE_EXPRESS_ANUAL);
 await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta Estadual/}).click();
 await expect(page.getByRole('heading',{name:'Resumo da temporada'})).toBeVisible();
 await page.getByText('Conquistas e resultados',{exact:true}).click();
 await expect(page.locator('.ex-campanha').filter({hasText:titulo})).toContainText('Campeão');
 await page.getByRole('button',{name:'Títulos',exact:true}).click();
 const taca=page.locator('.ex-vitrine li').filter({hasText:titulo});
 await expect(taca).toHaveCount(1);await expect(taca.locator('[data-origem-taca]')).toHaveCount(1);
 await page.getByRole('button',{name:'Histórico',exact:true}).click();
 await expect(page.locator('.ex-historico')).toBeVisible();
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas[0].titulos.filter(t=>t.tipo==='estadual')).toEqual([{tipo:'estadual',nome:titulo}]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
 expect(erros).toEqual([]);
});
