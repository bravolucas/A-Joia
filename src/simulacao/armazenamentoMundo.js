import {SAVES_DE_CARREIRA,SAVE_EXPRESS_ANUAL} from './chavesCarreira.js';
import {candidatoPontoHistoria,atualizarPontoHistoria} from './pontoRecuperacaoHistoria.js';
import {validarBackupHistoria} from './validarBackupHistoria.js';
import {clonarEstado,associarCopiaGravacao} from './clonarEstado.js';
import {serializarCarreira,lerCarreira} from './arquivoSave.js';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from './arquivoHistoricoGzip.js';
const BANCO='ajoia-carreiras',LOJA='saves';
let banco=null;
// "cache" contém a última intenção de gravação; "confirmados" rastreia o
// último snapshot aceito pelo IndexedDB para recuperar falhas de fila.
const cache=new Map(),confirmados=new Map(),pendentes=new Map();
const chavesRecuperacao=[...SAVES_DE_CARREIRA,'ajoia_desafios_v1',...['auto','1','2','3','4','5'].map(s=>`ajoia_save_${s}`)];
const falhasArquivos=new Map(),pontosHistoria=new Map();
// Índice leve dos slots ainda não abertos; nunca contém o universo nem o estado mutável.
const adiados=new Map();
const prefixoPonto=chave=>chave+'::checkpoint-v1::';
const chaveMetaPonto=chave=>prefixoPonto(chave)+'meta';
const ehPonto=k=>typeof k==='string'&&k.includes('::checkpoint-v1::');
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
/* Temporadas encerradas do treinador em registros próprios, uma por registro.
   Numa carreira longa elas são ~2/3 do registro principal, e o IndexedDB clona
   o registro inteiro a cada gravação. Elas só mudam por cópia na escrita, e a
   cópia de gravação reaproveita o mesmo objeto enquanto a original não muda
   (clonarEstado, gravacao): cada uma é regravada só quando muda. As duas
   últimas ficam sempre no principal. O estado em memória não muda; o registro
   guarda {temporadaSeparada: chave} na posição. Saves antigos continuam válidos. */
