import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo} from '../src/treinador/tecnico.js';
function carreira(){
 const base=criarJogador({nome:'Treinador Visual',nac:'BRA',posicao:'MC',ritmo:'intenso'});
 const c=iniciarCarreiraTecnicoDireta({...base,codigo:'qa-treinador-v6',idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null,museuId:'qa-treinador-v6'},'equilibrado');
 return iniciarNoClubeIdolo(c,c.tecnico.opcoesInicio[0].clube);
}
for(const width of [390,1366])test('Treinador anual '+width+'px',async({page},info)=>{
 test.setTimeout(180000);
 const c=carreira(),erros=[];
 page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:850});
 await page.goto('http://127.0.0.1:4173/A-Joia/');
 const entrar=()=>page.getByRole('button',{name:/Modo Treinador.*Treinador Visual/}).click();
 await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);
 await page.reload();await entrar();
 const anual=page.getByRole('region',{name:'Simulação anual do treinador'});
 await expect(anual).toBeVisible({timeout:30000});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:info.outputPath('pretemporada.png'),fullPage:true,animations:'disabled'});
 await anual.getByRole('button',{name:/Simular temporada completa/}).click();
 await expect.poll(async()=> (await lerSave(page,SAVE_TREINADOR))?.c?.tecnico?.temporadas?.length,{timeout:120000}).toBe(1);
 await page.reload();await entrar();
 await expect(page.getByRole('region',{name:'Resultados da última temporada'})).toBeVisible({timeout:30000});
 await expect(page.getByRole('region',{name:'Trajetória como treinador'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:info.outputPath('resumo.png'),fullPage:true,animations:'disabled'});
 expect((await lerSave(page,SAVE_TREINADOR)).c.tecnico.temporadas.length).toBe(1);
 expect(erros).toEqual([]);
});
