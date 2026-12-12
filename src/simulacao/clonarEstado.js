/** Copia os dados JSON da carreira sem serializar e reler milhares de atletas.
 * O arquivo é imutável: cada fechamento cria novos mapas e novas linhas.
 * O histórico sazonal dos atletas (`historicoTemporadas`) também é só de
 * cópia na escrita: registrarHistoricoTemporada devolve sempre uma lista nova
 * com tuplas novas, e nada altera uma tupla gravada. Numa carreira longa ele é
 * metade dos nós do mundo (~1 milhão na 9ª temporada); copiá-lo a cada clique
 * dobrava o tempo do save.
 * As temporadas encerradas do treinador (`tecnico.temporadas`) seguem a mesma
 * regra: quem as altera copia a temporada e troca a entrada da lista. Cada uma
 * é copiada uma vez e a cópia (já normalizada) é reaproveitada enquanto o
 * objeto original for o mesmo; as duas últimas são sempre copiadas. Numa
 * carreira de 30 temporadas elas somam ~3,5 milhões de nós.
 * Esse reaproveitamento (`gravacao`) vale só para o snapshot da gravação, que
 * ninguém altera. Quem copia o estado para alterá-lo no lugar (por exemplo
 * proximaTemporadaTecnico) recebe uma cópia completa e isolada. */
const copiasTemporadas=new WeakMap();
const TEMPORADAS_SEMPRE_COPIADAS=2;
/** Registra `gravada` como a cópia de gravação de `viva`. Uso: a leitura do
 * save devolve uma cópia; as temporadas antigas dela continuam iguais às já
 * gravadas, que são imutáveis e normalizadas. Assim a 1ª gravação da sessão
 * não regrava todas. */
export function associarCopiaGravacao(viva,gravada){
 if(viva&&typeof viva==='object'&&gravada&&typeof gravada==='object')copiasTemporadas.set(viva,gravada);
}
export function clonarEstado(valor,{compartilharUniverso=true,gravacao=false}={}){
 const ativos=new WeakSet();
 function copiar(v,chave='',emArray=false,pai=''){
  if(compartilharUniverso&&chave==='universo'&&v?.versao)return v;
  if(gravacao&&compartilharUniverso&&chave==='historicoTemporadas'&&Array.isArray(v))return v;
  if(v===null)return null;
  const tipo=typeof v;
  if(tipo==='number')return Number.isFinite(v)?(v===0?0:v):null;
  if(tipo==='string'||tipo==='boolean')return v;
  if(tipo==='undefined'||tipo==='function'||tipo==='symbol')return emArray?null:undefined;
  if(tipo==='bigint')throw new TypeError('A carreira precisa conter somente dados JSON.');
  if(typeof v.toJSON==='function')return copiar(v.toJSON(chave),chave,emArray);
  if(ativos.has(v))throw new TypeError('A carreira não pode conter referências circulares.');
  ativos.add(v);
  let resultado;
  if(Array.isArray(v)){
   const limite=gravacao&&compartilharUniverso&&chave==='temporadas'&&pai==='tecnico'?v.length-TEMPORADAS_SEMPRE_COPIADAS:0;
   resultado=Array.from(v,(x,i)=>{
    if(i>=limite||!x||typeof x!=='object'||Array.isArray(x)||typeof x.toJSON==='function')return copiar(x,'',true);
    let copia=copiasTemporadas.get(x);if(!copia){copia=copiar(x,'',true);copiasTemporadas.set(x,copia);}
    return copia;
   });
  }
  else{
   resultado={};
   for(const key of Object.keys(v)){
    const item=copiar(v[key],key,false,chave);if(item===undefined)continue;
    if(key==='__proto__')Object.defineProperty(resultado,key,{value:item,enumerable:true,writable:true,configurable:true});
    else resultado[key]=item;
   }
  }
  ativos.delete(v);return resultado;
 }
 return copiar(valor);
}
