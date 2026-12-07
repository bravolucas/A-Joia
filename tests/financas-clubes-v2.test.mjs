import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararFinancasClubesV2,registrarMovimentoFinanceiroV2,finalizarFinancasClubesV2} from '../src/treinador/financasClubesV2.js';
const clubes=[{nome:'A',liga:'franca',forca:75},{nome:'B',liga:'franca',forca:75}];
const jogadores=clubes.flatMap(c=>Array.from({length:22},(_,i)=>({id:c.nome+i,clubeNome:c.nome,liga:c.liga,ovr:75,idade:25,contrato:3,salario:60})));
const temporada={classificacoesMundo:{franca:{classificacao:[{nome:'A'},{nome:'B'}]}},torneios:[{nome:'Copa',tipo:'copa',campeao:'A'}]};
test('resultados afetam receitas e transferências conservam caixa',()=>{
 const mundo={jogadores,caixaClubes:{A:5000,B:5000}},antes=JSON.stringify(mundo);
 const p=prepararFinancasClubesV2({mundo,clubes,ano:2030,temporada});
 assert.ok(p.balancos.A.receita>p.balancos.B.receita);assert.equal(JSON.stringify(mundo),antes);
 const total=p.caixa.A+p.caixa.B;p.caixa.A-=100;p.caixa.B+=100;registrarMovimentoFinanceiroV2(p.balancos,'B','A',100);
 const n=finalizarFinancasClubesV2(mundo,p,jogadores);assert.equal(n.financasClubesV2.A.saldo+n.financasClubesV2.B.saldo,total);assert.equal(n.financasClubesV2.A.historico[0].compras,100);
});
test('déficit gera dívida contabilizada',()=>{
 const mundo={jogadores:jogadores.map(p=>({...p,salario:5000})),caixaClubes:{A:0,B:0}};
 const p=prepararFinancasClubesV2({mundo,clubes,ano:2030,temporada}),b=p.balancos.A;
 assert.ok(b.resultado<0&&b.divida>0);assert.equal(p.caixa.A,0);assert.equal(b.divida,b.novoCredito);assert.ok(b.tetoSalarial<5000*22);
 assert.equal(b.abertura+b.resultado+b.novoCredito-b.amortizacao,b.saldoAntesMercado);
});
test('saldo da gestão e fechamento sem aporte duplicado',()=>{
 const mundo={jogadores,caixaClubes:{A:5000,B:5000},gestoesClubes:{A:{saldo:1234}},receitasMercado:{A:200}};
 const p=prepararFinancasClubesV2({mundo,clubes,ano:2030,temporada,clubeControlado:'A',gestaoAtual:{clube:'A',saldo:1234}});
 assert.equal(p.balancos.A.abertura,1234);
 const n=finalizarFinancasClubesV2(mundo,p,jogadores);assert.equal(n.gestoesClubes.A.saldo,n.financasClubesV2.A.saldo);assert.equal(n.gestoesClubes.A.financasAno,2030);assert.equal(n.receitasMercado.A,undefined);
 const r=prepararFinancasClubesV2({mundo:{...mundo,...n,caixaClubes:p.caixa},clubes,ano:2030,temporada});assert.equal(Object.keys(r.balancos).length,0);
});

test('queda esportiva não destrói receita comercial; divisão e desempenho continuam relevantes',()=>{
 const mundo={jogadores,caixaClubes:{A:5000,B:5000}};
 const base=prepararFinancasClubesV2({mundo,clubes,ano:2030,temporada});
 const queda=prepararFinancasClubesV2({mundo,clubes:clubes.map(c=>({...c,forca:60,forcaInstitucional:75})),ano:2030,temporada});
 assert.ok(queda.balancos.A.receita<base.balancos.A.receita);
 assert.ok(queda.balancos.A.receita>base.balancos.A.receita*.45);
 const rebaixado=prepararFinancasClubesV2({mundo,clubes:clubes.map(c=>({...c,liga:'franca2',forcaInstitucional:75})),ano:2030});
 assert.ok(rebaixado.balancos.A.receita<base.balancos.A.receita*.6);
 const n=finalizarFinancasClubesV2(mundo,queda,jogadores);assert.equal(n.financasClubesV2.A.forcaInstitucional,75);
});
test('folha salarial e endividamento não geram receitas artificiais',()=>{
 const base={jogadores,caixaClubes:{A:0,B:0}};
 const a=prepararFinancasClubesV2({mundo:base,clubes,ano:2030,temporada});
 const caro={...base,jogadores:jogadores.map(p=>({...p,salario:5000})),financasClubesV2:{A:{ultimoAno:2029,divida:5000,forcaInstitucional:75,saldo:0}}};
 const b=prepararFinancasClubesV2({mundo:caro,clubes,ano:2030,temporada});
 assert.equal(a.balancos.A.receita,b.balancos.A.receita);assert.equal(b.balancos.A.juros,200);assert.ok(b.balancos.A.novoCredito>0);
});

test('comissão técnica paga na janela não é descontada novamente no fechamento',()=>{
 const mundo={jogadores,caixaClubes:{A:5000,B:5000}};
 const sem=prepararFinancasClubesV2({mundo,clubes,ano:2030,temporada,clubeControlado:'A',gestaoAtual:{clube:'A',saldo:5000}}).balancos.A;
 const com=prepararFinancasClubesV2({mundo,clubes,ano:2030,temporada,clubeControlado:'A',gestaoAtual:{clube:'A',saldo:4760,comissao:[{id:'auxiliar',ano:2030,salario:20,custo:240}]}}).balancos.A;
 assert.equal(com.comissaoPrePaga,240);assert.equal(com.salariosComissao,240);assert.equal(com.salarios,sem.salarios);assert.equal(com.resultado,sem.resultado);assert.equal(com.saldoAntesMercado,sem.saldoAntesMercado-240);
 const parcial=prepararFinancasClubesV2({mundo,clubes,ano:2030,temporada,clubeControlado:'A',gestaoAtual:{clube:'A',saldo:4880,comissao:[{id:'auxiliar',ano:2030,salario:20,custo:120}]}}).balancos.A;
 assert.equal(parcial.salarios,sem.salarios+120);assert.equal(parcial.saldoAntesMercado,com.saldoAntesMercado);
});
