import test from 'node:test';
import assert from 'node:assert/strict';
import {projetarReservaContratacaoF9 as projetar} from '../src/treinador/reservaContratacaoF9.js';
import {projecaoCaixaF9} from '../src/treinador/projecaoCaixaF9.js';
const d={clube:'A',ano:2030,projecao12m:projecaoCaixaF9({saldo:500,folhaMensal:150,divida:1200,balanco:{receitaTV:1200,bilheteria:600,patrocinio:600,operacao:240}})};
const q={status:'negociavel',clube:'A',ano:2030,saldo:500,espacoSalarial:100};
test('F9: compra afeta caixa inicial uma vez e salário a cada mês, sem mutar estado',()=>{
 const antes=JSON.stringify({d,q}),r=projetar(d,q,{valor:100,luvas:20,salario:30,anos:5});
 assert.equal(r.caixaImediato,380);assert.equal(r.margemSalarial,70);
 assert.equal(r.antes.saldoFinal,812);assert.equal(r.depois.saldoFinal,332);
 assert.equal(r.reservaIndicativa,612);assert.equal(r.abaixoReserva,true);
 assert.equal(r.depois.primeiroNegativo,null);assert.equal(JSON.stringify({d,q}),antes);
});
test('F9: diferencia risco futuro de insuficiência imediata e agente livre',()=>{
 assert.equal(projetar(d,q,{valor:480,luvas:30,salario:20}).depois.primeiroNegativo,0);
 assert.equal(projetar(d,q,{valor:400,salario:76}).depois.primeiroNegativo,3);
 const livre=projetar(d,{...q,agenteLivre:true},{valor:0,luvas:20,salario:10});
 assert.equal(livre.caixaImediato,480);assert.equal(livre.depois.saldoFinal,672);
});
test('F9: não inventa dados nem usa balanço de outra carreira ou cotação obsoleta',()=>{
 const t={valor:100,salario:20};
 for(const x of [null,{...d,ano:2029},{...d,clube:'B'},{...d,projecao12m:null}])assert.equal(projetar(x,q,t),null);
 assert.equal(projetar(d,{...q,saldo:501},t),null);
 for(const a of [{...t,valor:-1},{...t,salario:0},{...t,luvas:Infinity},{...t,anos:0},{...t,valor:0}])assert.equal(projetar(d,q,a),null);
 assert.equal(projetar(d,{...q,agenteLivre:true},t),null);
});
