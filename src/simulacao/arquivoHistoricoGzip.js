// Compressão sem perdas do arquivo histórico imutável, não do estado em edição.
// Sem suporte nativo, mantém o formato original; nunca descarta dados.
const FORMATO='ajoia-universo-gzip-v1';
const LIMIAR=256*1024;
export async function codificarArquivoHistorico(universo){
 if(typeof CompressionStream!=='function'||typeof DecompressionStream!=='function')return universo;
 try{
  const json=JSON.stringify(universo);
  if(json.length<LIMIAR)return universo;
  const bytes=new TextEncoder().encode(json);
  const dados=await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
  if(dados.byteLength>=bytes.byteLength*.9)return universo;
  return {formatoArquivo:FORMATO,dados,bytesOriginais:bytes.byteLength};
 }catch{return universo;}
}
export async function decodificarArquivoHistorico(registro){
 if(registro?.formatoArquivo!==FORMATO)return registro;
 if(typeof DecompressionStream!=='function')throw new Error('Este navegador não consegue abrir o arquivo histórico compactado.');
 const buffer=await new Response(new Blob([registro.dados]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 if(buffer.byteLength!==registro.bytesOriginais)throw new Error('Arquivo histórico incompleto.');
 const valor=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer));
 if(!valor?.versao)throw new Error('Arquivo histórico inválido.');
 return valor;
}
