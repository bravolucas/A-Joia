import {test,expect} from '@playwright/test';
import {lerArquivo} from './helpers/arquivo-browser.mjs';
const url='http://127.0.0.1:4173/A-Joia/',K='ajoia_express_acervo_v1';
test.setTimeout(120000);
const carreira=(i,peso=0)=>({id:'c'+i,nome:'Atleta '+i,nac:'BRA',posicao:'ATA',encerrada:true,inicio:2027,fim:2050,temporadas:24,pico:80,clubes:['Santos'],totais:{jogos:900,gols:300,assist:90,defesas:0,cleanSheets:0},titulos:3,premios:1,cartas:[],...(peso?{nota:'z'.repeat(peso)}:{})});
const semear=(page,lista)=>page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify({versao:1,carreiras:v})),[K,lista]);
const criar=async page=>{await page.getByRole('button',{name:/Modo Express/}).first().click();await page.locator('input[name=nome]').fill('Craque Novo');await page.getByRole('button',{name:'Ver ofertas da base'}).click();await page.locator('.pa-carta').first().click();await expect(page.locator('.pa-moldura[aria-busy=false] .pa-legado li')).toHaveCount(1,{timeout:20000});};
test('Hall antigo muda para o banco sem perder carreira e sai da área pequena',async({page})=>{
 await page.goto(url);const antigas=Array.from({length:40},(_,i)=>carreira(i));await semear(page,antigas);await page.reload();
 expect(JSON.parse(await lerArquivo(page,K)).carreiras).toEqual(antigas);expect(await page.evaluate(k=>localStorage.getItem(k),K)).toBeNull();
 await criar(page);await page.reload();const ids=JSON.parse(await lerArquivo(page,K)).carreiras.map(c=>c.id);expect(ids).toHaveLength(41);
});
test('Hall passa do antigo teto de 5 MB e aceita carreira nova',async({page})=>{
 await page.goto(url);
 // 3.000 carreiras com 4 mil caracteres cada: mais que o dobro do que a área pequena aguenta.
 await page.evaluate(async([k,base])=>{const db=await new Promise((ok,ruim)=>{const r=indexedDB.open('ajoia-arquivos',1);r.onupgradeneeded=()=>r.result.createObjectStore('registros');r.onsuccess=()=>ok(r.result);r.onerror=()=>ruim(r.error);});const v=JSON.stringify({versao:1,carreiras:Array.from({length:3000},(_,i)=>({...base,id:'c'+i}))});let coube=true;try{localStorage.setItem('zz',v);}catch{coube=false;}localStorage.removeItem('zz');if(coube)throw Error('O cenário não passou do teto antigo.');await new Promise((ok,ruim)=>{const t=db.transaction('registros','readwrite');t.objectStore('registros').put(v,k);t.oncomplete=ok;t.onerror=()=>ruim(t.error);});db.close();},[K,carreira(0,4000)]);
 await page.reload();await criar(page);await expect(page.getByRole('alert')).toHaveCount(0);
 await page.reload();expect(JSON.parse(await lerArquivo(page,K)).carreiras).toHaveLength(3001);
});
test('duas abas: a carreira de uma não apaga a da outra',async({page,context})=>{
 await page.goto(url);await semear(page,[carreira(1)]);await page.reload();
 const outra=await context.newPage();await outra.goto(url);
 await criar(page);const db=JSON.parse(await lerArquivo(page,K)).carreiras.length;expect(db).toBe(2);
 // A segunda aba abriu antes e não conhece a carreira nova; ao gravar, junta.
 await outra.getByRole('button',{name:/Modo Express/}).first().click();await outra.locator('input[name=nome]').fill('Da Outra Aba');await outra.getByRole('button',{name:'Ver ofertas da base'}).click();await outra.locator('.pa-carta').first().click();await expect(outra.locator('.pa-moldura[aria-busy=false] .pa-legado li')).toHaveCount(1,{timeout:20000});
 expect(JSON.parse(await lerArquivo(outra,K)).carreiras.map(c=>c.nome).sort()).toEqual(['Atleta 1','Craque Novo','Da Outra Aba']);
});
test('registro antigo ilegível não é apagado',async({page})=>{
 await page.goto(url);await page.evaluate(k=>localStorage.setItem(k,'{quebrado'),K);await page.reload();
 await expect(page.getByRole('button',{name:/Modo Express/}).first()).toBeVisible();expect(await page.evaluate(k=>localStorage.getItem(k),K)).toBe('{quebrado');
});
test('se o banco sumir depois da mudança, o jogo avisa em vez de mostrar Hall vazio',async({page})=>{
 await page.goto(url);await semear(page,[carreira(1)]);await page.reload();expect(JSON.parse(await lerArquivo(page,K)).carreiras).toHaveLength(1);
 await page.addInitScript(()=>{const abrir=IDBFactory.prototype.open;IDBFactory.prototype.open=function(nome,...a){if(nome==='ajoia-arquivos')throw new DOMException('teste','UnknownError');return abrir.call(this,nome,...a);};});
 await page.reload();await page.getByRole('button',{name:/Modo Express/}).first().click();await page.locator('input[name=nome]').fill('Craque Novo');await page.getByRole('button',{name:'Ver ofertas da base'}).click();
 await expect(page.getByText(/Carreira salva\. Não foi possível atualizar o acervo|Não foi possível abrir o Hall/)).toHaveCount(0);
 await page.locator('.pa-carta').first().click();await expect(page.getByText(/Não foi possível abrir o Hall e o museu/)).toBeVisible({timeout:20000});
});
test('recarregar no instante da gravação não perde a mudança',async({page})=>{
 await page.goto(url);await semear(page,[carreira(1)]);await page.reload();
 await criar(page);await page.evaluate(()=>{location.reload();});await expect(page.getByRole('button',{name:/Modo Express/}).first()).toBeVisible();
 expect(JSON.parse(await lerArquivo(page,K)).carreiras.map(c=>c.nome).sort()).toEqual(['Atleta 1','Craque Novo']);
});
