import test from 'node:test';
import assert from 'node:assert/strict';
import {miniClassificacaoLiga} from '../src/treinador/miniClassificacaoLiga.js';
test('mini tabela respeita classificação real e mostra vizinhos inclusive nas pontas',()=>{
 const t=Array.from({length:20},(_,i)=>({nome:'C'+i,posicao:i+1,pontos:50-i,jogos:20}));
 assert.deepEqual(miniClassificacaoLiga(t,'C8').linhas.map(x=>x.posicao),[8,9,10]);
 assert.deepEqual(miniClassificacaoLiga(t,'C0').linhas.map(x=>x.posicao),[1,2,3]);
 assert.deepEqual(miniClassificacaoLiga(t,'C19').linhas.map(x=>x.posicao),[18,19,20]);
 assert.equal(miniClassificacaoLiga(t,'Ausente'),null);
 assert.equal(miniClassificacaoLiga([], 'C0'),null);
});
