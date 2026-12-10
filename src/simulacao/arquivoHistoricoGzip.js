import {blobJsonHistoricoIncremental,fluxoJsonHistorico} from './serializacaoHistoricaIncremental.js';
// Compressão sem perdas do arquivo histórico imutável, não do estado em edição.
// Sem suporte nativo, mantém o formato original; nunca descarta dados.
const FORMATO='ajoia-universo-gzip-v1';
const LIMIAR=256*1024;
export const LIMIAR_BLOB_HISTORIA=16*1024*1024;
const FORMATO_JSON='ajoia-universo-json-v1';
export async function codificarArquivoHistorico(universo,{limiarBlob=LIMIAR_BLOB_HISTORIA,serializacaoIncremental=false,compressaoDireta=false}={}){
 // Caminho opt-in: comprime diretamente o fluxo, sem reter o JSON bruto.
 // Se não compensar, se falhar ou faltar suporte, usa o caminho original.
 if(compressaoDireta&&typeof CompressionStream==='function'&&typeof DecompressionStream==='function'){
  try{
   const {fluxo,medidas}=fluxoJsonHistorico(universo);
   const compactado=await new Response(fluxo.pipeThrough(new CompressionStream('gzip'))).blob();
   if(!medidas.concluido)throw Error('Fluxo histórico incompleto.');
   if(medidas.caracteres<LIMIAR)return universo;
   if(compactado.size<medidas.bytes*.9){
    const dados=compactado.size>=limiarBlob?compactado:await compactado.arrayBuffer();
    return {formatoArquivo:FORMATO,dados,bytesOriginais:medidas.bytes};
   }
  }catch{/* Não publica arquivo parcial; fallback nativo. */}
  serializacaoIncremental=false;
 }
 let fonte;
 try{
  if(serializacaoIncremental){
   const {blob,caracteres}=blobJsonHistoricoIncremental(universo);
   if(caracteres<LIMIAR)return universo;
   fonte=blob;
  }else{
   const json=JSON.stringify(universo);
   if(json.length<LIMIAR)return universo;
   // Blob faz a codificação UTF-8; não aloca antes um Uint8Array do universo inteiro.
   fonte=new Blob([json]);
  }
  if(typeof CompressionStream!=='function'||typeof DecompressionStream!=='function')return fonte.size>=limiarBlob?{formatoArquivo:FORMATO_JSON,dados:fonte,bytesOriginais:fonte.size}:universo;
  const compactado=await new Response(fonte.stream().pipeThrough(new CompressionStream('gzip'))).blob();
  if(compactado.size>=fonte.size*.9)return fonte.size>=limiarBlob?{formatoArquivo:FORMATO_JSON,dados:fonte,bytesOriginais:fonte.size}:universo;
  // Blob grande fica fora do valor estruturado inline do IndexedDB. Arquivos
  // menores continuam no ArrayBuffer de gzip-v1, sem migração obrigatória.
  const dados=compactado.size>=limiarBlob?compactado:await compactado.arrayBuffer();
  return {formatoArquivo:FORMATO,dados,bytesOriginais:fonte.size};
 }catch{return fonte?.size>=limiarBlob?{formatoArquivo:FORMATO_JSON,dados:fonte,bytesOriginais:fonte.size}:universo;}
}
export async function decodificarArquivoHistorico(registro){
 if(registro?.formatoArquivo!==FORMATO&&registro?.formatoArquivo!==FORMATO_JSON)return registro;
 if(registro.formatoArquivo===FORMATO&&typeof DecompressionStream!=='function')throw new Error('Este navegador não consegue abrir o arquivo histórico compactado.');
 if(!Number.isSafeInteger(registro.bytesOriginais)||registro.bytesOriginais<=0)throw Error('Tamanho do arquivo histórico inválido.');
 const fonte=registro.dados instanceof Blob?registro.dados:new Blob([registro.dados]);
 const fluxo=fonte.stream();
 const leitor=(registro.formatoArquivo===FORMATO?fluxo.pipeThrough(new DecompressionStream('gzip')):fluxo).getReader();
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
