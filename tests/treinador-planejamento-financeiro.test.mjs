import test from 'node:test';
import assert from 'node:assert/strict';
import {simularOrcamentoPlanejamentoHistoria as simular,projetarFolhaPlanejamentoHistoria as projetar} from '../src/treinador/planejamentoElencoHistoria.js';
test('renovações e compras compartilham a margem salarial',()=>{
 const r=simular({caixa:10000,teto:1000,folha:800,renovacoes:[{salarioAtual:60,salarioNovo:100}],contratacoes:[{valor:3500,salario:80}]});
 assert.equal(r.folhaProjetada,920);assert.equal(r.caixaRestante,6500);assert.equal(r.variacaoAnual,1440);assert.equal(r.viavel,true);
});
test('caixa e teto são limites independentes',()=>{
 assert.equal(simular({caixa:100,teto:100,folha:90,contratacoes:[{valor:101,salario:1}]}).viavel,false);
 assert.equal(simular({caixa:100,teto:100,folha:90,contratacoes:[{valor:1,salario:11}]}).viavel,false);
 assert.equal(simular({caixa:100,teto:100,folha:90,contratacoes:[{valor:NaN,salario:1}]}),null);
});
test('projeção não presume salários desconhecidos nem inclui empréstimos',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'Londrina',ano:2026};
 const r=projetar(t,[{id:1,salario:50,contrato:1},{id:2,salario:80,contrato:3},{id:3,contrato:2},{id:4,salario:90,emprestimo:{dono:'Outro'}}]);
 assert.equal(r.folhaMensalConhecida,130);assert.equal(r.horizontes[0].economiaAnual,600);assert.equal(r.salariosDesconhecidos,1);assert.equal(r.emprestimosExcluidos,1);
});
