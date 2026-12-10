// F0.2-E: cópia verificável de backup lógico para banco experimental.
// Não modifica o banco de produção, localStorage, checkpoints ou o objeto original.
import {validarBackupHistoria} from './validarBackupHistoria.js';
import {gravarUniversoSegmentadoHistoria,carregarUniversoSegmentadoHistoria} from './persistenciaSegmentadaHistoria.js';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from './arquivoHistoricoGzip.js';
import {selarRegistroHistorico,verificarRegistroHistorico,seloValidoHistoria} from './integridadeSegmentosHistoria.js';
const LOJA='segmentos',PREFIXO='ajoia-historia-segmentada-experimental-v1';
const erro=m=>new Error('Migração segmentada: '+m);
const chave=destino=>[destino,'backup-migrado'];
function validarDestino(db,destino){
 if(!db?.name?.startsWith(PREFIXO))throw erro('banco não experimental');
 if(typeof destino!=='string'||!destino.trim()||destino.startsWith('migracao:'))throw erro('destino inválido');
}
function lerManifesto(db,destino){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(LOJA,'readonly'),r=tx.objectStore(LOJA).get(chave(destino));
  tx.oncomplete=()=>resolve(r.result??null);tx.onabort=()=>reject(tx.error||erro('leitura interrompida'));
 });
}
function publicar(db,destino,manifesto){
 return new Promise((resolve,reject)=>{
  let tx;
  try{
   tx=db.transaction(LOJA,'readwrite');
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||erro('destino ocupado ou publicação interrompida'));
   // add, nunca put: concorrência não sobrescreve uma cópia já publicada.
   tx.objectStore(LOJA).add(manifesto,chave(destino));
  }catch(e){try{tx?.abort();}catch{}reject(e);}
 });
}
// Reverte somente os registros do lote privado desta tentativa. Não toca
// em outros backups ou no original. Se a publicação foi confirmada, preserva.
function descartarLoteNaoPublicado(db,destino,lote){
 return new Promise((resolve,reject)=>{
  let tx,falha;
  try{
   tx=db.transaction(LOJA,'readwrite');const loja=tx.objectStore(LOJA),r=loja.get(chave(destino));
   r.onsuccess=()=>{
    if(r.result?.lote===lote)return;
    // Percorre apenas chaves, sem carregar os registros grandes; filtra o UUID.
    try{
     const cursor=loja.openKeyCursor();
     cursor.onsuccess=()=>{const c=cursor.result;if(!c)return;if(typeof c.key[0]==='string'&&c.key[0].startsWith(lote+':'))loja.delete(c.primaryKey);c.continue();};
    }catch(e){falha=e;tx.abort();}
   };
   tx.oncomplete=resolve;tx.onabort=()=>reject(falha||tx.error||erro('limpeza interrompida'));
  }catch(e){try{tx?.abort();}catch{}reject(e);}
 });
}
const copiarPrincipal=valor=>({...valor,c:{...valor.c,tecnico:{...valor.c.tecnico}}});
const donos=valor=>({carreira:valor.c,tecnico:valor.c.tecnico});
const metadados=m=>({versao:1,destino:m.destino,lote:m.lote,seloPrincipal:m.seloPrincipal,refs:m.refs,resumo:m.resumo,codigo:m.codigo});
async function reconstruir(db,m,destino){
 if(m?.versao!==1||m.destino!==destino||!Array.isArray(m.refs)||!seloValidoHistoria(m.seloPrincipal)||!m.principal||typeof m.lote!=='string'||!m.lote.startsWith('migracao:'))throw erro('manifesto inválido');
 await verificarRegistroHistorico(metadados(m),m.seloManifesto);
 await verificarRegistroHistorico(m.principal,m.seloPrincipal);
 const envelope=await decodificarArquivoHistorico(m.principal);
 if(envelope?.versao!==1||!envelope.valor?.c?.tecnico)throw erro('principal inválido');
 const valor=copiarPrincipal(envelope.valor),portadores=donos(valor),vistos=new Set(),lidos=new Map();
 for(const r of m.refs){
  if(!Object.hasOwn(portadores,r?.campo)||vistos.has(r.campo)||typeof r.slot!=='string'||!r.slot.startsWith(m.lote+':')||r.revisao!==1||!seloValidoHistoria(r.selo)||Object.hasOwn(portadores[r.campo],'universo'))throw erro('referência de universo inválida');
  vistos.add(r.campo);
  let l=lidos.get(r.slot);
  if(!l){
   const registro=await carregarUniversoSegmentadoHistoria(db,r.slot);
   if(!registro?.integridade||registro.revisao!==r.revisao)throw erro('universo de origem ausente ou alterado');
   l={universo:registro.universo,selo:await selarRegistroHistorico(registro.universo)};
   lidos.set(r.slot,l);
  }
  if(l.selo!==r.selo)throw erro('universo divergente');
  // Restaura a posição original do campo para manter a serialização JSON.
  const d=portadores[r.campo],campos=r.campos;
  if(!Array.isArray(campos)||new Set(campos).size!==campos.length||!campos.includes('universo')||campos.length!==Object.keys(d).length+1||campos.some(k=>k!=='universo'&&!Object.hasOwn(d,k)))throw erro('ordem de campos inválida');
  const recomposto=Object.fromEntries(campos.map(k=>[k,k==='universo'?l.universo:d[k]]));
  if(r.campo==='carreira'){valor.c=recomposto;portadores.carreira=recomposto;}
  else{valor.c.tecnico=recomposto;portadores.tecnico=recomposto;}
 }
 const resumo=validarBackupHistoria(valor);
 if(resumo.chave!==m.resumo?.chave||valor.c.codigo!==m.codigo||resumo.ano!==m.resumo?.ano)throw erro('identidade divergente');
 return {valor,resumo};
}
export async function lerBackupSegmentadoHistoria(db,destino){
 validarDestino(db,destino);
 const m=await lerManifesto(db,destino);
 return m?reconstruir(db,m,destino):null;
}
export async function migrarBackupSegmentadoHistoria(db,destino,valor,{opcoesCodec={}}={}){
 validarDestino(db,destino);
 const resumo=validarBackupHistoria(valor);
 if(await lerManifesto(db,destino))throw erro('destino já contém backup');
 const lote='migracao:'+globalThis.crypto.randomUUID(),principal=copiarPrincipal(valor),originais=donos(valor),refs=[],unicos=new Map();
 try{
 // Processar o treinador antes da carreira garante a ordem dos campos aninhados.
 for(const campo of ['tecnico','carreira']){
  const d=originais[campo],u=d.universo;
  if(u==null)continue;
  let r=unicos.get(u);
  if(!r){
   const slot=lote+':'+unicos.size,selo=await selarRegistroHistorico(u);
   const gravado=await gravarUniversoSegmentadoHistoria(db,slot,u,null,{opcoesCodec});
   r={slot,revisao:gravado.revisao,selo};unicos.set(u,r);
  }
  refs.push({campo,...r,campos:Object.keys(d)});
  delete donos(principal)[campo].universo;
 }
 const envelope={versao:1,valor:principal};
 const codificado=await codificarArquivoHistorico(envelope,{compressaoDireta:true,...opcoesCodec});
 const manifesto={versao:1,destino,lote,principal:codificado,seloPrincipal:await selarRegistroHistorico(codificado),refs,resumo,codigo:valor.c.codigo};
 // Nenhum backup fica visível ao leitor antes de reconstruir e validar.
 // Se falhar, o original permanece intocado; estágios órfãos não são ativados.
 manifesto.seloManifesto=await selarRegistroHistorico(metadados(manifesto));
 const prova=await reconstruir(db,manifesto,destino);
 // Comparação lógica por hash, não por identidade de referências.
 if(await selarRegistroHistorico({versao:1,valor:prova.valor})!==await selarRegistroHistorico({versao:1,valor}))throw erro('cópia reconstruída divergente');
 await publicar(db,destino,manifesto);
 return {destino,resumo,universos:unicos.size,referencias:refs.length,verificado:true};
 }catch(e){
  // Falha de limpeza não disfarça o erro original e nunca ativa o lote.
  try{await descartarLoteNaoPublicado(db,destino,lote);}catch{}
  throw e;
 }
}
