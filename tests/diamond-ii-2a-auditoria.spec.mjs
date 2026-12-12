import {test,expect} from '@playwright/test';
import {instalarSave} from './helpers/save-browser.mjs';
import {criarJogador,VERSAO_RAPIDO} from '../src/jogador/rapido.js';
import {iniciarCarreiraTecnicoDireta,iniciarNoClubeIdolo,prepararElencoTecnico} from '../src/treinador/tecnico.js';
import {SAVE_TREINADOR} from '../src/simulacao/chavesCarreira.js';
const URL=process.env.AJOIA_PREVIEW_URL||'http://127.0.0.1:4173/A-Joia/';
const novos=/\/r(?:04|05|12|20|23|24|26|27|30)-[^/]+\.webp$/;
for(const width of [390,1366]){
 test('Diamond II — carreira real, apresentação, imprensa e base '+width,async({page},info)=>{
  test.setTimeout(180000);
  const nome='Auditoria Diamond II',base=criarJogador({nome,nac:'BRA',posicao:'MC',ritmo:'intenso',codigo:'DIAMOND-II'});
  let c=iniciarCarreiraTecnicoDireta({...base,idade:40,paisInicioTecnico:'Brasil',clubeNome:null,primeiroClube:null,torcida:{},jornada:undefined,rival:null},'equilibrado');
  c={...c,tecnico:{...c.tecnico,motorTecnicoVersao:2}};
  const o=c.tecnico.opcoesInicio?.[0];if(o)c=iniciarNoClubeIdolo(c,o.clube);
  c=prepararElencoTecnico(c);expect(c.tecnico.modalidade).toBe('historia');
  const erros=[];page.on('pageerror',e=>erros.push(e.message));
  await page.setViewportSize({width,height:900});
  await page.goto(URL+'?visualDiamond=1');
  await instalarSave(page,{v:VERSAO_RAPIDO,etapa:'tecnico',c},SAVE_TREINADOR);
  await page.reload();
  await page.getByRole('button',{name:/Continuar.*Auditoria Diamond II|Modo Treinador.*Auditoria Diamond II/}).click();
  const nav=page.getByRole('navigation',{name:'Áreas do treinador'});await expect(nav).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-diamond-preview','1');
  const w=width===390?768:1280;
  async function captura(el,id,background=false){
   await expect(el).toHaveCount(1);await el.scrollIntoViewIfNeeded();await expect(el).toBeVisible();
   if(background){
    const bg=await el.evaluate(e=>getComputedStyle(e).backgroundImage);
    expect(bg).toContain(id+'-'+w+'-');
    const src=bg.match(/url\(["']?([^"')]+)["']?\)/)?.[1];expect(src).toBeTruthy();
    await el.evaluate(async(_,src)=>{const im=new Image();im.src=src;await im.decode();},src);
   }else{
    await expect.poll(()=>el.evaluate(e=>e.complete&&e.naturalWidth>0?e.currentSrc:'')).toContain(id+'-'+w+'-');
    await el.evaluate(e=>e.decode());
   }
   await page.evaluate(()=>document.fonts.ready);
   await el.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+2);
   await page.screenshot({path:info.outputPath(id+'-'+width+'-contexto.png'),animations:'disabled'});
   await el.screenshot({path:info.outputPath(id+'-'+width+'-imagem.png'),animations:'disabled'});
  }
  await nav.getByRole('button',{name:'Visão geral',exact:true}).click();
  await captura(page.locator('.ct-board .dx-cenario-inline img'),'r24-apresentacao-treinador');
  await nav.getByRole('button',{name:'Clube',exact:true}).click();
  await captura(page.locator('.dx-imprensa>.ctm-panel-heading'),'r05-sala-imprensa',true);
  await expect(page.getByRole('region',{name:'Categoria de base'})).toBeVisible();
  await captura(page.locator('.dx-academia-cenario img'),'r23-categorias-base');
  expect(erros).toEqual([]);
 });
 test('Diamond II — abertura sem requisições antecipadas '+width,async({browser})=>{
  for(const suffix of ['', '?visualDiamond=1']){
   const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
   try{const p=await ctx.newPage(),pedidos=[];p.on('request',r=>{if(novos.test(new globalThis.URL(r.url()).pathname))pedidos.push(r.url())});
    await p.goto(URL+suffix);await expect(p.locator('.menu-grade')).toBeVisible();await p.waitForLoadState('networkidle');expect(pedidos).toEqual([]);
    if(suffix)await expect(p.locator('html')).toHaveAttribute('data-diamond-preview','1');else await expect(p.locator('html')).not.toHaveAttribute('data-diamond-preview','1');
   }finally{await ctx.close()}
  }
 });
}
