import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
const URL='http://127.0.0.1:4173/A-Joia/',CHAVE='ajoia_treinador_v1',OUTRO='ajoia_rapido_v1';
let bundle;
test.beforeAll(async()=>{bundle=(await build({entryPoints:['src/simulacao/armazenamentoMundo.js'],bundle:true,write:false,platform:'browser',format:'iife',globalName:'__abertura',logLevel:'silent'})).outputFiles[0].text;});
async function iniciar(page){
 await page.route('**/abertura-auditoria.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Auditoria</title>'}));
 await page.goto(URL+'abertura-auditoria.html');await page.addScriptTag({content:bundle});await page.evaluate(()=>window.__abertura.prepararArmazenamento());
}
const base={etapa:'tecnico',c:{nome:'Auditoria',codigo:'ABERTURA-1',tecnico:{modalidade:'historia',motorTecnicoVersao:2,origem:'treinador-independente',fase:'resultado',ano:2027,temporadas:[{ano:2026}],universo:{versao:1,anos:[2026],edicoes:[],historico:'História 🏆 '.repeat(40000)}}}};
test('abertura lê somente referências vigentes, preserva arquivos sem referência e ponto móvel',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({CHAVE,OUTRO,base})=>{
  const api=window.__abertura;
  await api.gravarPersistente(CHAVE,base).pendente;
  const outro=structuredClone(base);outro.c.codigo='ORFAO-1';outro.c.tecnico.origem='historia-jogador';await api.gravarPersistente(OUTRO,outro).pendente;localStorage.removeItem(OUTRO);
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  const arquivoAntigo=CHAVE+'::universo-antigo',isolado='ajoia_save_5::universo-sem-principal';
  await new Promise((ok,no)=>{const tx=db.transaction('saves','readwrite'),l=tx.objectStore('saves');l.put({versao:1,anos:[1900],historico:'arquivo preservado'},arquivoAntigo);l.put({formatoArquivo:'ajoia-universo-gzip-v1',dados:new Uint8Array([1,2,3]),bytesOriginais:100},isolado);tx.oncomplete=ok;tx.onerror=()=>no(tx.error);});
  const get=IDBObjectStore.prototype.get,leituras=[];
  IDBObjectStore.prototype.get=function(k){leituras.push(String(k));return get.call(this,k);};
  try{await api.prepararArmazenamento();}finally{IDBObjectStore.prototype.get=get;}
  const count=k=>new Promise((ok,no)=>{const r=db.transaction('saves').objectStore('saves').count(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  const preservados=await Promise.all([count(arquivoAntigo),count(isolado)]);
  db.close();
  return {leituras,preservados,igual:JSON.stringify(api.consultarPersistente(CHAVE))===JSON.stringify(base),orfao:api.diagnosticarRecuperacao().find(x=>x.chave===OUTRO),ponto:JSON.stringify(await api.exportarPontoRecuperacaoHistoria(CHAVE))===JSON.stringify(base)};
 },{CHAVE,OUTRO,base});
 expect(r.igual).toBe(true);expect(r.ponto).toBe(true);expect(r.preservados).toEqual([1,1]);expect(r.orfao.status).toBe('orfao');
 expect(r.leituras.filter(k=>k===CHAVE+'::c.tecnico.universo')).toHaveLength(1);
 expect(r.leituras.filter(k=>k===OUTRO+'::c.tecnico.universo')).toHaveLength(1);
 expect(r.leituras.some(k=>k.includes('universo-antigo')||k.includes('universo-sem-principal')||k.includes('checkpoint-v1::principal')||k.includes('checkpoint-v1::arquivo-'))).toBe(false);
});
test('principal não pode hidratar o próprio checkpoint como universo ativo',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({CHAVE,base})=>{
  const api=window.__abertura;await api.gravarPersistente(CHAVE,base).pendente;
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  await new Promise((ok,no)=>{const tx=db.transaction('saves','readwrite'),l=tx.objectStore('saves'),r=l.get(CHAVE);r.onsuccess=()=>{const v=r.result;v.c.tecnico.universo.arquivoSeparado=CHAVE+'::checkpoint-v1::arquivo-0';l.put(v,CHAVE);};tx.oncomplete=ok;tx.onerror=()=>no(tx.error);});db.close();
  let erro;try{await api.prepararArmazenamento();}catch(e){erro=e.message;}
  return {erro,origem:api.diagnosticarRecuperacao().find(x=>x.chave===CHAVE),ponto:await api.exportarPontoRecuperacaoHistoria(CHAVE)};
 },{CHAVE,base});
 expect(r.erro).toContain('preservados');expect(r.origem.status).toBe('indisponivel');expect(r.ponto).toEqual(base);
});

