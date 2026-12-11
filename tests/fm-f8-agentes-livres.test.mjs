import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarContratoScoutingHistoria as avaliar} from '../src/treinador/contratoScoutingHistoria.js';
import {precoPedidoMundo} from '../src/simulacao/elencoUnificado.js';
import {salarioMensalEuro,VERSAO_ECONOMIA} from '../src/simulacao/economia.js';
const q={status:'negociavel',agenteLivre:true,origem:null,pedido:0,piso:0,salario:10,saldo:0,espacoSalarial:20};
test('agente livre aceita taxa zero, mantém exigência de salário e não exige caixa se não houver luvas',()=>{
 const r=avaliar(q,{valor:0,salario:10,anos:3,luvas:0});
 assert.equal(r.status,'aceita');assert.equal(r.custoInicial,0);assert.equal(r.custoTotal,360);
 assert.equal(avaliar(q,{valor:0,luvas:1}).status,'orcamento');assert.equal(avaliar(q,{valor:1}).status,'invalido');
 assert.equal(avaliar(q,{valor:0,salario:21}).status,'salario');assert.equal(avaliar(q,{valor:0,salario:1}).status,'agente');
 assert.equal(avaliar({...q,agenteLivre:false},{valor:0}).status,'invalido');
});
test('luvas e salários futuros são separados da taxa zero',()=>{
 const r=avaliar({...q,saldo:50},{valor:0,salario:10,anos:2,luvas:30});
 assert.equal(r.status,'aceita');assert.equal(r.custoInicial,30);assert.equal(r.custoTotal,270);
});
test('cotação História usa salário da liga de destino mesmo com salário livre salvo igual a zero',()=>{
 const p={id:'l',clubeNome:null,contrato:0,idade:24,ovr:65,liga:'serieC',salario:0,economia:VERSAO_ECONOMIA};
 const mundo={jogadores:[p]},r=precoPedidoMundo(mundo,p,65,{ligaLivreHistoria:'brasileirao'});
 assert.equal(r.valor,0);assert.equal(r.agenteLivre,true);assert.equal(r.salario,salarioMensalEuro({...p,liga:'brasileirao'}));assert.ok(r.salario>0);
 assert.equal(precoPedidoMundo(mundo,{...p,contrato:2},65,{ligaLivreHistoria:'brasileirao'}).negociavel,false);
 assert.equal(precoPedidoMundo(mundo,{...p,salario:10},65).valor,20);
});
