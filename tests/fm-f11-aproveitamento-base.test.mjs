import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarPromocoesF11,consolidarPromocoesF11,relatorioPromocoesF11} from '../src/treinador/aproveitamentoBaseF11.js';
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,clube:'A'};
const movimentos=[{tipo:'promocao-base',jogador:1,nome:'Jovem 1'},{tipo:'promocao-base',jogador:2,nome:'Jovem 2'},{tipo:'compra',jogador:3}];
const campanha={ano:2030,clube:'A'};
test('F11 aproveitamento distingue zero comprovado e fichas incompletas',()=>{
 const x={...t,promocoesAcompanhadasF11:registrarPromocoesF11(t,movimentos)};
 assert.equal(x.promocoesAcompanhadasF11.length,2);
 const parcial=new Map([['A',{possiveis:180,observados:90,minutos:new Map([['1',45]])}]]);
 const r=consolidarPromocoesF11(x,campanha,parcial),f=relatorioPromocoesF11(r);
 assert.equal(f.utilizados,1);assert.equal(f.indeterminados,1);assert.equal(f.semMinutos,0);assert.equal(f.registros[0].resultado.cobertura,50);
 assert.equal(f.registros[1].resultado.minutos,null);assert.equal(consolidarPromocoesF11(r,campanha,parcial),r);
 const inteira=new Map([['A',{possiveis:180,observados:180,minutos:new Map([['1',90]])}]]);
 const g=relatorioPromocoesF11(consolidarPromocoesF11(x,campanha,inteira));assert.equal(g.semMinutos,1);assert.equal(g.indeterminados,0);
 assert.equal(relatorioPromocoesF11(x).pendentes,2);
});
test('F11 preserva escopo, não reavalia passado e não usa seleções',()=>{
 const x={...t,promocoesAcompanhadasF11:registrarPromocoesF11(t,movimentos)};
 const p=new Map();
 assert.equal(consolidarPromocoesF11(x,{...campanha,tipoEquipe:'selecao'},p),x);
 assert.equal(consolidarPromocoesF11(x,{...campanha,ano:2031},p),x);
 assert.equal(consolidarPromocoesF11(x,{...campanha,clube:'B'},p),x);
 assert.equal(consolidarPromocoesF11(x,{...campanha,avaliacaoDiretoria:{pendente:true}},p),x);
 const r=relatorioPromocoesF11(consolidarPromocoesF11(x,campanha,p));assert.equal(r.indeterminados,2);
 assert.equal(registrarPromocoesF11(x,movimentos).length,2);
});

test('F11 cobertura incompleta arredondada não comprova ausência de minutos',()=>{
 const x={...t,promocoesAcompanhadasF11:registrarPromocoesF11(t,movimentos)};
 const p=new Map([['A',{possiveis:1000,observados:999,minutos:new Map([['1',0]])}]]);
 const r=relatorioPromocoesF11(consolidarPromocoesF11(x,campanha,p));
 assert.equal(r.semMinutos,0);assert.equal(r.indeterminados,2);assert.equal(r.registros[0].resultado.cobertura,99);
});
