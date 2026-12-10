// F0.2-C: IndexedDB experimental separado. Não lê nem altera slots de produção.
import {planejarArquivoSegmentadoHistoria,codificarSegmentoAnoHistoria,decodificarArquivoSegmentadoHistoria,lerSegmentoAnoHistoria} from './arquivoHistoricoSegmentado.js';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from './arquivoHistoricoGzip.js';
import {criarCacheSegmentosHistoria} from './cacheSegmentosHistoria.js';
import {selarRegistroHistorico,verificarRegistroHistorico,seloValidoHistoria} from './integridadeSegmentosHistoria.js';
const BANCO='ajoia-historia-segmentada-experimental-v1',LOJA='segmentos';
const cabecalho=slot=>[slot,'manifesto'];
const chave=(slot,ano,revisao)=>[slot,'ano',ano,revisao];
const chaveRestante=(slot,revisao)=>[slot,'restante',revisao];
const erro=m=>new Error('Persistência segmentada: '+m);
const validarSlot=slot=>{if(typeof slot!=='string'||!slot.trim())throw erro('slot inválido');};
function validarCabecalho(h,slot){
 if(!h||h.slot!==slot||![1,2,3].includes(h.versao)||!Number.isSafeInteger(h.revisao)||h.revisao<1||!h.manifesto||!Array.isArray(h.refs)||(h.versao===1?!h.restante:h.restanteRevisao!==h.revisao))throw erro('cabeçalho inválido');
 if(h.versao===3&&!seloValidoHistoria(h.seloRestante))throw erro('selo principal inválido');
 const refs=new Map();
 for(const r of h.refs){
  if(!Number.isSafeInteger(r?.ano)||!Number.isSafeInteger(r.revisao)||r.revisao<1||r.revisao>h.revisao||refs.has(r.ano))throw erro('referência inválida');
  if(h.versao===3&&!seloValidoHistoria(r.selo))throw erro('selo anual inválido');
  refs.set(r.ano,r.revisao);
 }
 if(!Array.isArray(h.manifesto.anos)||refs.size!==h.manifesto.anos.length||h.manifesto.anos.some(d=>!refs.has(d.ano)))throw erro('referências incompletas');
 return refs;
}
export async function abrirPersistenciaSegmentadaHistoria({indexedDB=globalThis.indexedDB,nomeBanco=BANCO}={}){
 if(!indexedDB)throw erro('IndexedDB indisponível');
 // Impede uso acidental do banco do jogo.
 if(typeof nomeBanco!=='string'||!nomeBanco.startsWith(BANCO))throw erro('banco não experimental');
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open(nomeBanco,1);
  r.onupgradeneeded=()=>r.result.createObjectStore(LOJA);
  r.onerror=()=>reject(r.error);r.onblocked=()=>reject(erro('banco ocupado'));
  r.onsuccess=()=>resolve(r.result);
 });
}
// Todos os gets do cabeçalho e segmentos pertencem à mesma transação.
// Descompressão ocorre depois do término, nunca dentro da transação.
function lerRegistros(db,slot,ano=null,cache=null){
 validarSlot(slot);
 return new Promise((resolve,reject)=>{
  let tx,h=null,restante=null,falha,cacheHit=false,valorCache=null,revAno=null;const registros=new Map();
  try{
   tx=db.transaction(LOJA,'readonly');const loja=tx.objectStore(LOJA),r=loja.get(cabecalho(slot));
   r.onsuccess=()=>{
    h=r.result??null;if(!h)return;
    try{
     const refs=validarCabecalho(h,slot);
     // Em v2 o manifesto é leve: leitura anual nunca toca nos mapas restantes.
     if(ano===null){
      if(h.versao===1)restante=h.restante;
      else{const g=loja.get(chaveRestante(slot,h.restanteRevisao));g.onsuccess=()=>{restante=g.result??null;};}
     }
     for(const [a,rev] of refs){
      if(ano!==null&&a!==ano)continue;
      if(ano!==null)revAno=rev;
      const guardado=ano!==null?cache?.consultar(slot,a,rev):null;
      if(guardado&&h.versao!==3){
       const g=loja.getKey(chave(slot,a,rev));
       g.onsuccess=()=>{if(g.result!==undefined){registros.set('ano:'+a,guardado);cacheHit=true;}else cache.invalidar(slot,a,rev);};
      }else{
       const g=loja.get(chave(slot,a,rev));
       g.onsuccess=()=>{if(g.result!==undefined){registros.set('ano:'+a,g.result);if(guardado){cacheHit=true;valorCache=guardado;}}else if(guardado)cache.invalidar(slot,a,rev);};
      }
     }
    }catch(e){falha=e;tx.abort();}
   };
   tx.oncomplete=()=>resolve({h,registros,restante,cacheHit,valorCache,revAno});tx.onabort=()=>reject(falha||tx.error||erro('leitura interrompida'));
   tx.onerror=()=>{};
  }catch(e){reject(e);}
 });
}
async function verificarAno(h,ano,registro){
 if(h.versao!==3||!registro)return registro;
 return verificarRegistroHistorico(registro,h.refs.find(r=>r.ano===ano)?.selo);
}
export async function carregarUniversoSegmentadoHistoria(db,slot){
 const {h,registros,restante:codificado}=await lerRegistros(db,slot);
 if(!h)return null;
 if(!codificado)throw erro('estado principal ausente');
 if(h.versao===3)await verificarRegistroHistorico(codificado,h.seloRestante);
 const restante=await decodificarArquivoHistorico(codificado);
 const universo=await decodificarArquivoSegmentadoHistoria(h.manifesto,restante,k=>verificarAno(h,Number(k.slice(4)),registros.get(k)));
 return {slot,revisao:h.revisao,integridade:h.versao===3,universo,plano:planejarArquivoSegmentadoHistoria(universo)};
}
export async function carregarAnoSegmentadoHistoria(db,slot,ano){
 if(!Number.isSafeInteger(ano))throw erro('ano inválido');
 const {h,registros}=await lerRegistros(db,slot,ano);
 if(!h)return null;
 return lerSegmentoAnoHistoria(h.manifesto,ano,k=>verificarAno(h,ano,registros.get(k)));
}
/** Sessão de consulta independente. Cache não altera saves e sempre confirma a
 * revisão e a existência do segmento na mesma transação de leitura. */
