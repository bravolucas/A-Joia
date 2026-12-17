import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
const URL='http://127.0.0.1:4173/A-Joia/',CHAVE='ajoia_rapido_v1',OUTRO='ajoia_treinador_v1',ORFAO='ajoia_save_1';
const valor={etapa:'tecnico',c:{tecnico:{modalidade:'historia',motorTecnicoVersao:2,ano:2056,universo:{versao:1,anos:Array.from({length:30},(_,i)=>2026+i),edicoes:[]}}}};
let bundle;
test.beforeAll(async()=>{bundle=(await build({entryPoints:['src/simulacao/armazenamentoMundo.js'],bundle:true,write:false,platform:'browser',format:'iife',globalName:'__recuperacao',logLevel:'silent'})).outputFiles[0].text;});
async function iniciar(page){
 await page.route('**/teste-recuperacao.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Recuperação</title>'}));
 await page.goto(URL+'teste-recuperacao.html');await page.addScriptTag({content:bundle});await page.evaluate(()=>window.__recuperacao.prepararArmazenamento());
}
test('save corrompido não impede exportar outro slot e registro órfão; nenhuma alteração automática',async({page})=>{
 await page.setViewportSize({width:390,height:844});await iniciar(page);
 await page.evaluate(async({valor,CHAVE,OUTRO,ORFAO})=>{
  const api=window.__recuperacao;
  for(const chave of [CHAVE,OUTRO,ORFAO])await api.gravarPersistente(chave,valor).pendente;
  localStorage.removeItem(ORFAO);
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  await new Promise((ok,no)=>{const tx=db.transaction('saves','readwrite');tx.objectStore('saves').delete(CHAVE+'::c.tecnico.universo');tx.oncomplete=ok;tx.onerror=()=>no(tx.error);});db.close();
 },{valor,CHAVE,OUTRO,ORFAO});
 await page.goto(URL);
 await expect(page.getByRole('heading',{name:'Recuperação de carreiras'})).toBeVisible();
 await expect(page.getByText('Arquivo histórico ausente, inválido ou associado a outro save.')).toBeVisible();
 const sec=page.getByRole('region',{name:'Diagnóstico de saves'});
 await expect(sec.getByRole('heading',{name:'Treinador',exact:true})).toBeVisible();
 const downloads=sec.getByRole('button',{name:'Exportar cópia do banco'});await expect(downloads).toHaveCount(2);
 const [download]=await Promise.all([page.waitForEvent('download'),downloads.first().click()]);
 expect(JSON.parse(await readFile(await download.path(),'utf8'))).toEqual(valor);
 expect(await page.evaluate(({CHAVE,OUTRO,ORFAO})=>[localStorage.getItem(CHAVE),localStorage.getItem(OUTRO),localStorage.getItem(ORFAO)],{CHAVE,OUTRO,ORFAO})).toEqual(['{"arquivoMundo":1}','{"arquivoMundo":1}',null]);
});
test('marcador de outro slot é rejeitado e confirmação não regrava marcador idêntico',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({valor,CHAVE,OUTRO})=>{
  const a=window.__recuperacao;await a.gravarPersistente(CHAVE,valor).pendente;await a.gravarPersistente(OUTRO,valor).pendente;
  const set=Storage.prototype.setItem;let confirmou;
  Storage.prototype.setItem=function(k,v){if(k===CHAVE)throw Error('marcador não deveria ser regravado');return set.call(this,k,v);};
  try{confirmou=await a.gravarPersistente(CHAVE,{...valor,teste:1}).pendente;}finally{Storage.prototype.setItem=set;}
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  await new Promise((ok,no)=>{const tx=db.transaction('saves','readwrite'),loja=tx.objectStore('saves');const g=loja.get(CHAVE);g.onsuccess=()=>{const x=g.result;x.c.tecnico.universo.arquivoSeparado=OUTRO+'::c.tecnico.universo';loja.put(x,CHAVE);};tx.oncomplete=ok;tx.onerror=()=>no(tx.error);});db.close();
  let erro;try{await a.prepararArmazenamento();}catch(e){erro=e.message;}
  return {confirmou,erro,diagnostico:a.diagnosticarRecuperacao(),outro:a.snapshotRecuperacao(OUTRO,'indexeddb')};
 },{valor,CHAVE,OUTRO});
 expect(r.confirmou).toBe(true);expect(r.erro).toContain('preservados');expect(r.diagnostico.find(x=>x.chave===CHAVE).fontes).toEqual([]);expect(r.outro).toEqual(valor);
});
