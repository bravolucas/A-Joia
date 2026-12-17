// Escolhe um cenário local somente quando ambas as variantes constam do
// manifesto revisado e do bundle. Não aceita URLs externas nem cria arquivos.
export function resolverCenarioDiamond(manifesto,arquivos,id,fallback){
 if(!/^r\d{2}-[a-z0-9-]+$/.test(id))return fallback;
 const escolher=largura=>{
  const nome=id+'-'+largura+'.webp';
  const fichas=Array.isArray(manifesto?.imagens)?manifesto.imagens.filter(x=>x?.arquivo===nome):[];
  const ficha=fichas.length===1?fichas[0]:null;
  const url=arquivos?.[nome];
  if(!ficha||ficha.distribuicaoPublicaRevisada!==true||ficha.usoNoJogoRevisado!==true||
   !/^[a-f0-9]{64}$/.test(ficha.sha256||'')||typeof url!=='string'||!/^\/(?!\/)[a-zA-Z0-9_./-]+\.webp$/.test(url)||url.split('/').includes('..'))return null;
  return url;
 };
 const desktop=escolher(1280),mobile=escolher(768);
 return desktop&&mobile?{desktop,mobile}:fallback;
}
