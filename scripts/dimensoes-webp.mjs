// Validação dos cabeçalhos WebP estáticos RIFF, VP8, VP8L e VP8X.
export function dimensoesWebP(bytes){
 if(!Buffer.isBuffer(bytes)||bytes.length<20||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'||bytes.readUInt32LE(4)+8!==bytes.length)throw Error('WebP/RIFF inválido');
 let dimensoes=null,canvas=null;
 for(let i=12;i<bytes.length;){
  if(i+8>bytes.length)throw Error('Chunk WebP truncado');
  const tipo=bytes.toString('ascii',i,i+4),n=bytes.readUInt32LE(i+4),p=i+8,proximo=p+n+(n%2);
  if(proximo>bytes.length)throw Error('Chunk WebP truncado');
  if(tipo==='ANIM'||tipo==='ANMF')throw Error('Cenário animado não permitido');
  if(tipo==='VP8X'){
   if(n!==10||canvas||(bytes[p]&2))throw Error('VP8X inválido ou animado');
   canvas=[1+bytes.readUIntLE(p+4,3),1+bytes.readUIntLE(p+7,3)];
  }
  if(tipo==='VP8 '||tipo==='VP8L'){
   if(dimensoes)throw Error('Múltiplas imagens WebP');
   if(tipo==='VP8 '){
    if(n<10||(bytes[p]&1)||bytes.readUIntLE(p+3,3)!==0x2a019d)throw Error('VP8 inválido');
    dimensoes=[bytes.readUInt16LE(p+6)&0x3fff,bytes.readUInt16LE(p+8)&0x3fff];
   }else{
    if(n<5||bytes[p]!==0x2f)throw Error('VP8L inválido');
    const v=bytes.readUInt32LE(p+1);
    if(v>>>29)throw Error('VP8L versão inválida');
    dimensoes=[1+(v&0x3fff),1+((v>>>14)&0x3fff)];
   }
  }
  i=proximo;
 }
 if(!dimensoes||dimensoes.some(n=>n<=0)||canvas&&canvas.some((n,i)=>n!==dimensoes[i]))throw Error('Dimensões WebP inválidas');
 return dimensoes;
}
