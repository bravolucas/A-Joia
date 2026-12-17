import test from 'node:test';
import assert from 'node:assert/strict';
import {codificarArquivoHistorico,decodificarArquivoHistorico} from '../src/simulacao/arquivoHistoricoGzip.js';
const universo={versao:1,anos:[2026,2027],atletas:Object.fromEntries(Array.from({length:5000},(_,i)=>['a'+i,{id:'a'+i,nome:'João Álvarez '+i,historico:[[2026,'Clube São Paulo',38,4,8,0,0,['Copa'],null,0,[]]]}])),edicoes:[{ano:2026,nome:'Copa',jogos:{nomes:['A','B'],partidas:[[0,1,2,1]],lancesAtletas:'\u00c9\u1234'}}]};
test('compactação conserva todo o histórico e comprime significativamente',async()=>{
 const c=await codificarArquivoHistorico(universo);
 assert.equal(c.formatoArquivo,'ajoia-universo-gzip-v1');
 assert.ok(c.dados.byteLength<c.bytesOriginais*.5);
 assert.deepEqual(await decodificarArquivoHistorico(structuredClone(c)),universo);
});
test('arquivo legado e arquivo pequeno não exigem migração',async()=>{
 const pequeno={versao:1,anos:[2026]};assert.equal(await codificarArquivoHistorico(pequeno),pequeno);assert.equal(await decodificarArquivoHistorico(universo),universo);
});
test('arquivo incompleto ou corrompido rejeita em vez de inventar histórico',async()=>{
 const c=await codificarArquivoHistorico(universo);
 await assert.rejects(decodificarArquivoHistorico({...c,bytesOriginais:c.bytesOriginais+1}));
 await assert.rejects(decodificarArquivoHistorico({...c,dados:new Uint8Array([1,2,3]).buffer}));
});
