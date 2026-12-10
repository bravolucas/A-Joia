// LRU experimental: orçamento em bytes JSON UTF-8, não uma promessa de heap real.
export function criarCacheSegmentosHistoria({maxAnos=3,maxBytes=12*1024*1024}={}){
 if(!Number.isSafeInteger(maxAnos)||maxAnos<0||!Number.isSafeInteger(maxBytes)||maxBytes<0)throw Error('Limites do cache inválidos.');
 const entradas=new Map();let bytes=0,acertos=0,faltas=0,expulsoes=0,geracao=0;
 const chave=(slot,ano,rev)=>JSON.stringify([slot,ano,rev]);
 function retirar(k){const e=entradas.get(k);if(!e)return;bytes-=e.bytes;entradas.delete(k);}
 return {
  consultar(slot,ano,rev){
   const k=chave(slot,ano,rev),e=entradas.get(k);
   if(!e){faltas++;return null;}
   acertos++;entradas.delete(k);entradas.set(k,e);return e.valor;
  },
  guardar(slot,ano,rev,valor,tamanho,geracaoLeitura=geracao){
   if(geracaoLeitura!==geracao||!maxAnos||!Number.isSafeInteger(tamanho)||tamanho<=0||tamanho>maxBytes)return false;
   const k=chave(slot,ano,rev);
   retirar(k);
   // Um ano só precisa de uma revisão em cache.
   for(const [id,e] of entradas)if(e.slot===slot&&e.ano===ano)retirar(id);
   entradas.set(k,{slot,ano,valor,bytes:tamanho});bytes+=tamanho;
   while(entradas.size>maxAnos||bytes>maxBytes){retirar(entradas.keys().next().value);expulsoes++;}
   return entradas.has(k);
  },
  invalidar(slot,ano,rev){retirar(chave(slot,ano,rev));},
  limpar(slot){geracao++;for(const [k,e] of entradas)if(slot===undefined||e.slot===slot)retirar(k);},
  geracao:()=>geracao,
  metricas:()=>({anos:entradas.size,bytes,acertos,faltas,expulsoes,maxAnos,maxBytes})
 };
}
