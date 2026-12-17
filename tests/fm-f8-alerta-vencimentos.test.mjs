import test from 'node:test';
import assert from 'node:assert/strict';
import {alertaVencimentosF8} from '../src/treinador/alertaVencimentosF8.js';
test('projeção distingue vencimentos, cessões recebidas e prazo desconhecido sem modificar elenco',()=>{
 const ps=[{id:'a',contrato:2},{id:'b',contrato:1},{id:'c',contrato:3,emprestimo:{dono:'B'}},{id:'d'},{id:'e',contrato:2,aposentado:true},{id:'f',mundoId:'a',contrato:2}];
 const original=structuredClone(ps);
 assert.deepEqual(alertaVencimentosF8(ps),{total:4,vencem:1,retornos:1,incertos:1,garantidos:1,critico:true,atencao:true});
 assert.deepEqual(ps,original);
 assert.equal(alertaVencimentosF8(undefined),null);
 assert.equal(alertaVencimentosF8(Array.from({length:22},(_,id)=>({id,contrato:2}))).atencao,false);
});