const TEMPORADAS_NO_PRINCIPAL=2;
const ehMarcadorTemporada=v=>v&&typeof v==='object'&&typeof v.temporadaSeparada==='string'&&Object.keys(v).length===1;
const temporadaSeparavel=v=>v&&typeof v==='object'&&!Array.isArray(v)&&!ehMarcadorTemporada(v);
function listasTemporadas(raiz){
 const out=[];
 for(const caminho of CAMINHOS){let alvo=raiz;for(const k of caminho)alvo=alvo?.[k];const lista=alvo?.tecnico?.temporadas;if(Array.isArray(lista))out.push({caminho,lista});}
 return out;
}
/** Toda referência a registro separado no principal: universo e temporadas. */
function referencias(raiz){
 const out=[];
 for(const {dono,campo} of portadores(raiz)){const v=dono[campo];if(ehMarcador(v))out.push({k:v.arquivoSeparado,temporada:false,trocar:x=>{dono[campo]=x;},marcar:k=>{dono[campo]={arquivoSeparado:k};}});}
 for(const {lista} of listasTemporadas(raiz))lista.forEach((v,i)=>{if(ehMarcadorTemporada(v))out.push({k:v.temporadaSeparada,temporada:true,trocar:x=>{lista[i]=x;},marcar:k=>{lista[i]={temporadaSeparada:k};}});});
 return out;
}
/** Junta os registros separados de volta no save (no lugar). Devolve false se faltar algum. */
function hidratar(valor,arquivos,chave=null){
 for(const {dono,campo} of portadores(valor)){
  const v=dono[campo];if(!ehMarcador(v))continue;
  if(chave!==null&&!v.arquivoSeparado.startsWith(chave+SEPARADOR))return false;
  const universo=arquivos.get(v.arquivoSeparado);if(!universo||typeof universo!=='object'||!universo.versao||ehMarcador(universo))return false;
  dono[campo]=universo;
 }
 for(const {lista} of listasTemporadas(valor))for(let i=0;i<lista.length;i++){
  const v=lista[i];if(!ehMarcadorTemporada(v))continue;
  if(chave!==null&&!v.temporadaSeparada.startsWith(chave+SEPARADOR))return false;
  const temporada=arquivos.get(v.temporadaSeparada);if(!temporadaSeparavel(temporada))return false;
  lista[i]=temporada;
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
 const temporadas=new Map();
 for(const {caminho,lista} of listasTemporadas(snapshot)){
  const limite=lista.length-TEMPORADAS_NO_PRINCIPAL;
  if(limite<=0||!lista.slice(0,limite).some(temporadaSeparavel))continue;
  let pai=copia;
  for(const passo of [...caminho,'tecnico']){pai[passo]=Array.isArray(pai[passo])?[...pai[passo]]:{...pai[passo]};pai=pai[passo];}
  const nova=[...lista];
  for(let i=0;i<limite;i++){
   if(!temporadaSeparavel(lista[i]))continue;
   const k=chave+SEPARADOR+[...caminho,'tecnico','temporadas',i].join('.');
   temporadas.set(k,lista[i]);nova[i]={temporadaSeparada:k};
  }
  pai.temporadas=nova;
 }
 return {registro:arquivos.size||temporadas.size?copia:snapshot,arquivos,temporadas};
}
export async function prepararArmazenamento({seletivo=false}={}){
 // Nova leitura não pode reutilizar referências confirmadas antigas.
 await aguardarSalvamentos();
 cache.clear();confirmados.clear();arquivosGravados.clear();falhasArquivos.clear();pontosHistoria.clear();adiados.clear();
 banco?.close();banco=null;
 if(!globalThis.indexedDB){
  if(typeof localStorage!=='undefined'&&Object.keys(localStorage).some(k=>localStorage.getItem(k)==='{"arquivoMundo":1}'))throw new Error('O armazenamento desta carreira está indisponível. Reabra o jogo em uma janela normal do navegador.');
  return;
 }
 try{
  banco=await new Promise((resolve,reject)=>{const r=indexedDB.open(BANCO,1);r.onupgradeneeded=()=>r.result.createObjectStore(LOJA);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Armazenamento ocupado.'));});
  const separados=new Map(),principais=new Map();
  // Consulta os principais e os cabeçalhos dos pontos; os arquivos separados
  // só entram na memória se um principal os referencia. Registros antigos
  // sem referência continuam no disco, sem leitura, decode ou exclusão.
  // Todos os gets permanecem na mesma transação readonly para evitar misturar
  // um principal de uma versão com o arquivo de outra aba.
  await new Promise((resolve,reject)=>{
   const tx=banco.transaction(LOJA,'readonly'),loja=tx.objectStore(LOJA),r=loja.openKeyCursor(),requisitados=new Set();
   r.onsuccess=()=>{const cursor=r.result;if(!cursor)return;const k=cursor.key;
    const meta=ehPonto(k)&&String(k).endsWith('::checkpoint-v1::meta');
    if(meta||!String(k).includes(SEPARADOR)){
     const g=loja.get(k);g.onsuccess=()=>{const v=g.result;
      if(meta){if(v?.versao===1&&k===chaveMetaPonto(v.chave))pontosHistoria.set(v.chave,v);return;}
      if(seletivo){if(v&&typeof v==='object')adiados.set(k,resumirPrincipal(v));return;}
      principais.set(k,v);
      for(const {k:arq} of referencias(v)){
       if(!arq.startsWith(k+SEPARADOR)||ehPonto(arq)||requisitados.has(arq))continue;
       requisitados.add(arq);
       const leitura=loja.get(arq);leitura.onsuccess=()=>{if(leitura.result!==undefined)separados.set(arq,leitura.result);};
      }
     };
    }cursor.continue();
   };tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Leitura interrompida.'));
  });
  // Um arquivo corrompido não deve impedir a abertura dos outros slots.
  for(const [k,v] of separados){try{separados.set(k,await decodificarArquivoHistorico(v));}catch{separados.delete(k);falhasArquivos.set(k,'Arquivo histórico ilegível.');}}
  for(const [chave,valor] of principais){
   // Registro principal sem o arquivo correspondente: tratado como save ilegível
   // (a verificação abaixo avisa o jogador sem apagar nada).
   if(!hidratar(valor,separados,chave)){falhasArquivos.set(chave,'Arquivo histórico ausente, inválido ou associado a outro save.');continue;}
   cache.set(chave,valor);confirmados.set(chave,valor);
  }
  // Só mantém referência em cache para universos dos principais hidratados.
  const referenciasConfirmadas=new Set();for(const valor of confirmados.values()){for(const {dono,campo} of portadores(valor))if(dono[campo]?.versao)referenciasConfirmadas.add(dono[campo]);for(const {lista} of listasTemporadas(valor))for(const t of lista)referenciasConfirmadas.add(t);}
  for(const [k,universo] of separados)if(referenciasConfirmadas.has(universo))arquivosGravados.set(k,universo);
 }catch{banco?.close();banco=null;adiados.clear();}
 if(typeof localStorage!=='undefined'){
  for(const chave of chavesRecuperacao){
   try{if(JSON.parse(localStorage.getItem(chave))?.arquivoMundo&&!cache.has(chave)&&!adiados.has(chave))throw new Error('ARQUIVO_INDISPONIVEL');}catch(e){if(e.message==='ARQUIVO_INDISPONIVEL')throw new Error('Não foi possível abrir os saves deste navegador. Recarregue a página para tentar novamente. Seus saves foram preservados.');}
  }
 }
}
// API piloto: a abertura seletiva não altera o contrato síncrono do jogo.
// O chamador precisa carregar um slot explicitamente antes de ler ou editar.
function resumirPrincipal(v){
 const c=v.c??v.carreira??v.ativo?.c??v.fim?.c;
 const r={nome:typeof (v.perfil?.nome??v.nome??c?.nome)==='string'?(v.perfil?.nome??v.nome??c?.nome):null,etapa:typeof v.etapa==='string'?v.etapa:null};
 // Resumo do modo Completo: apenas escalares, sem reter o cadastro ou o universo.
 if(v.carreira||v.fim?.c){const p=v.carreira??v.fim.c;Object.assign(r,{clube:p?.clube?.nome??(v.fim?'aposentado':'—'),idade:p?.idade??'—',temporadas:Array.isArray(v.temporadas)?v.temporadas.length:0,posicao:v.posicao??p?.posicao??'—',encerrada:!!v.fim,salvoEm:typeof v.salvoEm==='string'?v.salvoEm:null});}
 return r;
}
export function resumoPersistente(chave,storage=globalThis.localStorage){
 const txt=storage?.getItem(chave);if(!txt)return null;
 const cabecalho=lerCarreira(txt);
 if(!cabecalho?.arquivoMundo)return cabecalho?{...resumirPrincipal(cabecalho),status:'carregado'}:null;
 if(cache.has(chave))return {...resumirPrincipal(cache.get(chave)),status:'carregado'};
 if(adiados.has(chave))return {...adiados.get(chave),status:falhasArquivos.has(chave)?'indisponivel':'pendente'};
 return {nome:null,etapa:null,status:'indisponivel'};
}
export function carregarCarreiraPersistente(chave){
 if(cache.has(chave))return Promise.resolve(true);
 if(!adiados.has(chave))return Promise.reject(Error('Não há um registro adiado para esta carreira.'));
 const versao=geracao(chave);
 return enfileirar(chave,async()=>{
  if(cache.has(chave))return true;
  if(!banco||!adiados.has(chave)||geracao(chave)!==versao)throw Error('O estado da carreira mudou antes da abertura.');
  let principal;const separados=new Map(),requisitados=new Set();
  try{
   // Principal e referências são obtidos na mesma transação, inclusive em
   // uma nova aba; nenhuma leitura pode alcançar o checkpoint ou outro slot.
   await new Promise((resolve,reject)=>{
    const tx=banco.transaction(LOJA,'readonly'),loja=tx.objectStore(LOJA),req=loja.get(chave);
    req.onsuccess=()=>{
     principal=req.result;
     for(const {k} of referencias(principal)){
      if(!k.startsWith(chave+SEPARADOR)||ehPonto(k)||requisitados.has(k))continue;
      requisitados.add(k);const leitura=loja.get(k);
      leitura.onsuccess=()=>{if(leitura.result!==undefined)separados.set(k,leitura.result);};
     }
    };
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Leitura interrompida.'));
   });
   if(!principal||typeof principal!=='object')throw Error('Registro principal ausente.');
   for(const [k,v] of separados)separados.set(k,await decodificarArquivoHistorico(v));
   if(!hidratar(principal,separados,chave))throw Error('Arquivo histórico ausente, inválido ou associado a outro save.');
   if(geracao(chave)!==versao||!adiados.has(chave))throw Error('O estado da carreira mudou durante a abertura.');
   cache.set(chave,principal);confirmados.set(chave,principal);
   for(const [k,u] of separados)arquivosGravados.set(k,u);
   adiados.delete(chave);falhasArquivos.delete(chave);return true;
  }catch(erro){
   if(geracao(chave)===versao){falhasArquivos.set(chave,erro.message||'Arquivo histórico ilegível.');}
   throw erro;
  }
 });
}
/** Adaptador para rotas: somente registros adiados são abertos; slots locais
 * e vazios permanecem como estavam. Órfãos não são reativados automaticamente. */
export async function prepararSlotPersistente(chave){
 if(!adiados.has(chave))return false;
 await carregarCarreiraPersistente(chave);return true;
}
export async function descarregarCarreiraPersistente(chave){
 // Nunca liberar uma intenção ainda não confirmada. A fila inclui checkpoint.
 const fila=pendentes.get(chave);if(fila)await fila;
 if(pendentes.has(chave))return false;
 const valor=confirmados.get(chave);
 if(!valor||cache.get(chave)!==valor)return false;
 adiados.set(chave,resumirPrincipal(valor));
 cache.delete(chave);confirmados.delete(chave);
 for(const k of [...arquivosGravados.keys()])if(k.startsWith(chave+SEPARADOR))arquivosGravados.delete(k);
 return true;
}
function resolverPersistente(chave,storage){
 const txt=storage?.getItem(chave);if(!txt)return {valor:null,arquivo:false};
 const cabecalho=lerCarreira(txt);
 if(!cabecalho?.arquivoMundo)return {valor:cabecalho,arquivo:false};
 const salvo=cache.get(chave);if(!salvo&&adiados.has(chave))throw Error('Carreira ainda não carregada. Abra o arquivo antes de consultar.');
 if(!salvo)throw new Error('Não foi possível abrir o arquivo desta carreira. Recarregue o jogo para tentar novamente.');
 return {valor:salvo,arquivo:true};
}
export function lerPersistente(chave,storage=globalThis.localStorage){
 const {valor,arquivo}=resolverPersistente(chave,storage);
 // O arquivo histórico (universo) é imutável — cada fechamento cria objetos novos —
 // e fica compartilhado; o resto é copiado. Numa carreira longa ele passa de 50 MB:
 // duplicá-lo a cada leitura derrubava a aba no celular (recarga em loop).
 if(!arquivo)return valor;
 const copia=clonarEstado(valor),destino=listasTemporadas(copia);
 listasTemporadas(valor).forEach(({lista},j)=>{
  const nova=destino[j]?.lista;if(!nova||nova.length!==lista.length)return;
  for(let i=0;i<lista.length-TEMPORADAS_NO_PRINCIPAL;i++)if(temporadaSeparavel(lista[i]))associarCopiaGravacao(nova[i],lista[i]);
 });
 return copia;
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
export function gravarPersistente(chave,valor,storage=globalThis.localStorage,{compressaoDireta=true}={}){
 if(storage===globalThis.localStorage&&adiados.has(chave))throw Error('Abra a carreira existente antes de salvar. Nenhum registro foi alterado.');
 // O Treinador Express também mantém um mundo persistente: universoCompacto,
 // mercadoTecnicosIA e edições acumuladas. O formato antigo gravava tudo no
 // localStorage e atingia a cota antes da aposentadoria.
 const expressTecnico=chave===SAVE_EXPRESS_ANUAL&&!!valor?.tecnicoExpress;
 const temArquivo=expressTecnico||[valor?.ativo?.c,valor?.c,valor?.carreira,valor].some(c=>c?.universo||c?.tecnico?.universo||c?.mundo?.jogadores)||confirmados.has(chave);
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
 const snapshot=clonarEstado(valor,{gravacao:true}),versao=geracao(chave);
 const vigente=()=>geracao(chave)===versao;
 cache.set(chave,snapshot);
 const tarefa=async()=>{
  const {registro,arquivos,temporadas}=separarArquivos(chave,snapshot);
  const novos=[...arquivos].filter(([k,u])=>arquivosGravados.get(k)!==u);
  const temporadasNovas=[...temporadas].filter(([k,t])=>arquivosGravados.get(k)!==t);
  const historiaV2=[snapshot?.c,snapshot?.carreira,snapshot?.ativo?.c,snapshot].some(c=>c?.tecnico?.motorTecnicoVersao===2);
  // Fora da transação: aguardar streams dentro de IDB poderia encerrá-la.
  const gravaveis=[];for(const [k,u] of novos)gravaveis.push([k,historiaV2?await codificarArquivoHistorico(u,{compressaoDireta}):u]);
  return new Promise((resolve,reject)=>{
  let tx,erroGravacao,encerrada=false;
  const falhar=erro=>{
   if(encerrada)return;encerrada=true;
   if(vigente()){restaurarCacheSeUltima(chave,snapshot);comunicar(chave,erro.message);}
   reject(erro);
  };
  const abortar=erro=>{
   erroGravacao??=erro;
   // Só libera a fila após o rollback real, quando há transação ativa.
   // Se a transação já encerrou, não existe rollback a aguardar.
   try{if(!tx){falhar(erroGravacao);return;}tx.abort();}
   catch{falhar(erroGravacao);}
  };
  try{
   tx=banco.transaction(LOJA,'readwrite');const loja=tx.objectStore(LOJA);
   tx.oncomplete=()=>{
    if(encerrada)return;
    if(erroGravacao){falhar(erroGravacao);return;}
    for(const [k,u] of [...novos,...temporadasNovas])arquivosGravados.set(k,u);
    if(!vigente()){encerrada=true;resolve(false);return;}
    try{if(localStorage.getItem(chave)!=='{"arquivoMundo":1}')localStorage.setItem(chave,JSON.stringify({arquivoMundo:1}));confirmados.set(chave,snapshot);comunicar(chave);encerrada=true;resolve(true);}
    catch(e){falhar(e);}
   };
   // O evento error pode ocorrer antes do rollback. Mantém o erro original;
   // onabort é o ponto de confirmação de que nenhuma gravação foi aplicada.
   tx.onerror=e=>{erroGravacao??=e.target?.error||tx.error||new Error('Não foi possível salvar a carreira.');};
   tx.onabort=()=>falhar(erroGravacao||tx.error||new Error('Gravação interrompida.'));
   const itens=[...gravaveis,...temporadasNovas,[chave,registro]];
   let i=0;
   const gravarProximo=()=>{
    if(i>=itens.length||encerrada||erroGravacao)return;
    const [k,u]=itens[i++];
    try{const pedido=loja.put(u,k);pedido.onsuccess=gravarProximo;}
    catch(erro){abortar(erro);}
   };
   gravarProximo();
  }catch(erro){abortar(erro);}
 });};
 return {ok:true,pendente:enfileirar(chave,async()=>{
  let ok;try{ok=await tarefa();}catch(erro){if(vigente()&&cache.get(chave)===snapshot){restaurarCacheSeUltima(chave,snapshot);comunicar(chave,erro.message);}throw erro;}
  // Falha de backup nunca invalida a gravação principal já confirmada.
  const candidato=ok&&vigente()?candidatoPontoHistoria(chave,snapshot):null;
  if(atualizarPontoHistoria(pontosHistoria.get(chave),candidato)){
   try{await gravarPontoHistoria(chave,candidato);}catch(erro){if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('ajoia-ponto-recuperacao',{detail:{chave,erro:erro.message}}));}
  }
  return ok;
 })};
}
export function apagarPersistente(chave){
 localStorage.removeItem(chave);
 geracoes.set(chave,geracao(chave)+1);
 cache.delete(chave);confirmados.delete(chave);pontosHistoria.delete(chave);adiados.delete(chave);falhasArquivos.delete(chave);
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
export const _arquivoSeparado={separarArquivos,hidratar,ehMarcador,ehMarcadorTemporada};


/** Diagnóstico somente leitura. Nunca troca marcador nem restaura por inferência. */
export function diagnosticarRecuperacao(storage=globalThis.localStorage){
 return chavesRecuperacao.flatMap(chave=>{
  let txt;try{txt=storage?.getItem(chave);}catch{return [{chave,status:'indisponivel',motivo:'Não foi possível consultar o armazenamento local.',fontes:[]}];}
  const bancoConfirmado=confirmados.has(chave),fontes=[];
  let status='legivel',motivo=null;
  if(txt!==null&&txt!==undefined){
   try{
    const valor=lerCarreira(txt);
    if(valor?.arquivoMundo){if(bancoConfirmado)fontes.push('indexeddb');else if(adiados.has(chave)&&!falhasArquivos.has(chave)){status='pendente';motivo='Arquivo ainda não aberto; carregue a carreira para verificar.';}else{status='indisponivel';motivo=falhasArquivos.get(chave)||'Registro principal ou arquivo histórico indisponível.';}}
    else if(valor&&typeof valor==='object'){fontes.push('localstorage');if(bancoConfirmado)fontes.push('indexeddb');}
    else {status='indisponivel';motivo='Formato de save não reconhecido.';}
   }catch{status='indisponivel';motivo='Save local ilegível.';if(bancoConfirmado)fontes.push('indexeddb');}
  }else if(adiados.has(chave)&&!falhasArquivos.has(chave)){status='pendente';motivo='Registro sem marcador local, ainda não aberto.';}
  else if(bancoConfirmado){status='orfao';motivo='Registro do banco sem marcador local; exportação disponível sem reativar a carreira.';fontes.push('indexeddb');}
  else if(falhasArquivos.has(chave)){status='indisponivel';motivo=falhasArquivos.get(chave);}
  else return [];
  return [{chave,status,motivo,fontes}];
 });
}
export function snapshotRecuperacao(chave,fonte,storage=globalThis.localStorage){
 if(!diagnosticarRecuperacao(storage).find(x=>x.chave===chave&&x.fontes.includes(fonte)))throw Error('Não há uma cópia legível nesta origem.');
 const valor=fonte==='indexeddb'?confirmados.get(chave):lerCarreira(storage.getItem(chave));
 return clonarEstado(valor);
}


// Recuperação explícita de um slot adiado, inclusive sem marcador local.
// Não reativa o save, não escreve no banco e não carrega os outros slots.
export async function snapshotRecuperacaoSobDemanda(chave,fonte,storage=globalThis.localStorage){
 if(fonte==='indexeddb'&&adiados.has(chave)){
  if(storage!==globalThis.localStorage||!chavesRecuperacao.includes(chave))throw Error('Origem de recuperação inválida.');
  await carregarCarreiraPersistente(chave);
 }
 return snapshotRecuperacao(chave,fonte,storage);
}


/** Restaura só em slot vazio. add() e verificação de prefixo na mesma
 * transação impedem substituir registros inclusive órfãos. */
export async function importarBackupHistoria(valor){
 const resumo=validarBackupHistoria(valor),chave=resumo.chave;
 if(!banco)throw Error('IndexedDB indisponível. Nenhuma carreira foi alterada.');
 if(localStorage.getItem(chave)!==null||cache.has(chave)||confirmados.has(chave)||adiados.has(chave)||pendentes.has(chave)||falhasArquivos.has(chave))throw Error('O destino já contém uma carreira ou registro. Use outro perfil de navegador com o slot vazio.');
 const snapshot=clonarEstado(valor),versao=geracao(chave),{registro,arquivos,temporadas}=separarArquivos(chave,snapshot),gravaveis=[];
 for(const [k,u] of arquivos)gravaveis.push([k,await codificarArquivoHistorico(u)]);
 gravaveis.push(...temporadas);
 return enfileirar(chave,async()=>{
  if(geracao(chave)!==versao||localStorage.getItem(chave)!==null||cache.has(chave)||confirmados.has(chave)||adiados.has(chave)||falhasArquivos.has(chave))throw Error('O destino não está mais vazio.');
  await new Promise((resolve,reject)=>{
   let tx,erro;
   try{
    tx=banco.transaction(LOJA,'readwrite');const loja=tx.objectStore(LOJA);
    const principal=loja.count(chave),separados=loja.count(IDBKeyRange.bound(chave+SEPARADOR,chave+SEPARADOR+'\uffff'));
    separados.onsuccess=()=>{
     try{
      if(principal.result||separados.result||localStorage.getItem(chave)!==null){erro=Error('O destino contém registros existentes, inclusive arquivos órfãos.');tx.abort();return;}
      // Um arquivo grande não deve desativar a transação enquanto os
      // próximos requests ainda estão sendo enfileirados.
      const itens=[...gravaveis,[chave,registro]];
      let i=0;
      const adicionar=()=>{
       if(i>=itens.length)return;
       const [k,u]=itens[i++];
       try{const req=loja.add(u,k);req.onsuccess=adicionar;}
       catch(e){erro=e;try{tx.abort();}catch{}}
      };
      adicionar();
     }catch(e){erro=e;try{tx.abort();}catch{}}
    };
   }catch(e){try{tx?.abort();}catch{}reject(e);return;}
   tx.oncomplete=resolve;tx.onabort=()=>reject(erro||tx.error||Error('Importação interrompida.'));tx.onerror=e=>{erro??=e.target?.error||tx.error||Error('Falha de gravação.');};
  });
  confirmados.set(chave,snapshot);cache.set(chave,snapshot);for(const [k,u] of [...arquivos,...temporadas])arquivosGravados.set(k,u);
  // Marcador vem depois do commit: se falhar, fica cópia órfã exportável,
  // não se apaga o banco nem se sobrescreve um marcador recém-criado.
  try{if(geracao(chave)!==versao||localStorage.getItem(chave)!==null)throw Error('Destino alterado.');localStorage.setItem(chave,'{"arquivoMundo":1}');}
  catch{throw Error('O backup foi gravado no banco, mas não ativado. A cópia permanece disponível para exportação; não apague dados do navegador.');}
  comunicar(chave);return resumo;
 });
}


/** Copia o registro confirmado e os arquivos já codificados, sem descompactar
 * nem recomprimir o universo. A transação troca o ponto inteiro ou nenhum. */
async function gravarPontoHistoria(chave,candidato){
 const prefixo=prefixoPonto(chave),meta=chaveMetaPonto(chave);
 let salvo=null;
 await new Promise((resolve,reject)=>{
  let tx,erro;
  try{
   tx=banco.transaction(LOJA,'readwrite');const loja=tx.objectStore(LOJA);
   const m=loja.get(meta),r=loja.get(chave);
   r.onsuccess=()=>{
    try{
     if(!atualizarPontoHistoria(m.result,candidato)){salvo=m.result;return;}
     const principal=r.result,t=principal?.c?.tecnico;
     // O registro pode ter sido trocado por outra aba depois do commit.
     if(principal?.c?.codigo!==candidato.codigo||t?.ano!==candidato.anoCarreira||t?.temporadas?.at(-1)?.ano!==candidato.ano||!['resultado','aposentado'].includes(t?.fase))return;
     const refs=new Map();
     for(const ref of referencias(principal)){
      if(!ref.k.startsWith(chave+SEPARADOR)||ehPonto(ref.k))throw Error('Referência de histórico inválida.');
      const k=refs.get(ref.k)||prefixo+(ref.temporada?'temporada-':'arquivo-')+refs.size;
      refs.set(ref.k,k);ref.marcar(k);
     }
     loja.delete(IDBKeyRange.bound(prefixo,prefixo+'\uffff'));
     for(const [origem,destino] of refs){
      const arq=loja.get(origem);arq.onsuccess=()=>{try{if(!arq.result)throw Error('Registro histórico não localizado.');loja.put(arq.result,destino);}catch(e){erro=e;try{tx.abort();}catch{}}};
     }
     loja.put(principal,prefixo+'principal');loja.put(candidato,meta);salvo=candidato;
    }catch(e){erro=e;try{tx.abort();}catch{}}
   };
  }catch(e){try{tx?.abort();}catch{}reject(e);return;}
  tx.oncomplete=resolve;tx.onabort=()=>reject(erro||tx.error||Error('Ponto de recuperação interrompido.'));tx.onerror=()=>reject(erro||tx.error||Error('Falha no ponto de recuperação.'));
 });
 if(salvo)pontosHistoria.set(chave,salvo);
}
export function listarPontosRecuperacaoHistoria(){
 return [...pontosHistoria.values()].map(x=>({...x}));
}
export async function exportarPontoRecuperacaoHistoria(chave){
 if(!banco||!pontosHistoria.has(chave))throw Error('Ponto de recuperação indisponível.');
 const prefixo=prefixoPonto(chave),arquivos=new Map();
 let principal,meta;
 await new Promise((resolve,reject)=>{
  const tx=banco.transaction(LOJA,'readonly'),loja=tx.objectStore(LOJA),r=loja.openCursor(IDBKeyRange.bound(prefixo,prefixo+'\uffff'));
  r.onsuccess=()=>{const cursor=r.result;if(!cursor)return;
   if(cursor.key===prefixo+'principal')principal=cursor.value;
   else if(cursor.key===chaveMetaPonto(chave))meta=cursor.value;
   else arquivos.set(cursor.key,cursor.value);
   cursor.continue();
  };tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Leitura interrompida.'));
 });
 if(!principal||meta?.versao!==1||meta.chave!==chave)throw Error('Ponto de recuperação incompleto.');
 for(const {k} of referencias(principal))if(!k.startsWith(prefixo))throw Error('Ponto contém referência externa.');
 for(const [k,v] of arquivos)arquivos.set(k,await decodificarArquivoHistorico(v));
 if(!hidratar(principal,arquivos,chave))throw Error('Histórico do ponto de recuperação indisponível.');
 const prova=candidatoPontoHistoria(chave,principal);
 if(!prova||prova.codigo!==meta.codigo||prova.ano!==meta.ano)throw Error('Identidade do ponto incompatível.');
 return principal;
}
