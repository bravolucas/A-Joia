import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {test,expect} from '@playwright/test';
import {criarJogador} from '../src/jogador/rapido.js';
test.setTimeout(120000);
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('a-joia:pular-sorteios','1'));});
async function conferirPreJogoLiga(liga){await expect(liga).toBeVisible();await expect(liga.locator('.cce-opcoes button')).toHaveCount(3);}
for(const width of [390,1366])test(`Diamond: pré-jogo real do jogador em ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const c=criarJogador({nome:'Atleta do calendário',nac:'BRA',posicao:'ATA',personalidade:'ascensao',origem:'base',pe:'destro',numero:9,codigo:'CAL-ATLETA-UI'});c.clubeNome='Flamengo';c.flags.baseEscolhida=true;c.desafioAno=c.ano;
 await page.goto('http://127.0.0.1:4173/A-Joia/?visualDiamond=1');
 await instalarSave(page,{v:1,etapa:'evento',c,auto:false},'ajoia_rapido_v1');await page.reload();
 await page.getByRole('button',{name:/Continuar · Atleta do calendário/}).click();await page.locator('.tp-carta').first().click();
 const cal=page.getByRole('region',{name:'Calendário da temporada'});
 for(let i=0;i<40;i++){
  await page.waitForTimeout(500);const d=page.getByRole('dialog');
  if(await page.getByRole('dialog',{name:/Liga em jogo ·/}).count())break;
  if(await d.count()){const seguir=d.getByRole('button',{name:/Continuar campanha|Concluir campanha|Ir para jogo de volta|Continuar temporada/});if(await seguir.count())await seguir.click();else if(await d.locator('.cce-opcoes button').count())await d.locator('.cce-opcoes button').first().click();else await d.getByRole('button',{name:'Fechar janela'}).click();continue;}
  if(await cal.getByRole('button',{name:'Retomar partida',exact:true}).count()){await cal.getByRole('button',{name:'Retomar partida',exact:true}).click();break;}
  await cal.getByRole('button',{name:/Pular próxima partida/}).click();
 }
 const liga=page.getByRole('dialog',{name:/Liga em jogo ·/});await conferirPreJogoLiga(liga);

 await expect(page.locator('html')).toHaveAttribute('data-diamond-preview','1');
 const duelo=liga.locator('.liga-duelo[data-cenario-estadio="ilustrativo"]');
 await expect(duelo).toBeVisible();
 const fundo=await duelo.evaluate(el=>getComputedStyle(el).backgroundImage);
 expect(fundo).toContain('r10-estadio-grande-'+(width===390?'768':'1280')+'-');
 const url=fundo.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
 expect(url).toBeTruthy();
 await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));},url);
 await page.screenshot({path:'test-results/diamond-prejogo-carreira-'+width+'.png',animations:'disabled'});
 const antes=(await lerSave(page,'ajoia_rapido_v1')).card;
 await liga.getByRole('button',{name:/Buscar a vitória/}).click();
 await expect.poll(async()=>(await lerSave(page,'ajoia_rapido_v1')).card.ligaPropria.indice).toBe(antes.ligaPropria.indice+1);
 expect(erros).toEqual([]);
});
