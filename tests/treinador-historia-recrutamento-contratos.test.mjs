import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarContratoScoutingHistoria as avaliar} from '../src/treinador/contratoScoutingHistoria.js';
const q={status:'negociavel',pedido:1000,piso:900,salario:100,saldo:1500,espacoSalarial:150};
const proposta={valor:950,salario:100,anos:4,luvas:120};
test('custo imediato e nominal são distintos, sem alterar cotação',()=>{
 const antes=structuredClone(q),r=avaliar(q,proposta);
 assert.equal(r.status,'aceita');assert.equal(r.custoInicial,1070);assert.equal(r.custoTotal,5870);assert.deepEqual(q,antes);
});
test('prazo curto exige prêmio e agente permite ajuste sem aceitar insuficiência',()=>{
 const r=avaliar(q,{...proposta,anos:1,luvas:0});assert.equal(r.status,'agente');assert.equal(r.contraproposta.salario,110);
 assert.equal(avaliar(q,r.contraproposta).status,'aceita');
 assert.equal(avaliar(q,{...proposta,salario:89,luvas:500}).status,'agente');
 assert.equal(avaliar(q,{...proposta,salario:95,anos:1,luvas:180}).status,'agente');
 assert.equal(avaliar(q,{...proposta,salario:95,anos:3,luvas:180}).status,'aceita');
});
test('valida caixa, folha, taxa e intervalos',()=>{
 assert.equal(avaliar(q,{...proposta,luvas:600}).status,'orcamento');
 assert.equal(avaliar(q,{...proposta,salario:151}).status,'salario');
 assert.equal(avaliar(q,{...proposta,valor:899}).status,'vendedor');
 for(const termos of [{anos:0},{anos:6},{anos:1.5},{salario:0},{luvas:-1},{luvas:1.5},{valor:1001},{valor:Infinity}])
  assert.equal(avaliar(q,{...proposta,...termos}).status,'invalido');
 assert.equal(avaliar({...q,status:'janela'},proposta).status,'indisponivel');
});
test('todos os prazos aceitam condições solicitadas e custo nominal é monotônico',()=>{
 let anterior=0;for(let anos=1;anos<=5;anos++){const r=avaliar(q,{valor:950,anos,salario:110,luvas:0});assert.equal(r.status,'aceita');assert.ok(r.custoTotal>anterior);anterior=r.custoTotal;}
 assert.equal(avaliar(q,{valor:950}).status,'aceita');
});
