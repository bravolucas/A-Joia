// Auditoria de experiência pública; nenhuma alteração do jogo.
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
const pasta='docs/auditoria-copero';
await mkdir(pasta,{recursive:true});
const browser=await chromium.launch({headless:true});
const resultados=[];
for(const [nome,url] of [['copero','https://copero.com.ar/juegos/simulador-carrera'],['ajoia','https://bravolucas.github.io/A-Joia/']]){
 for(const width of [390,1366]){
  const page=await browser.newPage({viewport:{width,height:850},locale:nome==='copero'?'es-AR':'pt-BR'});
  const r={nome,url,width,erros:[]};
  page.on('pageerror',e=>r.erros.push(e.message));
  try{
   const resposta=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
   r.status=resposta?.status();r.finalUrl=page.url();
   await page.waitForLoadState('networkidle',{timeout:15000}).catch(()=>{});
   await page.waitForTimeout(1500);
   r.titulo=await page.title();
   r.texto=(await page.locator('body').innerText()).slice(0,12000);
   r.controles=await page.locator('button,input,select,[role=button]').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0).slice(0,100).map(e=>({tag:e.tagName,texto:(e.innerText||e.getAttribute('aria-label')||e.getAttribute('placeholder')||'').trim().slice(0,200),tipo:e.getAttribute('type'),nome:e.getAttribute('name'),disabled:e.disabled||false})));
   await page.screenshot({path:pasta+'/'+nome+'-'+width+'.jpg',type:'jpeg',quality:85,fullPage:false});
  }catch(e){r.erro=String(e);}
  resultados.push(r);
  await page.close();
 }
}
await browser.close();
await writeFile(pasta+'/observacoes.json',JSON.stringify(resultados,null,2));
console.log(JSON.stringify(resultados,null,2));
