import test from 'node:test';
import assert from 'node:assert/strict';
import {resolverCenarioDiamond} from '../src/comum/diamond/cenariosDiamond.js';
const id='r01-escritorio-treinador';
const nomes=[id+'-1280.webp',id+'-768.webp'];
const arquivos=Object.fromEntries(nomes.map(n=>[n,'/assets/'+n]));
const fichas=nomes.map(arquivo=>({arquivo,sha256:'a'.repeat(64),distribuicaoPublicaRevisada:true,usoNoJogoRevisado:true}));
const fallback={desktop:'/treino.webp',mobile:'/treino-mobile.webp'};
test('R01: somente par de imagens revisadas e presentes substitui o cenário anterior',()=>{
 assert.deepEqual(resolverCenarioDiamond({imagens:fichas},arquivos,id,fallback),{desktop:arquivos[nomes[0]],mobile:arquivos[nomes[1]]});
 for(const m of [{imagens:[]},{imagens:[fichas[0]]},{imagens:[fichas[0],{...fichas[1],usoNoJogoRevisado:false}]},{imagens:[fichas[0],{...fichas[1],sha256:''}]}]){
  assert.equal(resolverCenarioDiamond(m,arquivos,id,fallback),fallback);
 }
 assert.equal(resolverCenarioDiamond({imagens:fichas},{[nomes[0]]:arquivos[nomes[0]]},id,fallback),fallback);
 assert.equal(resolverCenarioDiamond({imagens:fichas},arquivos,'../externo',fallback),fallback);
});

test('R01: rejeita origem externa, caminho ambíguo ou manifesto inválido',()=>{
 for(const url of ['https://example.com/r01.webp','//example.com/r01.webp','/assets/../r01.webp','data:image/webp;base64,AAAA','/assets/r01.webp?x=1'])assert.equal(resolverCenarioDiamond({imagens:fichas},{...arquivos,[nomes[0]]:url},id,fallback),fallback);
 for(const m of [{imagens:{}},{imagens:[...fichas,fichas[0]]},{imagens:[null,...fichas.slice(1)]}])assert.equal(resolverCenarioDiamond(m,arquivos,id,fallback),fallback);
 const deploy=Object.fromEntries(nomes.map(n=>[n,'/A-Joia/assets/'+n]));assert.deepEqual(resolverCenarioDiamond({imagens:fichas},deploy,id,fallback),{desktop:deploy[nomes[0]],mobile:deploy[nomes[1]]});
});
