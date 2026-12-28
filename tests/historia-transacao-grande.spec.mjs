import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
const URL='http://127.0.0.1:4173/A-Joia/',CHAVE='ajoia_treinador_v1',ARQ=CHAVE+'::c.tecnico.universo';
let bundle;
test.beforeAll(async()=>{bundle=(await build({entryPoints:['src/simulacao/armazenamentoMundo.js'],bundle:true,write:false,platform:'browser',format:'iife',globalName:'__grande',logLevel:'silent'})).outputFiles[0].text;});
test('Blob grande: falha do principal desfaz arquivo anterior, recarga e nova tentativa preservam o conteúdo',async({page})=>{
 test.setTimeout(180000);
 await page.route('**/grande-auditoria.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Transação grande</title>'}));
 await page.goto(URL+'grande-auditoria.html');await page.addScriptTag({content:bundle});
 const r=await page.evaluate(async({CHAVE,ARQ})=>{
  const a=window.__grande;await a.prepararArmazenamento();
  // 24 MiB de entropia sintética, codificados em base64; o gzip resultante
  // ultrapassa 16 MiB e percorre efetivamente o caminho Blob no Chromium.
  const partes=[];for(let i=0;i<512;i++){const bytes=crypto.getRandomValues(new Uint8Array(49152));let str='';for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192));partes.push(btoa(str));}
  const historico=partes.join('');
  const base={etapa:'tecnico',c:{nome:'Teste Blob',codigo:'BLOB-1',tecnico:{modalidade:'historia',motorTecnicoVersao:2,origem:'treinador-independente',fase:'calendario',ano:2070,universo:{versao:1,anos:[2069],edicoes:[],historico}}}};
  const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
  const hash=await digest(historico);await a.gravarPersistente(CHAVE,base).pendente;
  const db=await new Promise((ok,no)=>{const req=indexedDB.open('ajoia-carreiras',1);req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error);});
  const get=k=>new Promise((ok,no)=>{const r=db.transaction('saves').objectStore('saves').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  const arq=await get(ARQ),blob=arq.dados instanceof Blob,bytes=arq.dados.size??arq.dados.byteLength;
  const novo=structuredClone(base);novo.c.tecnico.ano=2071;novo.c.tecnico.universo.historico=historico+'-novo';
  const put=IDBObjectStore.prototype.put,transaction=IDBDatabase.prototype.transaction;let falha=null,eventos=0,ordem=[],abortou=false;
  // Registra antes do onabort da aplicação: callbacks de listeners diferentes
  // podem ser separados por microtasks, inclusive a retomada do await.
  IDBDatabase.prototype.transaction=function(...args){const tx=transaction.apply(this,args);if(args[1]==='readwrite')tx.addEventListener('abort',()=>{abortou=true;});return tx;};
  window.addEventListener('ajoia-salvamento',e=>{if(e.detail.chave===CHAVE&&e.detail.erro)eventos++;});
  IDBObjectStore.prototype.put=function(v,k){
   ordem.push(String(k));
   if(k===CHAVE){throw new DOMException('Falha no segundo request','QuotaExceededError');}
   return put.call(this,v,k);
  };
  try{await a.gravarPersistente(CHAVE,novo).pendente;}catch(e){falha=e.message;}finally{IDBObjectStore.prototype.put=put;IDBDatabase.prototype.transaction=transaction;}
  const rollbackConfirmado=abortou,cacheAno=a.consultarPersistente(CHAVE).c.tecnico.ano;
  await a.prepararArmazenamento();const antes=a.consultarPersistente(CHAVE).c.tecnico;
  const preservado=antes.ano===2070&&(await digest(antes.universo.historico))===hash;
  const ok=await a.gravarPersistente(CHAVE,novo).pendente;db.close();
  return {blob,bytes,ordem,falha,eventos,rollbackConfirmado,cacheAno,preservado,ok,hashNovo:await digest(novo.c.tecnico.universo.historico)};
 },{CHAVE,ARQ});
 expect(r.blob).toBe(true);expect(r.bytes).toBeGreaterThanOrEqual(16*1024*1024);
 expect(r.ordem).toEqual([ARQ,CHAVE]);expect(r.falha).toContain('Suas carreiras salvas foram preservadas');expect(r.eventos).toBe(1);expect(r.rollbackConfirmado).toBe(true);expect(r.cacheAno).toBe(2070);expect(r.preservado).toBe(true);expect(r.ok).toBe(true);
 await page.reload();await page.addScriptTag({content:bundle});
 const final=await page.evaluate(async CHAVE=>{const a=window.__grande;await a.prepararArmazenamento();const t=a.consultarPersistente(CHAVE).c.tecnico;return {ano:t.ano,hash:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t.universo.historico))),x=>x.toString(16).padStart(2,'0')).join('')};},CHAVE);
 expect(final).toEqual({ano:2071,hash:r.hashNovo});
});
