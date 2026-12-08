import {SAVES_DE_CARREIRA,SAVE_EXPRESS_ANUAL} from './chavesCarreira.js';
import {clonarEstado} from './clonarEstado.js';
import {serializarCarreira,lerCarreira} from './arquivoSave.js';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from './arquivoHistoricoGzip.js';
const BANCO='ajoia-carreiras',LOJA='saves';
let banco=null;
// "cache" contém a última intenção de gravação; "confirmados" rastreia o
// último snapshot aceito pelo IndexedDB para recuperar falhas de fila.
const cache=new Map(),confirmados=new Map(),pendentes=new Map();
// A exclusão invalida notificações e marcadores de gravações anteriores.
const geracoes=new Map();
const geracao=chave=>geracoes.get(chave)||0;
function enfileirar(chave,tarefa){
 const promessa=(pendentes.get(chave)||Promise.resolve()).catch(()=>{}).then(tarefa);
 pendentes.set(chave,promessa);
 promessa.finally(()=>{if(pendentes.get(chave)===promessa)pendentes.delete(chave);}).catch(()=>{});
 return promessa;
}
/* Arquivo histórico (universo) em registro próprio: ele só muda no fechamento de
   cada temporada, mas passa de 50 MB numa carreira longa. Gravá-lo junto do resto
   a cada clique custava uma serialização enorme por ação. No registro principal
   fica só uma referência {arquivoSeparado: chave}. Saves antigos, com o arquivo
   embutido, continuam válidos. */
const SEPARADOR='::';
// chave do registro separado → universo confirmado no banco (comparação por referência)
const arquivosGravados=new Map();
const CAMINHOS=[['c'],['carreira'],['ativo','c'],[]];
function portadores(raiz){
 const out=[];
 for(const caminho of CAMINHOS){
  let alvo=raiz;for(const k of caminho)alvo=alvo?.[k];
  if(!alvo||typeof alvo!=='object')continue;
  out.push({caminho,campo:'universo',dono:alvo});
  if(alvo.tecnico&&typeof alvo.tecnico==='object')out.push({caminho:[...caminho,'tecnico'],campo:'universo',dono:alvo.tecnico});
 }
 return out;
}
const ehMarcador=v=>v&&typeof v==='object'&&typeof v.arquivoSeparado==='string'&&Object.keys(v).length===1;
const chaveArquivo=(chave,caminho)=>chave+SEPARADOR+[...caminho,'universo'].join('.');
/** Junta os registros separados de volta no save (no lugar). Devolve false se faltar algum. */
function hidratar(valor,arquivos){
 for(const {dono,campo} of portadores(valor)){
  const v=dono[campo];if(!ehMarcador(v))continue;
  const universo=arquivos.get(v.arquivoSeparado);if(!universo)return false;
  dono[campo]=universo;
 }
 return true;
}
/** Registro a gravar: o mesmo snapshot com cada universo trocado por marcador.
    Só copia os objetos do caminho até o universo; o resto é compartilhado. */
