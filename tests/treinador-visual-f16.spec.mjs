import {test,expect} from '@playwright/test';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico,simularAnoCompletoTecnico} from '../src/treinador/tecnico.js';
import {instalarSave} from './helpers/save-browser.mjs';

function carreira(){
 const base=criarJogador({nome:'Visual Treinador',nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'F16-VISUAL'});
 let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
 c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
 const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);
 return simularAnoCompletoTecnico(prepararElencoTecnico(c));
}
let c;test.beforeAll(()=>{c=carreira();});

for(const width of [390,1366])test('Treinador: texto de pelo menos 10 px, respiro nas bordas e nada fora da tela '+width,async({page})=>{
 test.setTimeout(90000);
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'tecnico',c});await page.reload();
 await page.getByRole('button',{name:/Continuar · Visual Treinador/}).click();
 const areas=page.getByRole('navigation',{name:'Áreas do treinador'}).getByRole('button');
 await expect(areas).toHaveCount(9);
 // A temporada simulada pode abrir com a celebração de título, acesso ou queda.
 const fechar=page.getByRole('button',{name:'Fechar janela',exact:true});
 await page.waitForTimeout(1500);
 for(let k=0;k<4&&await fechar.count();k++){await fechar.last().click();await page.waitForTimeout(300);}
 await expect(fechar).toHaveCount(0);
 for(let i=0;i<9;i++){
  await areas.nth(i).click();await page.waitForTimeout(300);
  const nome=await areas.nth(i).innerText();
  const r=await page.evaluate(()=>{
   const miudo=[],colado=[];
   for(const x of document.querySelectorAll('.ct-manager *')){
    const n=[...x.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
    if(!n||!x.getBoundingClientRect().width)continue;
    if(parseFloat(getComputedStyle(x).fontSize)<10)miudo.push(n.textContent.trim().slice(0,30));
    const painel=x.closest('.ctm-panel');if(!painel)continue;
    const g=document.createRange();g.selectNodeContents(n);
    const d=g.getBoundingClientRect().left-painel.getBoundingClientRect().left;
    if(d>=0&&d<6)colado.push(n.textContent.trim().slice(0,30));
   }
   return {miudo:[...new Set(miudo)],colado:[...new Set(colado)],fora:document.documentElement.scrollWidth-innerWidth};
  });
  expect(r,nome).toEqual({miudo:[],colado:[],fora:0});
  if(i===3&&width<650){
   await page.getByRole('navigation',{name:'Áreas do calendário'}).getByRole('button',{name:'Resultados'}).click();
   const placar=page.getByRole('region',{name:'Partidas com resultado registrado'}).locator('.cx-jogo>b').first();
   await expect(placar).toBeVisible();
   const caixa=await placar.boundingBox();expect(caixa.x+caixa.width).toBeLessThan(width);
  }
 }
 expect(erros).toEqual([]);
});
