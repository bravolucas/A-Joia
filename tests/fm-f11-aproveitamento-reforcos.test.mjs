import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarReforcosF11,consolidarReforcosF11,relatorioReforcosF11} from '../src/treinador/aproveitamentoReforcosF11.js';
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'A'};
const compra={tipo:'compra',mundoId:1,nome:'A1',moeda:'EUR',custoInicial:120,custoTotal:900};
const emprestimo={tipo:'emprestimo-entrada',mundoId:2,nome:'A2',moeda:'EUR',valor:0};
test('F11 registra compra e empréstimo sem atribuir custo total ou duplicar conversão',()=>{
 const x={...t,reforcosF11:registrarReforcosF11(t,[compra,emprestimo,compra])};assert.equal(x.reforcosF11.length,2);assert.equal(x.reforcosF11[0].custoInicial,120);assert.equal(x.reforcosF11[1].custoInicial,null);
 const y={...x,reforcosF11:registrarReforcosF11(x,[{tipo:'compra',mundoId:2,moeda:'EUR',valor:80,opcaoCompra:true}])};
 assert.equal(y.reforcosF11.length,2);assert.equal(y.reforcosF11[1].conversaoEmprestimo,true);assert.equal(y.reforcosF11[1].custoInicial,80);
 assert.equal(x.reforcosF11[1].tipo,'emprestimo-entrada');
});
test('F11 preserva minutos observados, ausência de dados e escopo do clube',()=>{
 const x={...t,reforcosF11:registrarReforcosF11(t,[compra,emprestimo])};
 const campanha={ano:2030,clube:'A'},parcial=new Map([['A',{possiveis:1000,observados:999,minutos:new Map([['1',120]])}]]);
 const r=consolidarReforcosF11(x,campanha,parcial),f=relatorioReforcosF11(r);
 assert.equal(f.utilizados,1);assert.equal(f.indeterminados,1);assert.equal(f.semMinutos,0);assert.equal(f.registros[0].resultado.cobertura,99);assert.equal(f.registros[1].resultado.minutos,null);
 assert.equal(consolidarReforcosF11(r,campanha,parcial),r);assert.equal(consolidarReforcosF11(x,{...campanha,clube:'B'},parcial),x);
 assert.equal(consolidarReforcosF11(x,{...campanha,tipoEquipe:'selecao'},parcial),x);
 assert.equal(relatorioReforcosF11(JSON.parse(JSON.stringify(r))).utilizados,1);
});
