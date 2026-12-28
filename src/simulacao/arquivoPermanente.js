// Registros que crescem a cada carreira (Hall do Express, museus e coleção). Ficam no banco do
// navegador, sem o teto de 5 MB do localStorage. A leitura é imediata, por um espelho em memória.
import {lerCarreira} from './arquivoSave.js';
const BANCO='ajoia-arquivos',LOJA='registros',SINAL='ajoia_arquivos_v1';
const INDISPONIVEL='Não foi possível abrir o Hall e o museu neste momento. Recarregue o jogo. Nada foi apagado.';
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
/* Junta duas cópias do mesmo registro (outra aba, ou a antiga do localStorage) sem perder carreira. */
const JUNTAR={
 ajoia_express_acervo_v1:(outro,nosso)=>{
  const m=new Map((outro.carreiras||[]).map(c=>[c.id,c]));
  for(const c of nosso.carreiras||[]){const o=m.get(c.id);if(!o||(c.temporadas+(c.tecnico?.temporadas||0))>=(o.temporadas+(o.tecnico?.temporadas||0)))m.set(c.id,c);}
  return {...outro,...nosso,carreiras:[...m.values()]};
 },
 ajoia_museus_encerrados_v1:(outro,nosso)=>({...outro,...nosso,carreiras:{...obj(outro.carreiras),...obj(nosso.carreiras)}}),
 ajoia_museu_v1:(outro,nosso)=>{
  const r={...outro,...nosso};
  for(const cat of ['tacas','camisas','feitos']){r[cat]={...obj(outro[cat])};for(const [id,item] of Object.entries(obj(nosso[cat])))r[cat][id]={...r[cat][id],...item,fontes:{...obj(r[cat][id]?.fontes),...obj(item?.fontes)}};}
  return r;
 },
 ajoia_museu_pessoal_v1:(outro,nosso)=>({...outro,...nosso})
};
const VALIDO={
 ajoia_express_acervo_v1:v=>v?.versao===1&&Array.isArray(v.carreiras),
 ajoia_museus_encerrados_v1:v=>v?.versao===1&&!!v.carreiras&&typeof v.carreiras==='object'&&!Array.isArray(v.carreiras),
 ajoia_museu_v1:v=>v?.versao===1,
 ajoia_museu_pessoal_v1:v=>!!v&&typeof v==='object'&&!Array.isArray(v)
};
export const CHAVES_ARQUIVO=Object.keys(JUNTAR);
let banco=null,perdido=false,falha=null;
const espelho=new Map(),ativas=new Set(),sujas=new Set(),emVoo=new Map();let fila=Promise.resolve();
const abrir=()=>new Promise((ok,ruim)=>{const r=indexedDB.open(BANCO,1);r.onupgradeneeded=()=>r.result.createObjectStore(LOJA);r.onsuccess=()=>ok(r.result);r.onerror=()=>ruim(r.error);r.onblocked=()=>ruim(Error('Armazenamento ocupado.'));setTimeout(()=>ruim(Error('O banco demorou a abrir.')),6000);});
const pedir=r=>new Promise((ok,ruim)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ruim(r.error);});
const interpretar=(k,txt)=>{try{const v=lerCarreira(txt);return VALIDO[k](v)?v:null;}catch{return null;}};
/** Grava dentro de uma transação, juntando com o que outra aba tenha escrito. Devolve o texto final. */
function gravar(k,txt){
 return new Promise((ok,ruim)=>{
  const tx=banco.transaction(LOJA,'readwrite'),loja=tx.objectStore(LOJA),r=loja.get(k);let final=txt;
  r.onsuccess=()=>{try{const atual=r.result;if(atual&&atual!==txt){const o=interpretar(k,atual),n=interpretar(k,txt);if(o&&n)final=JSON.stringify(JUNTAR[k](o,n));}loja.put(final,k);}catch(e){tx.abort();ruim(e);}};
  tx.oncomplete=()=>ok(final);tx.onerror=()=>ruim(tx.error);tx.onabort=()=>ruim(tx.error||Error('Gravação interrompida.'));
 });
}
/** Abre os registros e traz os antigos do localStorage. O antigo só sai depois de reler a cópia. */
export async function prepararArquivos(){
 await fila.catch(()=>{});banco?.close();banco=null;perdido=false;falha=null;espelho.clear();ativas.clear();sujas.clear();emVoo.clear();
 if(typeof localStorage==='undefined')return;
 const sinal=()=>{try{return localStorage.getItem(SINAL)==='1';}catch{return false;}};
 if(!globalThis.indexedDB){perdido=sinal();return;}
 try{banco=await abrir();}catch{perdido=sinal();return;}
 for(const k of CHAVES_ARQUIVO)try{
  const salvo=await pedir(banco.transaction(LOJA).objectStore(LOJA).get(k)),local=localStorage.getItem(k);
  if(local===null){if(salvo!==undefined)espelho.set(k,salvo);ativas.add(k);continue;}
  const valor=interpretar(k,local);
  // Registro antigo ilegível: não é tocado. Só continua em uso se não houver cópia no banco.
  if(!valor){if(salvo!==undefined){espelho.set(k,salvo);ativas.add(k);}continue;}
  const final=await gravar(k,JSON.stringify(valor));
  if(await pedir(banco.transaction(LOJA).objectStore(LOJA).get(k))!==final)continue;
  espelho.set(k,final);ativas.add(k);
  if(localStorage.getItem(k)===local)localStorage.removeItem(k);
 }catch{/* este registro segue no localStorage até a próxima abertura */}
 if(ativas.size)try{localStorage.setItem(SINAL,'1');}catch{/* só um sinal */}
}
async function descarregar(k){
 if(!sujas.has(k))return;sujas.delete(k);const txt=espelho.get(k);
 try{const final=await gravar(k,txt);if(espelho.get(k)===txt)espelho.set(k,final);if(emVoo.get(k)===txt)emVoo.delete(k);falha=null;}
 catch(e){
  // Sem banco agora: guarda uma cópia no lugar antigo, que será juntada na próxima abertura.
  try{localStorage.setItem(k,espelho.get(k));emVoo.delete(k);}catch{sujas.add(k);falha=e;}
 }
}
/** Mesma interface do localStorage; as demais chaves passam direto. */
const arquivo={
 get semLimite(){return !!banco;},
 getItem(k){if(ativas.has(k))return espelho.get(k)??null;if(perdido&&JUNTAR[k])throw Error(INDISPONIVEL);return globalThis.localStorage.getItem(k);},
 setItem(k,v){
  if(!ativas.has(k)){if(perdido&&JUNTAR[k])throw Error(INDISPONIVEL);globalThis.localStorage.setItem(k,v);return;}
  espelho.set(k,String(v));emVoo.set(k,String(v));sujas.add(k);fila=fila.then(()=>descarregar(k));
 }
};
export const arquivos=()=>{try{return globalThis.localStorage?arquivo:null;}catch{return null;}};
/** Espera as gravações; se alguma não coube em lugar nenhum, tenta de novo e avisa. */
export async function aguardarArquivos(){
 await fila;if(!sujas.size)return true;
 for(const k of [...sujas])await descarregar(k);
 if(falha)throw falha;return true;
}
// Página fechada ou recarregada no meio de uma gravação: deixa a cópia mais nova no lugar antigo,
// que a próxima abertura junta ao banco. Sem isso, a última mudança se perderia.
globalThis.window?.addEventListener?.('pagehide',()=>{for(const [k,v] of emVoo)try{localStorage.setItem(k,v);}catch{/* grande demais: o que já estava no banco permanece */}});
