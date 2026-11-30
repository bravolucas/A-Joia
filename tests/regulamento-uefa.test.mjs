import test from 'node:test';import assert from 'node:assert/strict';
import {ordenarLigaUefa,herdarSementeUefa} from '../src/competicoes/regulamentoUefa.js';
test('UEFA: gols fora precedem vitórias',()=>{
 const base={pontos:6,saldoGols:1,golsPro:4,vitorias:2};const tabela=[{nome:'A',...base},{nome:'B',...base,vitorias:1},{nome:'C',pontos:0,saldoGols:-2,golsPro:0,vitorias:0}];
 const jogos=[{casa:'A',fora:'C',golsCasa:4,golsFora:0},{casa:'C',fora:'B',golsCasa:0,golsFora:4}];
 assert.equal(ordenarLigaUefa(tabela,jogos)[0].nome,'B');
});
test('UEFA: clube que elimina cabeça de chave herda sua posição no caminho',()=>{
 const c={regulamentoUefa:1,ranqueGeral:['A','B','C','D','E','F','G','H','I']};herdarSementeUefa(c,[{casa:'A',fora:'I',vencedor:'I'}],'Oitavas de final');assert.equal(c.sementesHerdadas.I,0);
 herdarSementeUefa(c,[{casa:'I',fora:'D',vencedor:'D'}],'Quartas de final');assert.equal(c.sementesHerdadas.D,0);
});