export function criarConsultaSegmentadaHistoria(db,opcoes={}){
 const cache=criarCacheSegmentosHistoria(opcoes);
 return {
  async consultarAno(slot,ano){
   if(!Number.isSafeInteger(ano))throw erro('ano inválido');
   const geracao=cache.geracao();
   const {h,registros,cacheHit,valorCache,revAno}=await lerRegistros(db,slot,ano,cache);
   if(!h)return null;
   let resultado;
   try{resultado=await lerSegmentoAnoHistoria(h.manifesto,ano,async k=>{const registro=await verificarAno(h,ano,registros.get(k));return valorCache??registro;});}
   catch(e){cache.invalidar(slot,ano,revAno);throw e;}
   if(!resultado)return null;
   if(cacheHit)return structuredClone(resultado);
   const codificado=registros.get('ano:'+ano);
   const tamanho=codificado?.bytesOriginais??new Blob([JSON.stringify(resultado)]).size;
   return cache.guardar(slot,ano,revAno,resultado,tamanho,geracao)?structuredClone(resultado):resultado;
  },
  limpar:slot=>cache.limpar(slot),
  metricas:()=>cache.metricas()
 };
}
/** Gravação otimista. O anterior deve vir da última gravação confirmada ou
 * carregamento deste slot. Sem anterior, somente cria um slot inexistente.
 * Os snapshots são imutáveis; em caso de conflito é obrigatório reler. */
