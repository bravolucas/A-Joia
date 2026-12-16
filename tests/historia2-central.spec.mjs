import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {criarJogador} from '../src/jogador/rapido.js';
const url='http://127.0.0.1:4173/A-Joia/';
function jogador(){
 const c=criarJogador({nome:'Auditoria H16',nac:'BRA',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'H16-BROWSER'});
 c.museuId='audit-h16-browser';c.clubeNome='Ponte Preta';c.primeiroClube='Ponte Preta';c.flags.baseEscolhida=true;c.desafioAno=c.ano;
 return c;
}
for(const width of [360,390,768,1024,1366,1920])test(`H16 central, navegação e save legado em ${width}px`,async({page},info)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url+'?historia2=preview');
 await instalarSave(page,{v:1,etapa:'evento',c:jogador(),auto:false});
 await page.reload();await page.getByRole('button',{name:/Continuar · Auditoria H16/}).click();
 const central=page.getByRole('region',{name:'Central do jogador História 2.0'});
 await expect(central).toBeVisible();
 const antes=await lerSave(page);
 for(const nome of ['Visão geral','Agenda','Mensagens','Diário','Imprensa','Relações','Seleção','Finanças','Histórico']){
  await central.getByRole('button',{name:nome,exact:nome!=='Mensagens'}).click();
  await expect(central.getByRole('button',{name:nome,exact:nome!=='Mensagens'})).toHaveAttribute('aria-pressed','true');
  const largura=await central.evaluate(el=>({scroll:el.scrollWidth,client:el.clientWidth}));expect(largura.scroll).toBeLessThanOrEqual(largura.client+2);
  await central.screenshot({path:info.outputPath('central-'+nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s/g,'-')+'.png')});
 }
 const depois=await lerSave(page);expect(depois.c.museuId).toBe(antes.c.museuId);expect(depois.c.temporadas).toEqual(antes.c.temporadas);
 expect(depois.c.historia2).toBeUndefined();expect(erros).toEqual([]);
 await page.goto(url);await page.getByRole('button',{name:/Continuar · Auditoria H16/}).click();
 await expect(central).toHaveCount(0);
 expect((await lerSave(page)).c.museuId).toBe(antes.c.museuId);
});
