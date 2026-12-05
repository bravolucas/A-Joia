// Cache LRU de resultados e deduplicação de trabalhos ainda em processamento.
export function chaveRetrato({imagem,id,u,aparencia,grau,limparEscudo}){
 return JSON.stringify([imagem,id,aparencia?.modelo,u?.base,u?.secundaria,u?.detalhe,u?.padrao,aparencia?.tom,aparencia?.cabelo||'original',grau,!!limparEscudo]);
}
export function criarCacheRetratos({limite=12,maxBytes=16*1024*1024}={}){
 const prontos=new Map(),pendentes=new Map();let bytes=0;
 function obter(chave,produzir){
  if(prontos.has(chave)){
   const item=prontos.get(chave);prontos.delete(chave);prontos.set(chave,item);return Promise.resolve(item.valor);
  }
  if(pendentes.has(chave))return pendentes.get(chave);
  const promessa=Promise.resolve().then(produzir).then(valor=>{
   pendentes.delete(chave);
   // Limite conservador: strings podem ocupar até dois bytes por unidade UTF-16.
   const tamanho=typeof valor==='string'?valor.length*2:0;
   if(tamanho<=maxBytes&&limite>0){
    prontos.set(chave,{valor,tamanho});bytes+=tamanho;
    while(prontos.size>limite||bytes>maxBytes){const k=prontos.keys().next().value;bytes-=prontos.get(k).tamanho;prontos.delete(k);}
   }
   return valor;
  },erro=>{pendentes.delete(chave);throw erro;});
  pendentes.set(chave,promessa);return promessa;
 }
 return {obter,estado:()=>({prontos:prontos.size,pendentes:pendentes.size,bytes})};
}