export async function gravarUniversoSegmentadoHistoria(db,slot,universo,anterior=null,{opcoesCodec={}}={}){
 validarSlot(slot);
 if(anterior&&(anterior.slot!==slot||!Number.isSafeInteger(anterior.revisao)||anterior.revisao<1||!anterior.plano))throw erro('snapshot anterior inválido');
 const revisao=(anterior?.revisao??0)+1;
 if(!Number.isSafeInteger(revisao))throw erro('revisão excedida');
 const plano=planejarArquivoSegmentadoHistoria(universo,anterior?.integridade?anterior.plano:null);
 // Compressão antecipada. Qualquer falha aqui deixa o banco intocado.
 const novos=new Map(),selos=new Map();
 for(const ano of plano.alterados){const registro=await codificarSegmentoAnoHistoria(plano.segmentos.get(ano),opcoesCodec);novos.set(ano,registro);selos.set(ano,await selarRegistroHistorico(registro));}
 const restante=await codificarArquivoHistorico(plano.restante,{compressaoDireta:true,...opcoesCodec});
 const seloRestante=await selarRegistroHistorico(restante);
 await new Promise((resolve,reject)=>{
  let tx,falha;
  const abortar=e=>{falha=e;try{tx.abort();}catch{reject(e);}};
  try{
   tx=db.transaction(LOJA,'readwrite');const loja=tx.objectStore(LOJA);
   tx.oncomplete=resolve;tx.onabort=()=>reject(falha||tx.error||erro('gravação interrompida'));tx.onerror=()=>{};
   const r=loja.get(cabecalho(slot));
   r.onsuccess=()=>{
    try{
     const atual=r.result;
     if((atual?.revisao??0)!==(anterior?.revisao??0))throw erro('conflito de revisão; recarregue o slot');
     const refs=atual?validarCabecalho(atual,slot):new Map();
     const selosAtuais=new Map((atual?.refs||[]).map(r=>[r.ano,r.selo]));
     const proximas=[];
     for(const ano of plano.segmentos.keys()){
      const rev=novos.has(ano)?revisao:refs.get(ano);
      if(!rev)throw erro('segmento reutilizado ausente');
      const selo=novos.has(ano)?selos.get(ano):selosAtuais.get(ano);
      if(!seloValidoHistoria(selo))throw erro('segmento reutilizado sem selo');
      proximas.push({ano,revisao:rev,selo});
      if(novos.has(ano))loja.put(novos.get(ano),chave(slot,ano,rev));
      else{
       // A referência reutilizada deve realmente existir no banco.
       const verificar=loja.getKey(chave(slot,ano,rev));
       verificar.onsuccess=()=>{if(verificar.result===undefined)abortar(erro('segmento reutilizado ausente'));};
      }
     }
     // Nenhum leitor observa cabeçalho novo com segmentos antigos/parciais.
     // Remoções e substituições pertencem ao mesmo commit do cabeçalho.
     for(const [ano,rev] of refs)if(novos.has(ano)||!plano.segmentos.has(ano))loja.delete(chave(slot,ano,rev));
     loja.put(restante,chaveRestante(slot,revisao));
     if(atual?.versao>=2)loja.delete(chaveRestante(slot,atual.restanteRevisao));
     loja.put({versao:3,slot,revisao,manifesto:plano.manifesto,refs:proximas,restanteRevisao:revisao,seloRestante},cabecalho(slot));
    }catch(e){abortar(e);}
   };
  }catch(e){if(tx)abortar(e);else reject(e);}
 });
 return {slot,revisao,integridade:true,universo,plano,metricas:{segmentosGravados:novos.size,segmentosReutilizados:plano.segmentos.size-novos.size,segmentosRemovidos:anterior?[...anterior.plano.segmentos.keys()].filter(ano=>!plano.segmentos.has(ano)).length:0}};
}