function separarArquivos(chave,snapshot){
 const arquivos=new Map(),porObjeto=new Map();
 const copia=Array.isArray(snapshot)?[...snapshot]:{...snapshot};
 for(const caminho of CAMINHOS){
  for(const sub of [[],['tecnico']]){
   const completo=[...caminho,...sub];
   let original=snapshot;for(const k of completo)original=original?.[k];
   const universo=original?.universo;
   if(!universo||typeof universo!=='object'||ehMarcador(universo)||!universo.versao)continue;
   const k=porObjeto.get(universo)||chaveArquivo(chave,completo);
   porObjeto.set(universo,k);arquivos.set(k,universo);
   // copia rasa do caminho até o dono do universo
   let pai=copia;
   for(const passo of completo){pai[passo]=Array.isArray(pai[passo])?[...pai[passo]]:{...pai[passo]};pai=pai[passo];}
   pai.universo={arquivoSeparado:k};
  }
 }
 return {registro:arquivos.size?copia:snapshot,arquivos};
}
export async function prepararArmazenamento(){
 if(!globalThis.indexedDB){
  if(typeof localStorage!=='undefined'&&Object.keys(localStorage).some(k=>localStorage.getItem(k)==='{"arquivoMundo":1}'))throw new Error('O armazenamento desta carreira está indisponível. Reabra o jogo em uma janela normal do navegador.');
  return;
 }
 try{
  banco=await new Promise((resolve,reject)=>{const r=indexedDB.open(BANCO,1);r.onupgradeneeded=()=>r.result.createObjectStore(LOJA);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Armazenamento ocupado.'));});
  const separados=new Map(),principais=new Map();
  await new Promise((resolve,reject)=>{const tx=banco.transaction(LOJA,'readonly'),r=tx.objectStore(LOJA).openCursor();r.onsuccess=()=>{const cursor=r.result;if(cursor){(String(cursor.key).includes(SEPARADOR)?separados:principais).set(cursor.key,cursor.value);cursor.continue();}};tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
  // Um arquivo corrompido não deve impedir a abertura dos outros slots.
  for(const [k,v] of separados){try{separados.set(k,await decodificarArquivoHistorico(v));}catch{separados.delete(k);}}
  for(const [chave,valor] of principais){
   // Registro principal sem o arquivo correspondente: tratado como save ilegível
   // (a verificação abaixo avisa o jogador sem apagar nada).
   if(!hidratar(valor,separados))continue;
   cache.set(chave,valor);confirmados.set(chave,valor);
  }
  for(const [k,universo] of separados)arquivosGravados.set(k,universo);
 }catch{banco=null;}
 if(typeof localStorage!=='undefined'){
  for(const chave of [...SAVES_DE_CARREIRA,'ajoia_desafios_v1',...['auto','1','2','3','4','5'].map(s=>`ajoia_save_${s}`)]){
   try{if(JSON.parse(localStorage.getItem(chave))?.arquivoMundo&&!cache.has(chave))throw new Error('ARQUIVO_INDISPONIVEL');}catch(e){if(e.message==='ARQUIVO_INDISPONIVEL')throw new Error('Não foi possível abrir os saves deste navegador. Recarregue a página para tentar novamente. Seus saves foram preservados.');}
  }
 }
}
function resolverPersistente(chave,storage){
 const txt=storage?.getItem(chave);if(!txt)return {valor:null,arquivo:false};
 const cabecalho=lerCarreira(txt);
 if(!cabecalho?.arquivoMundo)return {valor:cabecalho,arquivo:false};
 const salvo=cache.get(chave);if(!salvo)throw new Error('Não foi possível abrir o arquivo desta carreira. Recarregue o jogo para tentar novamente.');
 return {valor:salvo,arquivo:true};
}
export function lerPersistente(chave,storage=globalThis.localStorage){
 const {valor,arquivo}=resolverPersistente(chave,storage);
 // O arquivo histórico (universo) é imutável — cada fechamento cria objetos novos —
 // e fica compartilhado; o resto é copiado. Numa carreira longa ele passa de 50 MB:
 // duplicá-lo a cada leitura derrubava a aba no celular (recarga em loop).
 return arquivo?clonarEstado(valor):valor;
}
/** Consulta SOMENTE LEITURA do snapshot do IndexedDB.
 * Evita clonar milhares de atletas para extrair as conquistas do museu.
 * Nunca passar esse objeto para código que altere o save ou dados internos.
 */
export function consultarPersistente(chave,storage=globalThis.localStorage){
 return resolverPersistente(chave,storage).valor;
}
function restaurarCacheSeUltima(chave,snapshot){
 if(cache.get(chave)!==snapshot)return;
 if(confirmados.has(chave))cache.set(chave,confirmados.get(chave));
 else cache.delete(chave);
}
function comunicar(chave,erro){if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('ajoia-salvamento',{detail:{chave,erro:erro||null}}));}
export function gravarPersistente(chave,valor,storage=globalThis.localStorage){
 // O Treinador Express também mantém um mundo persistente: universoCompacto,
 // mercadoTecnicosIA e edições acumuladas. O formato antigo gravava tudo no
 // localStorage e atingia a cota antes da aposentadoria.
 const expressTecnico=chave===SAVE_EXPRESS_ANUAL&&!!valor?.tecnicoExpress;
 const temArquivo=expressTecnico||[valor?.ativo?.c,valor?.c,valor?.carreira,valor].some(c=>c?.universo||c?.tecnico?.universo||c?.mundo?.jogadores);
 if(!banco||storage!==globalThis.localStorage||!temArquivo){
  try{storage.setItem(chave,serializarCarreira(valor));return {ok:true};}
  catch(e){
   if(expressTecnico&&e?.name==='QuotaExceededError')throw new Error('O navegador não disponibilizou espaço para salvar a carreira. A última temporada salva foi preservada. Reabra o jogo em uma janela normal, sem apagar os dados do site, e tente novamente.');
   throw e;
  }
 }
 // O banco clona ao gravar. A cópia isola o estado mutável; o arquivo histórico
 // (universo) é imutável e fica compartilhado, em vez de mais uma cópia de dezenas
 // de MB a cada clique (ver selecoesAtletas: o arquivo nunca é alterado no lugar).
 const snapshot=clonarEstado(valor),versao=geracao(chave);
 const vigente=()=>geracao(chave)===versao;
 cache.set(chave,snapshot);
 const tarefa=async()=>{
  const {registro,arquivos}=separarArquivos(chave,snapshot);
  const novos=[...arquivos].filter(([k,u])=>arquivosGravados.get(k)!==u);
  const historiaV2=[snapshot?.c,snapshot?.carreira,snapshot?.ativo?.c,snapshot].some(c=>c?.tecnico?.motorTecnicoVersao===2);
  // Fora da transação: aguardar streams dentro de IDB poderia encerrá-la.
  const gravaveis=[];for(const [k,u] of novos)gravaveis.push([k,historiaV2?await codificarArquivoHistorico(u):u]);
  return new Promise((resolve,reject)=>{
  let tx;
  try{
   tx=banco.transaction(LOJA,'readwrite');const loja=tx.objectStore(LOJA);
   // Mesmo transação: o principal nunca aponta para um arquivo que não foi gravado.
   for(const [k,u] of gravaveis)loja.put(u,k);
   loja.put(registro,chave);
  }
  catch(erro){
   // Desfaz o que já entrou na transação (o arquivo separado): principal e arquivo
   // são gravados juntos ou nenhum dos dois.
   try{tx?.abort();}catch{}
   if(vigente()){restaurarCacheSeUltima(chave,snapshot);comunicar(chave,erro.message);}reject(erro);return;
  }
  tx.oncomplete=()=>{
   for(const [k,u] of novos)arquivosGravados.set(k,u);
   if(!vigente()){resolve(false);return;}
   try{localStorage.setItem(chave,JSON.stringify({arquivoMundo:1}));confirmados.set(chave,snapshot);comunicar(chave);resolve(true);}catch(e){restaurarCacheSeUltima(chave,snapshot);comunicar(chave,e.message);reject(e);}
  };
  tx.onerror=()=>{const erro=tx.error||new Error('Não foi possível salvar a carreira.');if(vigente()){restaurarCacheSeUltima(chave,snapshot);comunicar(chave,erro.message);}reject(erro);};
  tx.onabort=tx.onerror;
 });};
 return {ok:true,pendente:enfileirar(chave,tarefa)};
}
export function apagarPersistente(chave){
 localStorage.removeItem(chave);
 geracoes.set(chave,geracao(chave)+1);
 cache.delete(chave);confirmados.delete(chave);
 if(!banco)return;
 // A exclusão entra na mesma fila: uma nova gravação só começa depois dela.
 // Não limpe cache/localStorage aqui novamente, pois já podem conter a nova carreira.
 const versao=geracao(chave);
 const promessa=enfileirar(chave,()=>new Promise((resolve,reject)=>{
  let tx;
  try{
   tx=banco.transaction(LOJA,'readwrite');
   const loja=tx.objectStore(LOJA);
   loja.delete(chave);
   loja.delete(IDBKeyRange.bound(chave+SEPARADOR,chave+SEPARADOR+'\uffff'));
  }catch(erro){try{tx?.abort();}catch{}reject(erro);return;}
  tx.oncomplete=()=>{
   for(const k of [...arquivosGravados.keys()])if(k.startsWith(chave+SEPARADOR))arquivosGravados.delete(k);
   resolve(true);
  };
  tx.onerror=()=>reject(tx.error||new Error('Não foi possível excluir a carreira.'));
  tx.onabort=tx.onerror;
 }));
 promessa.catch(erro=>{if(geracao(chave)===versao)comunicar(chave,erro.message);});
 return promessa;
}
export async function aguardarSalvamentos(){await Promise.all([...pendentes.values()]);}

/* Exposto só para testes: a transformação gravada/lida, sem IndexedDB. */
export const _arquivoSeparado={separarArquivos,hidratar,ehMarcador};
