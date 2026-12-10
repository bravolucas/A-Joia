import test from 'node:test';
import assert from 'node:assert/strict';
import {rivalidadesF13} from '../src/simulacao/rivalidadesF13.js';
const j=(ano,casa,fora,gc,gf,extra={})=>({ano,casa,fora,golsCasa:gc,golsFora:gf,...extra});
test('F13.4: equilíbrio e jogos decisivos elevam a rivalidade; amostra pequena não recebe rótulo',()=>{
 const partidas=[j(2026,'A','B',1,1),j(2026,'B','A',2,1),j(2027,'A','B',2,1),j(2027,'A','B',0,0,{fase:'final',penaltis:true}),j(2028,'B','A',1,0,{fase:'semifinal'}),j(2028,'A','B',3,2,{fase:'semifinal'}),
  j(2026,'A','C',3,0),j(2026,'C','A',0,2),j(2027,'A','C',4,1),j(2027,'C','A',0,1),
  j(2026,'A','D',1,0)];
 const r=rivalidadesF13(partidas,'A');
 assert.equal(r.get('B').nivel,'alta');assert.equal(r.get('B').decisivos,3);
 assert.ok(r.get('B').intensidade>r.get('C').intensidade);assert.equal(r.get('C').equilibrio,0);
 assert.equal(r.get('D').intensidade,null);assert.equal(r.get('D').nivel,null);
});
test('F13.4: ignora placares ausentes e não inventa confrontos',()=>{
 const r=rivalidadesF13([j(2026,'A','B',null,1),{casa:'A',fora:'B'}],'A');
 assert.equal(r.size,0);assert.equal(rivalidadesF13(null,'A').size,0);
});
