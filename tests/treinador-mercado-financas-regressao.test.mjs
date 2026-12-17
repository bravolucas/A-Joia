import test from 'node:test';
import assert from 'node:assert/strict';
import {folhasSalariaisHistoria,dividirSalarioEmprestimo} from '../src/treinador/emprestimoHistoria.js';
import {termosContrapropostaF8} from '../src/treinador/contrapropostaF8.js';
import {condicoesVendaF8} from '../src/treinador/condicoesVendaF8.js';
import {preparoAdversarioHistoria} from '../src/treinador/preparacaoHistoria.js';
test('folha conserva salário de empréstimo e ignora registros inválidos',()=>{
 const p={id:1,clubeNome:'B',salario:11,emprestimo:{historiaV1:true,dono:'A',percentual:50}};
 const folhas=folhasSalariaisHistoria([null,p,{clubeNome:'B',salario:100,aposentado:true}]);
 assert.deepEqual([...folhas],[['B',6],['A',5]]);
 assert.deepEqual(dividirSalarioEmprestimo(11,50),{cessionario:6,proprietario:5});
});
test('contraproposta pequena aumenta efetivamente o preço',()=>{
 const o={tipo:'definitiva',valor:1};
 assert.equal(termosContrapropostaF8(o,1.15).valor,2);
 assert.equal(termosContrapropostaF8(o,NaN),null);
});
test('carência incompleta não bloqueia negociação',()=>{
 const q=condicoesVendaF8({pedido:100,salario:10,titular:true,resistencia:'alta',queda:NaN,carencia:NaN});
 assert.equal(q.ofertaAberta,true);
 assert.ok(q.piso>100);
});
test('preparação não produz NaN com força inválida',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,estrategiaRodada:'atacar'};
 assert.equal(preparoAdversarioHistoria(t,NaN,{forca:70}),null);
 assert.equal(preparoAdversarioHistoria(null,70,{forca:70}),null);
});
