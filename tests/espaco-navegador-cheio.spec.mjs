import {test,expect} from '@playwright/test';
const url='http://127.0.0.1:4173/A-Joia/';
test.setTimeout(90000);
/** Enche a área pequena do navegador até não caber nem um registro curto. */
const encher=page=>page.evaluate(()=>{let n=1<<20,i=0,livre='';while(n>=64){try{localStorage.setItem('zz_cheio_'+i,'x'.repeat(n));i++;}catch{n>>=1;}}try{localStorage.setItem('zz_teste','y'.repeat(2000));livre='sobrou';localStorage.removeItem('zz_teste');}catch(e){livre=e.name;}return livre;});
const criar=async page=>{
 await page.getByRole('button',{name:/Modo Express/}).first().click();
 await page.locator('input[name=nome]').fill('Craque Novo');await page.getByRole('button',{name:'Ver ofertas da base'}).click();
};
const antigo={v:1,etapa:'temporada',c:{nome:'Veterano',codigo:'vet-1',nac:'BRA',posicao:'ATA',idade:30,temporadas:[],diario:Array.from({length:9000},(_,i)=>'Registro antigo da carreira número '+i+' com texto que ocupa espaço')}};
test('jogo novo com a área do navegador cheia: abre espaço, salva e preserva as carreiras antigas',async({page})=>{
 const erros=[];page.on('pageerror',e=>erros.push(e.message));
 await page.goto(url);await page.evaluate(a=>localStorage.setItem('ajoia_express_v1',JSON.stringify(a)),antigo);
 expect(await encher(page)).toBe('QuotaExceededError');await page.reload();
 await criar(page);await expect(page.locator('.pa-moldura .pa-carta').first()).toBeVisible({timeout:20000});
 await expect(page.getByRole('alert')).toHaveCount(0);await expect(page.getByText(/quota/i)).toHaveCount(0);
 const guardado=await page.evaluate(async()=>{const db=await new Promise((ok,ruim)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>ruim(r.error);});const v=await new Promise(ok=>{const g=db.transaction('saves').objectStore('saves').get('ajoia_express_v1');g.onsuccess=()=>ok(g.result);});db.close();return {marcador:localStorage.getItem('ajoia_express_v1'),v};});
 expect(guardado.marcador).toBe('{"arquivoMundo":1}');expect(guardado.v).toEqual(antigo);
 await page.locator('.pa-carta').first().click();await expect(page.locator('.pa-moldura[aria-busy=false]')).toBeVisible({timeout:20000});
 await page.reload();await page.getByRole('button',{name:/Modo Express/}).first().click();
 await expect(page.locator('.pa-moldura')).toBeVisible();await expect(page.locator('.pa-legado li')).toHaveCount(1);expect(erros).toEqual([]);
});
test('sem nada para mover, a carreira nova vai para o banco do navegador',async({page})=>{
 await page.goto(url);await encher(page);await page.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.startsWith('zz_')&&localStorage.getItem(k).length===64){localStorage.removeItem(k);break;}});
 await page.reload();await criar(page);await expect(page.locator('.pa-moldura .pa-carta').first()).toBeVisible({timeout:20000});
 expect(await page.evaluate(()=>localStorage.getItem('ajoia_express_anual_v1'))).toBe('{"arquivoMundo":1}');
 await page.reload();await page.getByRole('button',{name:/Modo Express/}).first().click();await expect(page.locator('.pa-moldura')).toBeVisible();
});
test('sem banco disponível, o aviso sai em português e nada é apagado',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{value:undefined,configurable:true}));
 await page.goto(url);await encher(page);const antes=await page.evaluate(()=>Object.keys(localStorage).sort());
 await page.reload();await criar(page);await expect(page.getByText(/O espaço que o navegador reserva para o jogo encheu/)).toBeVisible({timeout:20000});
 expect(await page.evaluate(()=>Object.keys(localStorage).sort())).toEqual(antes);
});
