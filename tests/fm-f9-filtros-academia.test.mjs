import test from 'node:test';
import assert from 'node:assert/strict';
import {filtrarAcademiaHistoria,faixaPotencialAcademia} from '../src/treinador/filtrosAcademiaHistoria.js';
const jovens=[
 {id:1,nome:'Álvaro',posicao:'MC',idade:18,ovr:59,potencial:83},
 {id:2,nome:'Bruno',posicao:'ATA',idade:17,ovr:62,potencial:97},
 {id:3,nome:'Caio',posicao:'MC',idade:19,ovr:65,potencial:73}
];
test('academia filtra nome sem acentos, posição e preserva dados originais',()=>{
 const antes=structuredClone(jovens);
 assert.deepEqual(filtrarAcademiaHistoria(jovens,{busca:' alvaro ',posicao:'MC'}).visiveis.map(p=>p.id),[1]);
 assert.deepEqual(filtrarAcademiaHistoria(jovens,{posicao:'MC',ordenacao:'nivel'}).visiveis.map(p=>p.id),[3,1]);
 assert.deepEqual(filtrarAcademiaHistoria(jovens,{ordenacao:'idade'}).visiveis.map(p=>p.id),[2,1,3]);
 assert.deepEqual(jovens,antes);
});
test('academia usa faixa observada, não potencial exato, e recupera posição inválida',()=>{
 assert.equal(faixaPotencialAcademia(jovens[0]),faixaPotencialAcademia(jovens[1]));
 const r=filtrarAcademiaHistoria(jovens,{posicao:'GOL'});
 assert.equal(r.posicaoAtiva,'');
 assert.deepEqual(r.visiveis.map(p=>p.id),[1,2,3]);
 assert.deepEqual(filtrarAcademiaHistoria([]).visiveis,[]);
});
