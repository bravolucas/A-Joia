import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {criarJogador} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnico} from '../src/treinador/tecnico.js';
import {prepararGestaoTecnico} from '../src/treinador/mercadoTecnico.js';
test.setTimeout(90000);
for(const width of [390,1366])test(`F15: toda área do Arquivo é legível e cabe em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:850});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 let c=criarJogador({nome:'Arquivo Legível',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'equilibrado',codigo:'ARQUIVO-F15'});
 c.aposentado=true;c.idade=42;c.ano=2030;c=iniciarCarreiraTecnico(c);
 c.tecnico={...c.tecnico,clube:'Avaí',liga:'serieB',elenco:65,clubeInicialEscolhido:true};c=prepararGestaoTecnico(c);
 await page.goto('http://127.0.0.1:4173/A-Joia/');await instalarSave(page,{v:1,etapa:'tecnico',c});await page.reload();
 await page.getByRole('button',{name:/Continuar · Arquivo Legível/}).click();
 await page.getByRole('button',{name:/^Competições/}).first().click();
 await page.getByRole('button',{name:/história do futebol/i}).first().click();
 const d=page.getByRole('dialog',{name:'História do futebol',exact:true});await expect(d).toBeVisible();
 const abas=d.locator('.hf-abas button');expect(await abas.count()).toBe(11);
 for(let i=0;i<11;i++){
  await abas.nth(i).click();await expect(abas.nth(i)).toHaveAttribute('aria-pressed','true');
  await expect.poll(()=>d.locator('.hf-corpo').evaluate(e=>e.innerText.trim().length)).toBeGreaterThan(20);
  const r=await d.evaluate(e=>{
   const corpo=e.querySelector('.hf-corpo'),pequenos=[],finos=[];
   for(const x of corpo.querySelectorAll('*')){
    if(!x.getBoundingClientRect().width)continue;const s=getComputedStyle(x);
    if([...x.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(s.fontSize)<11)pequenos.push(x.textContent.trim().slice(0,30)+' '+s.fontSize);
    if(/^H[23]$/.test(x.tagName)&&Number(s.fontWeight)<600)finos.push(x.textContent.slice(0,30));
   }
   return {pequenos,finos,sobra:corpo.scrollWidth-corpo.clientWidth};});
  expect(r,await abas.nth(i).innerText()).toEqual({pequenos:[],finos:[],sobra:0});
 }
 expect(erros).toEqual([]);
});
