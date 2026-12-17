import test from 'node:test';
import assert from 'node:assert/strict';
import {condicoesVendaF8} from '../src/treinador/condicoesVendaF8.js';
import {avaliarContratoScoutingHistoria as avaliar} from '../src/treinador/contratoScoutingHistoria.js';
import {precoPedidoMundo} from '../src/simulacao/elencoUnificado.js';
const base={pedido:1000,salario:100,contrato:3,titular:true,queda:25,interesse:'baixo',carencia:1};
const q={...base,...condicoesVendaF8(base),origem:'A',status:'negociavel',saldo:5000,espacoSalarial:200};
test('titular protegido recebe proposta superior e contraproposta, sem veto absoluto',()=>{
 assert.ok(q.piso>q.pedido);assert.equal(q.resistencia,'alta');
 assert.equal(avaliar(q,{valor:q.pedido}).status,'vendedor');
 const r=avaliar(q,{valor:q.piso-1});assert.equal(r.contraproposta.valor,q.piso);
 assert.equal(avaliar(q,{valor:q.piso,salario:q.salarioExigido}).status,'aceita');
 assert.equal(avaliar(q,{valor:q.piso,salario:100}).status,'agente');
 assert.equal(avaliar(q,{valor:5001,salario:150}).status,'orcamento');
});
test('proposta superior ao valor de referência permitida mesmo sem resistência',()=>{
 const x={...q,...condicoesVendaF8({...base,titular:false,queda:0,carencia:0,interesse:'favoravel'})};
 assert.equal(avaliar(x,{valor:1500,salario:100}).status,'aceita');
});
test('preço de titular de clube maior mantém legado e libera negociação História V2',()=>{
 const p={id:1,clubeNome:'Real Madrid',idade:25,ovr:90,potencial:92,contrato:3,liga:'laliga'};
 const mundo={jogadores:[p]};
 assert.equal(precoPedidoMundo(mundo,p,50).negociavel,false);
 const r=precoPedidoMundo(mundo,p,50,{ligaLivreHistoria:'brasileirao'});
 assert.equal(r.negociavel,true);assert.equal(r.resistenciaVenda,'alta');
});
