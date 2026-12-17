import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {visualizarDiamond,aplicarDiamondPreview,diamondPreviewAtivo} from '../src/comum/diamond/visualDiamond.js';
import {resolverCenarioDiamond} from '../src/comum/diamond/cenariosDiamond.js';
import {dimensoesWebP} from '../scripts/dimensoes-webp.mjs';

test('História jogador e treinador ativam por rota, preservando tema e prévia legada',()=>{
 for(const modo of ['historia','treinador',null,'express','expressLegado','carreira','museu','hallExpress','desafios']){
  for(const visual of ['diamante','classico','noite']){
   const raiz={dataset:{visual}};
   const esperado=['historia','treinador'].includes(modo);
   assert.equal(visualizarDiamond('',modo),esperado);
   assert.equal(aplicarDiamondPreview(raiz,'',modo),esperado);
   assert.equal(diamondPreviewAtivo(raiz),esperado&&visual==='diamante');
   assert.equal(raiz.dataset.visual,visual);
   aplicarDiamondPreview(raiz,'',null);
   assert.deepEqual(raiz.dataset,{visual});
  }
 }
 assert.equal(visualizarDiamond('?visualDiamond=1','express'),true);
});
const dir=new URL('../arte/diamond/',import.meta.url);
const manifesto=JSON.parse(readFileSync(new URL('manifesto.json',dir)));
const ids=[...new Set(manifesto.imagens.map(x=>x.arquivo.replace(/-(1280|768)\.webp$/,'')))].sort();
test('acervo exato: 29 pares, 58 arquivos e doze IDs reservados ausentes',()=>{
 assert.equal(ids.length,29);assert.equal(manifesto.imagens.length,58);
 assert.equal(readdirSync(dir).filter(x=>x.endsWith('.webp')).length,58);
 const ausentes=Array.from({length:41},(_,i)=>i+1).filter(n=>!ids.some(id=>Number(id.slice(1,3))===n));
 assert.deepEqual(ausentes,[13,14,15,16,17,18,19,21,22,25,28,29]);
});
for(const id of ids)test(id+' — par íntegro e resolvido, fallback sem variante',()=>{
 const urls={};
 for(const w of [1280,768]){
  const arquivo=id+'-'+w+'.webp',bytes=readFileSync(new URL(arquivo,dir));
  const ficha=manifesto.imagens.find(x=>x.arquivo===arquivo);
  assert.deepEqual(dimensoesWebP(bytes),[w,w===1280?720:432]);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),ficha.sha256);
  urls[arquivo]='/assets/'+arquivo;
 }
 assert.deepEqual(resolverCenarioDiamond(manifesto,urls,id,null),{desktop:urls[id+'-1280.webp'],mobile:urls[id+'-768.webp']});
 delete urls[id+'-768.webp'];
 assert.equal(resolverCenarioDiamond(manifesto,urls,id,'fallback'),'fallback');
});
