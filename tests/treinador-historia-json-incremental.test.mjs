import test from 'node:test';
import assert from 'node:assert/strict';
import {blobJsonHistoricoIncremental,fluxoJsonHistorico} from '../src/simulacao/serializacaoHistoricaIncremental.js';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from '../src/simulacao/arquivoHistoricoGzip.js';
import {gunzipSync} from 'node:zlib';
const arquivo={versao:1,anos:[2026,2027],atletas:{'10':{nome:'João ⚽',historico:[null,12]},'2':{nome:'日本語',historico:[undefined,NaN]}},edicoes:[{ano:2026,clubes:['São Paulo','Grêmio'],sumula:'Gols 🏆 '.repeat(70000)}]};
test('JSON incremental conserva bytes, ordem, escapes e Unicode em limites pequenos',async()=>{
 const u={...arquivo,especial:{'a"b':undefined,'__teste':null,zero:-0,numero:Infinity,emoji:'🎉',isolado:'\ud800'},lista:[,undefined,null,0,false,{toJSON(k){return k;}}]};
 const esperado=JSON.stringify(u);
 for(const alvo of [1,23,1024,256*1024]){
  const {blob,caracteres}=blobJsonHistoricoIncremental(u,{alvo});
  assert.equal(caracteres,esperado.length);assert.equal(blob.size,Buffer.byteLength(esperado));assert.equal(await blob.text(),esperado);
 }
});
test('gzip incremental mantém formato e conteúdo exato do caminho original',async()=>{
 const a=await codificarArquivoHistorico(arquivo,{limiarBlob:1});
 const b=await codificarArquivoHistorico(arquivo,{limiarBlob:1,serializacaoIncremental:true});
 assert.equal(a.formatoArquivo,b.formatoArquivo);assert.equal(a.bytesOriginais,b.bytesOriginais);
 assert.equal(gunzipSync(Buffer.from(await b.dados.arrayBuffer())).toString(),JSON.stringify(arquivo));
 assert.deepEqual(await decodificarArquivoHistorico(b),JSON.parse(JSON.stringify(arquivo)));
 const pequeno={versao:1,anos:[]};assert.equal(await codificarArquivoHistorico(pequeno,{serializacaoIncremental:true}),pequeno);
});
test('fallback sem compressão e leitura JSON Blob preservam histórico',async()=>{
 const antes=globalThis.CompressionStream;
 try{
  globalThis.CompressionStream=undefined;
  const b=await codificarArquivoHistorico(arquivo,{limiarBlob:1,serializacaoIncremental:true});
  assert.equal(b.formatoArquivo,'ajoia-universo-json-v1');
  assert.equal(await b.dados.text(),JSON.stringify(arquivo));
  assert.deepEqual(await decodificarArquivoHistorico(b),JSON.parse(JSON.stringify(arquivo)));
 }finally{globalThis.CompressionStream=antes;}
});
test('referência circular não se transforma em histórico parcial',()=>{
 const u={versao:1};u.circular=u;assert.throws(()=>blobJsonHistoricoIncremental(u),TypeError);
});
test('serialização nativa continua para raiz com toJSON',async()=>{
 const u={toJSON(k){return {versao:1,chave:k,anos:[2026]};}};
 assert.equal(await blobJsonHistoricoIncremental(u).blob.text(),JSON.stringify(u));
});

test('fluxo direto preserva bytes e ordem com Unicode e fragmentos grandes',async()=>{
 const u={...arquivo,extras:{emoji:'🧤',nome:'São Paulo',ausente:undefined},lista:[,null,0,false]};
 const esperado=JSON.stringify(u);
 for(const alvo of [1,17,256*1024]){
  const {fluxo,medidas}=fluxoJsonHistorico(u,{alvo});
  assert.equal(await new Response(fluxo).text(),esperado);
  assert.deepEqual(medidas,{bytes:Buffer.byteLength(esperado),caracteres:esperado.length,concluido:true});
 }
});
test('compressão direta usa gzip-v1 e lê arquivos antigos sem migração',async()=>{
 const a=await codificarArquivoHistorico(arquivo,{limiarBlob:1});
 const b=await codificarArquivoHistorico(arquivo,{limiarBlob:1,compressaoDireta:true});
 assert.equal(b.formatoArquivo,a.formatoArquivo);assert.equal(b.bytesOriginais,a.bytesOriginais);
 assert.equal(gunzipSync(Buffer.from(await b.dados.arrayBuffer())).toString(),JSON.stringify(arquivo));
 assert.deepEqual(await decodificarArquivoHistorico(b),JSON.parse(JSON.stringify(arquivo)));
 const pequeno={versao:1,anos:[]};assert.equal(await codificarArquivoHistorico(pequeno,{compressaoDireta:true}),pequeno);
});
test('fluxo circular falha sem marcar conclusão',async()=>{
 const u={versao:1};u.circular=u;
 const {fluxo,medidas}=fluxoJsonHistorico(u);
 await assert.rejects(()=>new Response(fluxo).text());assert.equal(medidas.concluido,false);
});
test('compressão direta sem suporte conserva fallback JSON',async()=>{
 const antes=globalThis.CompressionStream;
 try{
  globalThis.CompressionStream=undefined;
  const b=await codificarArquivoHistorico(arquivo,{limiarBlob:1,compressaoDireta:true});
  assert.equal(b.formatoArquivo,'ajoia-universo-json-v1');
  assert.equal(await b.dados.text(),JSON.stringify(arquivo));
 }finally{globalThis.CompressionStream=antes;}
});
