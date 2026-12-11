import test from 'node:test';
import assert from 'node:assert/strict';
import {agruparOfertasPorAtletaF8} from '../src/treinador/ofertasAgrupadasF8.js';
const o=(id,mundoId,clube,valor,extra={})=>({id,mundoId,nome:'J'+mundoId,clube,valor,valorMercado:100,tipo:'definitiva',...extra});
test('F8.7: agrupa por atleta, ordena propostas e calcula a melhor definitiva',()=>{
 const lista=[o('a',1,'X',80),o('b',1,'Y',120),o('c',1,'Z',0,{tipo:'emprestimo'}),o('d',2,'X',50,{motivo:'pedido-saida'}),o('b',1,'Y',120)];
 const antes=JSON.stringify(lista),r=agruparOfertasPorAtletaF8(lista);
 assert.equal(JSON.stringify(lista),antes);
 assert.deepEqual(r.map(g=>[g.mundoId,g.quantidade,g.melhorValor,g.pedidoSaida]),[['2',1,50,true],['1',3,120,false]]);
 assert.deepEqual(r[1].ofertas.map(x=>x.id),['b','a','c']);
});
test('F8.7: só empréstimos não têm melhor valor; entradas inválidas ignoradas',()=>{
 const r=agruparOfertasPorAtletaF8([o('a',1,'X',0,{tipo:'emprestimo'}),null,{id:'x'},o(5,3,'X',1)]);
 assert.equal(r.length,1);assert.equal(r[0].melhorValor,null);
 assert.deepEqual(agruparOfertasPorAtletaF8(undefined),[]);
});
