import {test,expect} from '@playwright/test';
import {criarJogador,sortearEvento} from '../src/jogador/rapido.js';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
const base='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
function jogador(){
 const c=criarJogador({nome:'Lucas Bravo',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,ritmo:'normal',codigo:'DECISAO-SIG'});
 c.flags.baseEscolhida=true;c.clubeNome='Santos';c.primeiroClube='Santos';c.idade=24;c.ano=2034;c.desafioAno=c.ano;c.flags.impasseAno=c.ano;c.torcida.Santos=60;
 c.contrato={clube:'Santos',anos:3,restantes:3,salario:1000,multa:30000};return c;
}
async function abrir(page,c,evento,width,height){
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base);
 await instalarSave(page,{v:1,etapa:'evento',c,auto:false,evento});await page.reload();await page.getByRole('button',{name:/Continuar · Lucas Bravo/}).click();
 await page.locator('.rp-evento').waitFor();
}
async function capturar(page,el,nome){
 await el.evaluate(e=>window.scrollBy({top:e.getBoundingClientRect().top-184,behavior:'instant'}));await page.screenshot({path:'/mnt/data/'+nome+'.png',animations:'disabled'});
}
for(const [width,height] of [[1440,1000],[390,844],[320,640]])test('decisões mostram efeitos existentes e preservam save '+width,async({page})=>{
 const c=jogador(),evento=sortearEvento(c,{somente:'novoTecnico'});expect(evento.id).toBe('novoTecnico');await abrir(page,c,evento,width,height);
 const painel=page.locator('.rp-evento');
 if(process.env.DECISAO_BEFORE){if(width!==320)await capturar(page,painel,'A_JOIA_decisao_antes_'+width);return;}
 await expect(painel).toHaveClass(/eds-signature/);await expect(painel).toContainText(evento.titulo);
 const antes=await lerSave(page);
 for(const o of evento.opcoes){const botao=painel.getByRole('button',{name:new RegExp(o.label)});await expect(botao).toBeVisible();await expect(botao).toContainText(o.dica);}
 expect(await painel.evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const deck=painel.locator('.eds-options--deck');
 await expect(deck).toBeVisible();
 expect(await deck.evaluate(e=>getComputedStyle(e).display)).toBe(width>=900?'grid':'flex');
 const escolha=painel.getByRole('button',{name:/Aceitar a nova função/});
 expect(await escolha.evaluate(e=>parseFloat(getComputedStyle(e).borderRadius))).toBeGreaterThan(12);
 if(width>=900){
  const pos=await deck.locator('button[data-risco]').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().top));
  expect(new Set(pos.map(Math.round)).size).toBe(1);
 }
 if(process.env.DECISAO_CAPTURE&&width!==320)await capturar(page,painel,'A_JOIA_decisao_moderno_'+width);
 await page.keyboard.press('Tab');
 await escolha.focus();
 await expect(escolha.locator('.eds-escolher b')).toHaveCSS('background-color','rgb(155, 222, 255)');
 await painel.getByRole('button',{name:/Aceitar a nova função/}).focus();expect((await lerSave(page)).c).toEqual(antes.c);
 await painel.getByRole('button',{name:/Aceitar a nova função/}).click();
 const depois=await lerSave(page);expect(depois.c).not.toEqual(antes.c);
});
test('probabilidades reais de decisão permanecem visíveis',async({page})=>{
 const c=jogador(),evento=sortearEvento(c,{somente:'academia'});expect(evento.id).toBe('academia');await abrir(page,c,evento,1440,1000);
 const painel=page.locator('.rp-evento'),op=evento.opcoes.find(o=>o.chances);
 const botao=painel.getByRole('button',{name:new RegExp(op.label)});
 for(const x of op.chances)await expect(botao).toContainText(Math.round(x.p*100)+'%');
 if(process.env.DECISAO_CAPTURE)await capturar(page,painel,'A_JOIA_decisao_moderno_risco');
});
