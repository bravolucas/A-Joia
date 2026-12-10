import test from 'node:test';
import assert from 'node:assert/strict';
import {projecaoCaixaF9} from '../src/treinador/projecaoCaixaF9.js';
const balanco={ano:2026,receitaTV:1200,bilheteria:600,patrocinio:600,operacao:240,premiacoes:900,divida:1200};
test('F9.1: fluxo mensal usa receitas recorrentes, folha, operação e juros; premiação excluída',()=>{
 const r=projecaoCaixaF9({saldo:500,folhaMensal:150,divida:1200,balanco});
 assert.deepEqual(r.mensal,{receita:200,folha:150,operacao:20,juros:4,fluxo:26});
 assert.equal(r.saldos.length,12);assert.equal(r.saldoFinal,500+26*12);
 assert.equal(r.primeiroMesNegativo,null);assert.equal(r.menorSaldo,500);
 assert.ok(r.excluidos.includes('premiacoes'));assert.equal(r.anoBalanco,2026);
});
test('F9.1: detecta o primeiro mês com caixa negativo',()=>{
 const r=projecaoCaixaF9({saldo:100,folhaMensal:240,divida:0,balanco});
 assert.equal(r.mensal.fluxo,-60);assert.equal(r.primeiroMesNegativo,2);assert.equal(r.menorSaldo,100-60*12);
});
test('F9.1: dado ausente torna a projeção indisponível, nunca zero',()=>{
 assert.equal(projecaoCaixaF9({saldo:null,folhaMensal:1,balanco}),null);
 assert.equal(projecaoCaixaF9({saldo:1,folhaMensal:null,balanco}),null);
 assert.equal(projecaoCaixaF9({saldo:1,folhaMensal:1,balanco:{...balanco,bilheteria:undefined}}),null);
 assert.equal(projecaoCaixaF9({saldo:1,folhaMensal:1,balanco:{...balanco,divida:undefined}}),null);
 assert.equal(projecaoCaixaF9({saldo:1,folhaMensal:1,balanco:null}),null);
 assert.equal(projecaoCaixaF9({saldo:1,folhaMensal:1,divida:undefined,balanco}).mensal.juros,4);
});
