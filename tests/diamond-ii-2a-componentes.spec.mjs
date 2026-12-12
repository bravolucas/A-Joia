import {test,expect} from '@playwright/test';
const base='http://127.0.0.1:4174/A-Joia/tests/fixtures/diamond-ii-2a.html';
const casos=[
 ['vestiario','r04-vestiario-prejogo','.liga-duelo[data-cenario-prejogo="vestiario"]',true],
 ['medico','r12-departamento-medico','.ct-medico-historia>header',true],
 ['tatica','r20-reuniao-tatica','.f4-editor .dx-cenario-inline img',false],
 ['derrota','r26-derrota-eliminacao','.liga-corpo .dx-cenario-inline img',false],
 ['titulo','r27-conquista-titulo','.ft-resultado .dx-cenario-celebracao img',false],
 ['renovacao','r30-renovacao-contrato','.ge-proposta .dx-cenario-inline img',false],
];
for(const width of [390,1366])for(const [cena,id,seletor,fundo] of casos)test('Diamond II '+cena+' '+width,async({page},info)=>{
 test.setTimeout(90000);const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.setViewportSize({width,height:900});await page.goto(base+'?cena='+cena);
 if(cena==='renovacao')await page.getByRole('button',{name:/^Renovar /}).first().click();
 const el=page.locator(seletor);await expect(el).toHaveCount(1);await el.scrollIntoViewIfNeeded();await expect(el).toBeVisible();const w=width===390?'768':'1280';
 if(fundo){const bg=await el.evaluate(e=>getComputedStyle(e).backgroundImage);expect(bg).toContain(id+'-'+w);const src=bg.match(/url\(["']?([^"')]+)["']?\)/)?.[1];expect(src).toBeTruthy();await el.evaluate(async(_,src)=>{const im=new Image();im.src=src;await im.decode()},src)}
 else{await expect.poll(()=>el.evaluate(e=>e.complete&&e.naturalWidth>0?e.currentSrc:'')).toContain(id+'-'+w);await el.evaluate(e=>e.decode())}
 await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 await page.screenshot({path:info.outputPath(cena+'-'+width+'-contexto.png'),animations:'disabled'});
 await el.screenshot({path:info.outputPath(cena+'-'+width+'-imagem.png'),animations:'disabled'});
 expect(erros).toEqual([]);
});
for(const [cena,id,seletor,fundo] of casos)test('Diamond II desativado '+cena,async({page})=>{
 await page.goto(base+'?cena='+cena+'&piloto=0');
 if(cena==='renovacao')await page.getByRole('button',{name:/^Renovar /}).first().click();
 if(fundo&&cena==='medico'){const el=page.locator(seletor);await expect(el).toBeVisible();expect(await el.evaluate(e=>getComputedStyle(e).backgroundImage)).not.toContain(id)}
 else await expect(page.locator(seletor)).toHaveCount(0);
});
