import test from 'node:test';
import assert from 'node:assert/strict';
import {medirArquivoHistoricoF16} from './helpers/medir-arquivo-historico.mjs';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from '../src/simulacao/arquivoHistoricoGzip.js';
const u={versao:1,anos:[2026],atletas:Object.fromEntries(Array.from({length:6000},(_,i)=>['a'+i,{nome:'João '+i,historico:[[2026,'São Paulo',38,4,8,'Copa']]}]))};
test('F16 mede Blob e ArrayBuffer da compactação real, sem confundir com JSON bruto',async()=>{
 const original=Buffer.byteLength(JSON.stringify(u));
 for(const limiarBlob of [1,Number.MAX_SAFE_INTEGER]){
  const a=await codificarArquivoHistorico(u,{limiarBlob,compressaoDireta:true});
  assert.equal(a.formatoArquivo,'ajoia-universo-gzip-v1');assert.equal(a.bytesOriginais,original);
  const m=medirArquivoHistoricoF16(a,original);
  assert.equal(m.recipiente,limiarBlob===1?'blob':'buffer');
  assert.ok(m.bytes<original*.5);assert.equal(m.taxa,m.bytes/original);
  assert.deepEqual(await decodificarArquivoHistorico(a),u);
  console.log(JSON.stringify({original,...m}));
 }
});
test('F16 distingue objeto legado, Blob JSON e visão parcial de buffer',()=>{
 assert.deepEqual(medirArquivoHistoricoF16({versao:1},100),{bytes:100,formato:'objeto-json',recipiente:'objeto',taxa:1});
 assert.equal(medirArquivoHistoricoF16({formatoArquivo:'ajoia-universo-json-v1',dados:new Blob(['áé'])},4).bytes,4);
 assert.equal(medirArquivoHistoricoF16({formatoArquivo:'ajoia-universo-gzip-v1',dados:new Uint8Array(20).subarray(2,8)},100).bytes,6);
 assert.throws(()=>medirArquivoHistoricoF16({formatoArquivo:'desconhecido',dados:{}},100));
});
