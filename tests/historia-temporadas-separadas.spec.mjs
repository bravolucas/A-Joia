// Temporadas encerradas do treinador ficam em registros próprios do IndexedDB e
// só são regravadas quando mudam; o estado lido continua idêntico.
import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
const URL='http://127.0.0.1:4173/A-Joia/',CHAVE='ajoia_treinador_v1';
let bundle;
test.beforeAll(async()=>{bundle=(await build({entryPoints:['src/simulacao/armazenamentoMundo.js'],bundle:true,write:false,platform:'browser',format:'iife',globalName:'__arm',logLevel:'silent'})).outputFiles[0].text;});
async function iniciar(page){
 await page.route('**/temporadas-auditoria.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Auditoria</title>'}));
 await page.goto(URL+'temporadas-auditoria.html');await page.addScriptTag({content:bundle});await page.evaluate(()=>window.__arm.prepararArmazenamento());
}
const temporadas=Array.from({length:5},(_,i)=>({ano:2026+i,confrontos:Array.from({length:50},(_,j)=>({adv:'C'+j,gols:[i,j%3]})),nota:i===0?NaN:7}));
const base={etapa:'tecnico',c:{nome:'Auditoria',codigo:'TEMPORADAS-1',tecnico:{modalidade:'historia',motorTecnicoVersao:2,origem:'treinador-independente',fase:'resultado',ano:2031,temporadas,universo:{versao:1,anos:[2026,2027,2028,2029,2030],edicoes:[],historico:'H'.repeat(1000)}}}};

test('grava temporadas antigas à parte, regrava só as alteradas e reabre igual',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({CHAVE,base})=>{
  const api=window.__arm;
  const put=IDBObjectStore.prototype.put,gravados=[];
  IDBObjectStore.prototype.put=function(v,k){gravados.push(String(k));return put.call(this,v,k);};
  const rodada=async valor=>{gravados.length=0;await api.gravarPersistente(CHAVE,valor).pendente;return gravados.filter(k=>k.includes('temporadas.')).sort();};
  const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  const bruto=async k=>{const d=await db();const v=await new Promise(ok=>{const q=d.transaction('saves').objectStore('saves').get(k);q.onsuccess=()=>ok(q.result);});d.close();return v;};
  const primeira=await rodada(base);
  const principal=await bruto(CHAVE);
  const marcadores=principal.c.tecnico.temporadas.map(t=>Object.keys(t).join(','));
  // Mudança fora das temporadas: nenhuma temporada antiga é regravada.
  const vivo={...base,c:{...base.c,tecnico:{...base.c.tecnico,ano:2032}}};
  const semMudanca=await rodada(vivo);
  // Cópia na escrita de uma temporada antiga: só ela é regravada.
  const lista=[...vivo.c.tecnico.temporadas];lista[1]={...lista[1],nota:9};
  const alterado={...vivo,c:{...vivo.c,tecnico:{...vivo.c.tecnico,temporadas:lista}}};
  const umaMudanca=await rodada(alterado);
  const esperado=JSON.stringify(alterado);
  // Recarga: o estado lido é o mesmo; após ler, a 1ª gravação não regrava as antigas.
  IDBObjectStore.prototype.put=put;
  await api.prepararArmazenamento();
  const igualAposRecarga=JSON.stringify(api.consultarPersistente(CHAVE))===esperado;
  IDBObjectStore.prototype.put=function(v,k){gravados.push(String(k));return put.call(this,v,k);};
  const lido=api.lerPersistente(CHAVE);
  const aposLeitura=await rodada({...lido,c:{...lido.c,tecnico:{...lido.c.tecnico,ano:2033}}});
  IDBObjectStore.prototype.put=put;
  // Abertura seletiva (descarrega e carrega o slot).
  await api.descarregarCarreiraPersistente(CHAVE);
  await api.carregarCarreiraPersistente(CHAVE);
  const aposAbertura=JSON.parse(JSON.stringify(api.consultarPersistente(CHAVE)));
  const ponto=await api.exportarPontoRecuperacaoHistoria(CHAVE);
  return {primeira,marcadores,semMudanca,umaMudanca,igualAposRecarga,aposLeitura,
   temporadasAbertura:JSON.stringify(aposAbertura.c.tecnico.temporadas)===JSON.stringify(alterado.c.tecnico.temporadas),
   anoAbertura:aposAbertura.c.tecnico.ano,
   pontoTemporadas:JSON.stringify(ponto.c.tecnico.temporadas.slice(0,3)),
   pontoBruto:Object.keys((await bruto(CHAVE+'::checkpoint-v1::principal')).c.tecnico.temporadas[0]).join(',')};
 },{CHAVE,base});
 const chaves=[0,1,2].map(i=>CHAVE+'::c.tecnico.temporadas.'+i);
 expect(r.primeira).toEqual(chaves);
 expect(r.marcadores).toEqual(['temporadaSeparada','temporadaSeparada','temporadaSeparada','ano,confrontos,nota','ano,confrontos,nota']);
 expect(r.semMudanca).toEqual([]);
 expect(r.umaMudanca).toEqual([chaves[1]]);
 expect(r.igualAposRecarga).toBe(true);
 expect(r.aposLeitura).toEqual([]);
 expect(r.temporadasAbertura).toBe(true);
 expect(r.anoAbertura).toBe(2033);
 expect(r.pontoBruto).toBe('temporadaSeparada');
 expect(JSON.parse(r.pontoTemporadas).map(t=>t.ano)).toEqual([2026,2027,2028]);
});

test('registro de temporada ausente torna o save ilegível sem apagar nada',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({CHAVE,base})=>{
  const api=window.__arm;await api.gravarPersistente(CHAVE,base).pendente;
  const d=await new Promise((ok,no)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  await new Promise((ok,no)=>{const tx=d.transaction('saves','readwrite');tx.objectStore('saves').delete(CHAVE+'::c.tecnico.temporadas.0');tx.oncomplete=ok;tx.onerror=()=>no(tx.error);});
  const principal=await new Promise(ok=>{const q=d.transaction('saves').objectStore('saves').count(CHAVE);q.onsuccess=()=>ok(q.result);});d.close();
  let erro=null;try{await api.prepararArmazenamento();}catch(e){erro=e.message;}
  return {principal,status:api.diagnosticarRecuperacao().find(x=>x.chave===CHAVE)?.status};
 },{CHAVE,base});
 expect(r.principal).toBe(1);
 expect(r.status).toBe('indisponivel');
});
