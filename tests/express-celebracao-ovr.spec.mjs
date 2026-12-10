import {test,expect} from '@playwright/test';
import {instalarSave,lerSave} from './helpers/save-browser.mjs';
import {SAVE_EXPRESS_ANUAL} from '../src/simulacao/chavesCarreira.js';
import {criarCarreiraExpress,avancarCarreiraExpress} from '../src/jogador/express/carreira.js';
import {CLUBES,LIGAS,POSICOES,NACIONALIDADES,CONFEDERACAO_POR_NACAO} from '../src/dados/data.js';
import {dispensarCelebracaoExpress} from './helpers/celebracao-express.mjs';
const cat={clubes:CLUBES,ligas:LIGAS,posicoes:POSICOES,anoInicio:2026,selecoes:NACIONALIDADES.map(n=>({nome:n.label,nac:n.id,forca:n.forcaSelecao,confederacao:CONFEDERACAO_POR_NACAO[n.id]||'UEFA'}))};
const url='http://127.0.0.1:4173/A-Joia/';
const criar=(codigo,idade=16)=>criarCarreiraExpress({codigo,nome:'Atleta Celebração',nac:'ARG',posicao:'LD',fluxoDireto:true,numero:23},cat);
function cenario(sinal){
 for(let i=0;i<100;i++){
  const base=criar('ovr-visual-'+sinal+'-'+i);
  const clube=base.ofertas[0].clube;
  const inicial=sinal>0?base:{...base,ano:2045,perfil:{...base.perfil,idade:35,ovr:85,pico:85,potencial:95}};
  const resultado=avancarCarreiraExpress(inicial,{tipo:'clube-e-simular',clube},cat),c=resultado.temporadas.at(-1);
  if(c&&Math.sign(c.ovrDepois-c.ovrAntes)===sinal)return {inicial,clube,c};
 }
 throw Error('Não foi encontrado cenário determinístico '+sinal);
}
async function iniciar(page,inicial,clube){
 await page.goto(url);await instalarSave(page,inicial,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta Celebração/}).click();
 await page.locator('.ex-oferta').filter({hasText:clube}).first().click();
 await expect(page.locator('.ex-v6-resumo-col h1')).toBeVisible({timeout:30000});
}
for(const width of [320,390,1366])test('Celebração central, múltiplos títulos, sem desaparecer em '+width+'px',async({page},info)=>{
 test.setTimeout(60000);
 await page.setViewportSize({width,height:width===320?568:850});
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 const inicial=criar('validacao-independente-v3-2'),clube=inicial.ofertas[2].clube;
 const r=avancarCarreiraExpress(inicial,{tipo:'clube-e-simular',clube},cat),c=r.temporadas.at(-1);
 expect(c.titulos.length).toBeGreaterThanOrEqual(2);
 await iniciar(page,inicial,clube);
 const dialog=page.locator('dialog.ex-aviso-titulo[open]');
 await expect(dialog).toBeVisible();await expect(dialog.getByRole('heading')).toHaveText('CAMPEÃO!');
 await expect(dialog).toContainText(c.titulos[0].nome);
 await expect(dialog.locator('[data-origem-taca]')).toHaveCount(1);
 // A posição e a largura devem ser aferidas juntas, depois da animação.
 // O centro não se desloca durante o scale(), mas a largura muda.
 await expect.poll(async()=>dialog.evaluate(el=>{
  const b=el.getBoundingClientRect();
  return el.getAnimations().every(a=>a.playState!=='running')
   &&Math.abs(b.x+b.width/2-window.innerWidth/2)<2
   &&Math.abs(b.y+b.height/2-window.innerHeight/2)<2
   &&b.width>=Math.min(window.innerWidth-30,400)
   &&b.left>=0&&b.right<=window.innerWidth&&b.top>=0&&b.bottom<=window.innerHeight;
 }),{timeout:10000}).toBe(true);
 await page.waitForTimeout(5500);await expect(dialog).toBeVisible();
 await info.attach('celebracao-'+width,{body:await dialog.screenshot({animations:'disabled'}),contentType:'image/png'});
 await dialog.getByRole('button',{name:'Próxima conquista'}).click();await expect(dialog).toContainText(c.titulos[1].nome);
 const fechar=dialog.getByRole('button',{name:'Fechar celebração',exact:true});
 // Confirmar que o X recebe eventos reais mesmo quando o novo troféu está animado.
 await expect.poll(()=>fechar.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),{timeout:5000}).toBe(true);
 await fechar.click({timeout:5000});
 await expect(dialog).toHaveCount(0);await expect(page.getByRole('heading',{name:'Resumo da temporada'})).toBeVisible();
 expect((await lerSave(page,SAVE_EXPRESS_ANUAL)).temporadas).toHaveLength(1);
 await page.reload();await page.getByRole('button',{name:/Modo Express.*Atleta Celebração/}).click();await expect(dialog).toHaveCount(0);
 expect(erros).toEqual([]);
 // Repetir a carreira e fechar pelo botão principal após a última conquista.
 await instalarSave(page,inicial,SAVE_EXPRESS_ANUAL);await page.reload();
 await page.getByRole('button',{name:/Modo Express.*Atleta Celebração/}).click();
 await page.locator('.ex-oferta').filter({hasText:clube}).first().click();
 await expect(dialog).toBeVisible();
 await dialog.getByRole('button',{name:'Próxima conquista'}).click();
 await dialog.getByRole('button',{name:'Continuar carreira'}).click({timeout:5000});
 await expect(dialog).toHaveCount(0);
});
for(const sinal of [1,-1,0])for(const width of [390,1366])test('OVR '+sinal+' em '+width+'px',async({page},info)=>{
 await page.setViewportSize({width,height:850});
 const {inicial,clube,c}=cenario(sinal);
 await iniciar(page,inicial,clube);await dispensarCelebracaoExpress(page);
 const ovr=page.locator('.ex-ovr-resumo'),valor=ovr.locator('.ex-ovr-valor');
 await expect(ovr).toHaveAttribute('data-estado',sinal>0?'subiu':sinal<0?'caiu':'estavel');
 const cor=await valor.evaluate(el=>getComputedStyle(el).color);
 expect(cor).toBe(sinal>0?'rgb(117, 189, 255)':sinal<0?'rgb(255, 124, 132)':'rgb(227, 237, 248)');
 if(sinal){
  await expect(ovr).toHaveAttribute('data-animando','sim');
  const inicialVisivel=Number(await valor.getAttribute('data-valor'));expect(sinal>0?inicialVisivel<c.ovrDepois:inicialVisivel>c.ovrDepois).toBe(true);
 }
 await expect(valor).toHaveAttribute('data-valor',String(c.ovrDepois),{timeout:5000});
 await expect(ovr).toHaveAttribute('data-animando','nao');
 await info.attach('ovr-'+sinal+'-'+width,{body:await ovr.screenshot({animations:'disabled'}),contentType:'image/png'});
 await page.reload();await page.getByRole('button',{name:/Modo Express.*Atleta Celebração/}).click();await expect(ovr).toHaveAttribute('data-animando','nao');await expect(valor).toHaveAttribute('data-valor',String(c.ovrDepois));
});
test('OVR respeita movimento reduzido',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:850});
 const {inicial,clube,c}=cenario(1);await iniciar(page,inicial,clube);await dispensarCelebracaoExpress(page);
 const ovr=page.locator('.ex-ovr-resumo');await expect(ovr).toHaveAttribute('data-animando','nao');await expect(ovr.locator('.ex-ovr-valor')).toHaveAttribute('data-valor',String(c.ovrDepois));
});
