import {test,expect} from '@playwright/test';
const base='http://127.0.0.1:4174/A-Joia/tests/fixtures/diamond-auditoria.html';
const casos=[['imprensa','r07-apresentacao-contratacao'],['estadio','r10-estadio-grande'],['noite','r11-estadio-noite'],['serieC','r09-estadio-menor'],['brasileirao','r10-estadio-grande']];
for(const width of [390,1366]) for(const [cena,id] of casos){
 test('Diamond componente isolado '+cena+' '+width,async({page},info)=>{
  test.setTimeout(90000);
  const erros=[];page.on('pageerror',e=>erros.push(e.message));
  await page.setViewportSize({width,height:900});
  await page.goto(base+'?cena='+cena);
  const variante=width===390?'768':'1280';
  if(cena==='serieC'||cena==='brasileirao'){
   const duelo=page.locator('.liga-duelo[data-cenario-estadio="ilustrativo"]');
   await expect(duelo).toBeVisible();
   const fundo=await duelo.evaluate(el=>getComputedStyle(el).backgroundImage);
   expect(fundo).toContain(id+'-'+variante);
   const url=fundo.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
   expect(url).toBeTruthy();
   await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth)throw Error('Imagem sem dimensões');},url);
   await duelo.scrollIntoViewIfNeeded();
  }else{
   const img=page.locator('.dx-apresentacao-cenario img');
   await expect(img).toBeVisible();
   await expect.poll(()=>img.evaluate(i=>i.complete&&i.naturalWidth>0?i.currentSrc:'')).toContain(id+'-'+variante);
   await img.evaluate(el=>el.decode());
  }
  await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
  await page.screenshot({path:info.outputPath(cena+'-'+width+'.png'),animations:'disabled'});
  expect(erros).toEqual([]);
 });
}
