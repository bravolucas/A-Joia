import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
import {resolve} from 'node:path';
let bundle;const url='http://127.0.0.1:4173/A-Joia/',chave='ajoia_auditoria_gzip_v2';
test.setTimeout(90000);
test.beforeAll(async()=>{bundle=(await build({entryPoints:[resolve('src/simulacao/armazenamentoMundo.js')],bundle:true,write:false,platform:'browser',format:'iife',globalName:'__saveGzip'})).outputFiles[0].text;});
async function preparar(page){await page.addScriptTag({content:bundle});await page.evaluate(()=>window.__saveGzip.prepararArmazenamento());}
test('História v2 compacta arquivo uma vez, recarrega em desktop/mobile e preserva transação anterior',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(url);await preparar(page);
 const inicial=await page.evaluate(async chave=>{
  const api=window.__saveGzip,u={versao:1,anos:[2026],atletas:Object.fromEntries(Array.from({length:5000},(_,i)=>['a'+i,{id:i,nome:'Atleta João '+i,historico:[[2026,'São Paulo',38,5,4,0,0,[],null,0,[]]]}])),edicoes:[]};
  const s={c:{ano:2027,mundo:{jogadores:[{id:1}]},tecnico:{motorTecnicoVersao:2,universo:u}}};
  const hash=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(v))))).join(',');
  const assinatura=await hash(u);await api.gravarPersistente(chave,s).pendente;
  const put=IDBObjectStore.prototype.put;let novasGravacoes=0;
  IDBObjectStore.prototype.put=function(...args){if(String(args[1]).includes('::'))novasGravacoes++;return put.apply(this,args);};
  try{s.c.ano++;await api.gravarPersistente(chave,s).pendente;}finally{IDBObjectStore.prototype.put=put;}
  const db=await new Promise((ok,erro)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error);});
  const reg=await new Promise((ok,erro)=>{const r=db.transaction('saves').objectStore('saves').get(chave+'::c.tecnico.universo');r.onsuccess=()=>ok(r.result);r.onerror=()=>erro(r.error);});db.close();
  return {assinatura,formato:reg.formatoArquivo,bytes:reg.dados.byteLength,original:reg.bytesOriginais,novasGravacoes};
 },chave);
 expect(inicial.formato).toBe('ajoia-universo-gzip-v1');expect(inicial.bytes).toBeLessThan(inicial.original*.5);expect(inicial.novasGravacoes).toBe(0);
 await page.reload();await page.setViewportSize({width:1366,height:900});await preparar(page);
 const recarga=await page.evaluate(async chave=>{
  const api=window.__saveGzip,s=api.lerPersistente(chave);
  const hash=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(v))))).join(',');
  const assinatura=await hash(s.c.tecnico.universo),put=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(...args){if(args[1]===chave)throw new DOMException('Cota controlada','QuotaExceededError');return put.apply(this,args);};
  let rejeitou=false;try{const n={...s,c:{...s.c,ano:9999,tecnico:{...s.c.tecnico,universo:{...s.c.tecnico.universo,anos:[2026,2027]}}}};await api.gravarPersistente(chave,n).pendente;}catch{rejeitou=true;}finally{IDBObjectStore.prototype.put=put;}
  return {assinatura,rejeitou,ano:api.lerPersistente(chave).c.ano,anos:api.lerPersistente(chave).c.tecnico.universo.anos};
 },chave);
 expect(recarga).toEqual({assinatura:inicial.assinatura,rejeitou:true,ano:2028,anos:[2026]});
 await page.reload();await preparar(page);expect(await page.evaluate(k=>window.__saveGzip.lerPersistente(k).c.tecnico.universo.anos,chave)).toEqual([2026]);
 console.log(JSON.stringify({arquivoOriginal:inicial.original,arquivoCompactado:inicial.bytes,recargaDesktopMobile:true}));
});