test('abertura seletiva: menu indexa dois slots e só hidrata o solicitado, sem alterar registros',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({CHAVE,OUTRO,base})=>{
  const api=window.__abertura,segundo=structuredClone(base);segundo.c.nome='Outra carreira';segundo.c.codigo='OUTRA';
  await api.gravarPersistente(CHAVE,base).pendente;await api.gravarPersistente(OUTRO,segundo).pendente;
  const original=IDBObjectStore.prototype.get,leituras=[];
  IDBObjectStore.prototype.get=function(k){leituras.push(String(k));return original.call(this,k);};
  try{
   await api.prepararArmazenamento({seletivo:true});const inicial=leituras.splice(0);
   const resumos=[api.resumoPersistente(CHAVE),api.resumoPersistente(OUTRO)];
   let bloqueou=false;try{api.gravarPersistente(OUTRO,base);}catch{bloqueou=true;}
   let leituraBloqueada=false;try{api.consultarPersistente(OUTRO);}catch{leituraBloqueada=true;}
   const diagnostico=api.diagnosticarRecuperacao();
   await Promise.all([api.carregarCarreiraPersistente(CHAVE),api.carregarCarreiraPersistente(CHAVE)]);
   const primeira=leituras.splice(0),igual=JSON.stringify(api.consultarPersistente(CHAVE))===JSON.stringify(base);
   const outroPendente=api.resumoPersistente(OUTRO).status;
   await api.carregarCarreiraPersistente(OUTRO);const segunda=leituras.splice(0);
   return {inicial,resumos,bloqueou,leituraBloqueada,diagnostico,primeira,segunda,igual,outroPendente,igualOutro:JSON.stringify(api.consultarPersistente(OUTRO))===JSON.stringify(segundo),marcadores:[localStorage.getItem(CHAVE),localStorage.getItem(OUTRO)]};
  }finally{IDBObjectStore.prototype.get=original;}
 },{CHAVE,OUTRO,base});
 expect(r.inicial.some(k=>k.includes('.universo'))).toBe(false);
 expect(r.resumos).toEqual([{nome:'Auditoria',etapa:'tecnico',status:'pendente'},{nome:'Outra carreira',etapa:'tecnico',status:'pendente'}]);
 expect(r.bloqueou&&r.leituraBloqueada&&r.igual&&r.igualOutro).toBe(true);
 expect(r.diagnostico.find(x=>x.chave===CHAVE).status).toBe('pendente');
 expect(r.primeira).toEqual([CHAVE,CHAVE+'::c.tecnico.universo']);
 expect(r.segunda).toEqual([OUTRO,OUTRO+'::c.tecnico.universo']);
 expect(r.outroPendente).toBe('pendente');expect(r.marcadores).toEqual(['{"arquivoMundo":1}','{"arquivoMundo":1}']);
});
test('abertura seletiva: falha em um slot não impede abrir outro e não permite sobrescrever',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({CHAVE,OUTRO,base})=>{
  const a=window.__abertura;await a.gravarPersistente(CHAVE,base).pendente;await a.gravarPersistente(OUTRO,base).pendente;
  const db=await new Promise((ok,no)=>{const r=indexedDB.open('ajoia-carreiras',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
  await new Promise((ok,no)=>{const tx=db.transaction('saves','readwrite');tx.objectStore('saves').delete(CHAVE+'::c.tecnico.universo');tx.oncomplete=ok;tx.onerror=()=>no(tx.error);});db.close();
  await a.prepararArmazenamento({seletivo:true});let erro;try{await a.carregarCarreiraPersistente(CHAVE);}catch(e){erro=e.message;}
  const status=a.resumoPersistente(CHAVE).status;
  let bloqueou=false;try{a.gravarPersistente(CHAVE,base);}catch{bloqueou=true;}
  await a.carregarCarreiraPersistente(OUTRO);
  return {erro,status,bloqueou,igual:JSON.stringify(a.consultarPersistente(OUTRO))===JSON.stringify(base),diagnostico:a.diagnosticarRecuperacao(),marcador:localStorage.getItem(CHAVE)};
 },{CHAVE,OUTRO,base});
 expect(r.erro).toContain('Arquivo histórico');expect(r.status).toBe('indisponivel');
 expect(r.bloqueou&&r.igual).toBe(true);expect(r.diagnostico.find(x=>x.chave===CHAVE).status).toBe('indisponivel');
 expect(r.marcador).toBe('{"arquivoMundo":1}');
});


test('recuperação sob demanda exporta órfão, preserva marcador ausente e libera o arquivo sem ler outro slot',async({page})=>{
 await iniciar(page);
 const r=await page.evaluate(async({CHAVE,OUTRO,base})=>{
  const a=window.__abertura,segundo=structuredClone(base);segundo.c.nome='Carreira órfã';segundo.c.codigo='ORFAO';
  await a.gravarPersistente(CHAVE,base).pendente;await a.gravarPersistente(OUTRO,segundo).pendente;localStorage.removeItem(OUTRO);
  await a.prepararArmazenamento({seletivo:true});
  const original=IDBObjectStore.prototype.get,leituras=[];
  IDBObjectStore.prototype.get=function(k){leituras.push(String(k));return original.call(this,k);};
  try{
   const antes=a.diagnosticarRecuperacao().find(x=>x.chave===OUTRO);
   const snapshot=await a.snapshotRecuperacaoSobDemanda(OUTRO,'indexeddb');
   const depois=a.diagnosticarRecuperacao().find(x=>x.chave===OUTRO);
   const liberou=await a.descarregarCarreiraPersistente(OUTRO);
   return {antes,depois,igual:JSON.stringify(snapshot)===JSON.stringify(segundo),liberou,leituras,marcador:localStorage.getItem(OUTRO),principal:a.resumoPersistente(CHAVE),final:a.diagnosticarRecuperacao().find(x=>x.chave===OUTRO)};
  }finally{IDBObjectStore.prototype.get=original;}
 },{CHAVE,OUTRO,base});
 expect(r.antes.status).toBe('pendente');expect(r.depois.status).toBe('orfao');
 expect(r.igual&&r.liberou).toBe(true);expect(r.marcador).toBeNull();
 expect(r.leituras).toEqual([OUTRO,OUTRO+'::c.tecnico.universo']);
 expect(r.principal.status).toBe('pendente');expect(r.final.status).toBe('pendente');
});
