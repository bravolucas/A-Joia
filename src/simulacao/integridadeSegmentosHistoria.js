// Verificação de corrupção acidental, não assinatura contra adulteração maliciosa.
// Hash por blocos de 4 MiB: evita materializar o arquivo compactado inteiro
// num ArrayBuffer adicional. A raiz inclui formato e tamanho original.
import {blobJsonHistoricoIncremental} from './serializacaoHistoricaIncremental.js';
const BLOCO=4*1024*1024;
const hex=buf=>Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');
const sha=async dados=>{
 if(!globalThis.crypto?.subtle)throw Error('SHA-256 indisponível neste ambiente.');
 return hex(await globalThis.crypto.subtle.digest('SHA-256',dados));
};
export const seloValidoHistoria=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
export async function selarRegistroHistorico(registro){
 if(!registro||typeof registro!=='object')throw Error('Registro histórico ausente.');
 let blob,formato,originais;
 if(registro.formatoArquivo==='ajoia-universo-gzip-v1'||registro.formatoArquivo==='ajoia-universo-json-v1'){
  if(!Number.isSafeInteger(registro.bytesOriginais)||registro.bytesOriginais<=0||!(registro.dados instanceof Blob||registro.dados instanceof ArrayBuffer))throw Error('Registro histórico codificado inválido.');
  blob=registro.dados instanceof Blob?registro.dados:new Blob([registro.dados]);
  formato=registro.formatoArquivo;originais=registro.bytesOriginais;
 }else{
  if(!registro.versao||registro.formatoArquivo)throw Error('Registro histórico inválido.');
  blob=blobJsonHistoricoIncremental(registro).blob;formato='objeto-json';originais=blob.size;
 }
 const hashes=[];
 for(let i=0;i<blob.size;i+=BLOCO)hashes.push(await sha(await blob.slice(i,i+BLOCO).arrayBuffer()));
 return sha(new TextEncoder().encode(JSON.stringify(['ajoia-selo-blocos-v1',BLOCO,formato,originais,blob.size,hashes])));
}
export async function verificarRegistroHistorico(registro,esperado){
 if(!seloValidoHistoria(esperado))throw Error('Selo histórico inválido.');
 if(!registro||await selarRegistroHistorico(registro)!==esperado)throw Error('Integridade histórica divergente.');
 return registro;
}
