// Compressão sem perdas do arquivo histórico imutável, não do estado em edição.
// Sem suporte nativo, mantém o formato original; nunca descarta dados.
const FORMATO='ajoia-universo-gzip-v1';
const LIMIAR=256*1024;
export async function codificarArquivoHistorico(universo){
 if(typeof CompressionStream!=='function'||typeof DecompressionStream!=='function')return universo;
 try{
  const json=JSON.stringify(universo);
  if(json.length<LIMIAR)return universo;
  // Blob faz a codificação UTF-8; não aloca antes um Uint8Array do universo inteiro.
  const fonte=new Blob([json]);
  const dados=await new Response(fonte.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  if(dados.byteLength>=fonte.size*.9)return universo;
  return {formatoArquivo:FORMATO,dados,bytesOriginais:fonte.size};
 }catch{return universo;}
}
export async function decodificarArquivoHistorico(registro){
 if(registro?.formatoArquivo!==FORMATO)return registro;
 if(typeof DecompressionStream!=='function')throw new Error('Este navegador não consegue abrir o arquivo histórico compactado.');
 if(!Number.isSafeInteger(registro.bytesOriginais)||registro.bytesOriginais<=0)throw Error('Tamanho do arquivo histórico inválido.');
 const leitor=new Blob([registro.dados]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 const decoder=new TextDecoder('utf-8',{fatal:true}),partes=[];
 let bytes=0;
 try{
  for(;;){
   const {done,value}=await leitor.read();if(done)break;
   bytes+=value.byteLength;
   if(bytes>registro.bytesOriginais)throw Error('Tamanho do arquivo histórico incompatível.');
   partes.push(decoder.decode(value,{stream:true}));
  }
  partes.push(decoder.decode());
  if(bytes!==registro.bytesOriginais)throw Error('Arquivo histórico incompleto.');
 }catch(e){try{await leitor.cancel();}catch{}throw e;}
 finally{leitor.releaseLock();}
 // Não materializa um ArrayBuffer descompactado de centenas de MB.
 const valor=JSON.parse(partes.join(''));
 if(!valor?.versao)throw new Error('Arquivo histórico inválido.');
 return valor;
}
