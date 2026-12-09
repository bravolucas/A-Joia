import test from 'node:test';import assert from 'node:assert/strict';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from '../src/simulacao/arquivoHistoricoGzip.js';
import {gzipSync,gunzipSync} from 'node:zlib';
const u={versao:1,anos:[2026,2027],edicoes:[{nome:'São Paulo ⚽ — campeão',historico:'João 🏆 日本語 '.repeat(40000)}]};
test('gzip streaming preserva bytes, acentos, Unicode e compatibilidade com arquivos anteriores',async()=>{
 const json=JSON.stringify(u),r=await codificarArquivoHistorico(u);
 assert.equal(r.formatoArquivo,'ajoia-universo-gzip-v1');assert.equal(r.bytesOriginais,Buffer.byteLength(json));assert.equal(gunzipSync(Buffer.from(r.dados)).toString('utf8'),json);
 assert.deepEqual(await decodificarArquivoHistorico(r),u);
 assert.deepEqual(await decodificarArquivoHistorico({formatoArquivo:r.formatoArquivo,dados:gzipSync(Buffer.from(json)),bytesOriginais:Buffer.byteLength(json)}),u);
 const pequeno={versao:1,anos:[]};assert.equal(await codificarArquivoHistorico(pequeno),pequeno);assert.equal(await decodificarArquivoHistorico(pequeno),pequeno);
});
test('gzip streaming rejeita comprimento incorreto, truncamento e UTF-8 inválido',async()=>{
 const r=await codificarArquivoHistorico(u);
 for(const bytesOriginais of [r.bytesOriginais-1,r.bytesOriginais+1,-1,NaN])await assert.rejects(()=>decodificarArquivoHistorico({...r,bytesOriginais}));
 await assert.rejects(()=>decodificarArquivoHistorico({...r,dados:r.dados.slice(0,-8)}));
 const dados=Buffer.from([0xff,0xfe]);await assert.rejects(()=>decodificarArquivoHistorico({...r,dados:gzipSync(dados),bytesOriginais:dados.length}));
});
