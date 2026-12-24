import test from 'node:test';
import assert from 'node:assert/strict';
import {maioresVencedoresPremio} from '../src/historia/historicoPremios.js';

test('F15.4: agrupa por identidade, exige duas conquistas e desempata pelo primeiro título',()=>{
 const r=[
  {ano:2030,jogadorId:'7',jogadorNome:'Ana',origem:'simulacao'},
  {ano:2032,jogadorId:'7',jogadorNome:'Ana',origem:'simulacao'},
  {ano:2009,jogadorNome:'Lionel Messi',origem:'real'},
  {ano:2010,jogadorNome:'Lionel Messi',origem:'real'},
  {ano:2031,jogadorId:'9',jogadorNome:'Bia',origem:'simulacao'},
  {ano:2033,jogadorId:'8',jogadorNome:'Ana',origem:'simulacao'},
 ];
 const v=maioresVencedoresPremio(r);
 assert.deepEqual(v.map(x=>[x.jogadorNome,x.titulos,x.primeiro]),[['Lionel Messi',2,2009],['Ana',2,2030]]);
 assert.equal(v[1].jogadorId,'7');
 assert.equal(v[0].origem,'real');
});

test('F15.4: mesmo ano não conta duas vezes; mais títulos vem antes',()=>{
 const r=[
  {ano:2030,jogadorId:'1',jogadorNome:'A'},{ano:2030,jogadorId:'1',jogadorNome:'A'},{ano:2031,jogadorId:'1',jogadorNome:'A'},
  {ano:2020,jogadorId:'2',jogadorNome:'B'},{ano:2021,jogadorId:'2',jogadorNome:'B'},{ano:2022,jogadorId:'2',jogadorNome:'B'},
 ];
 const v=maioresVencedoresPremio(r);
 assert.deepEqual(v.map(x=>[x.jogadorNome,x.titulos]),[['B',3],['A',2]]);
 assert.deepEqual(maioresVencedoresPremio([]),[]);
});
