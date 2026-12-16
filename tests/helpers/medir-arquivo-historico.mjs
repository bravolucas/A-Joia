// Mede o payload, não a ocupação física do IndexedDB nem o pico de RAM.
export function medirArquivoHistoricoF16(arquivo,original){
 if(!Number.isSafeInteger(original)||original<1)throw Error('Tamanho original inválido');
 const formato=arquivo?.formatoArquivo??'objeto-json';
 let bytes,recipiente;
 if(formato==='objeto-json'){bytes=original;recipiente='objeto';}
 else{
  const dados=arquivo.dados;
  if(typeof Blob==='function'&&dados instanceof Blob){bytes=dados.size;recipiente='blob';}
  else if(dados instanceof ArrayBuffer||ArrayBuffer.isView(dados)){bytes=dados.byteLength;recipiente='buffer';}
  else throw Error('Recipiente de arquivo histórico desconhecido');
 }
 if(!Number.isSafeInteger(bytes)||bytes<1)throw Error('Tamanho de payload inválido');
 return {bytes,formato,recipiente,taxa:bytes/original};
}
