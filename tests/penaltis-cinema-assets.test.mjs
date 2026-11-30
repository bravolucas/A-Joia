import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {ZONAS_PENALTI} from '../src/competicoes/disputaPenaltis.js';
test('as seis zonas têm atlas WebP e a preparação tem imagem independente',()=>{
 const jsx=readFileSync(new URL('../src/treinador/DisputaPenaltis.jsx',import.meta.url),'utf8');
 for(const zona of ['pronto',...ZONAS_PENALTI]){
  const arquivo=readFileSync(new URL('../arte/colecoes/penaltis-v2/'+zona+'.webp',import.meta.url));
  assert.equal(arquivo.subarray(0,4).toString(),'RIFF');assert.equal(arquivo.subarray(8,12).toString(),'WEBP');assert.ok(arquivo.length>20000);
  assert.ok(jsx.includes('/penaltis-v2/'+zona+'.webp'));
 }
 assert.match(jsx,/data-mergulho=\{movimento\}/);assert.match(jsx,/data-quadro=\{quadro\}/);assert.match(jsx,/ZONAS_PENALTI.map/);
});
