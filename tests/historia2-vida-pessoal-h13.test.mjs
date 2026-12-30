import test from 'node:test';
import assert from 'node:assert/strict';
import {ROTINAS_H13,MAX_MOVIMENTOS_H13,rotinaH13,custoRotinaH13,escolherRotinaH13,movimentarH13,livroH13} from '../src/jogador/historia2/vidaPessoalH13.js';
import {projetarFinancasH13} from '../src/jogador/historia2/formacaoSelecaoFinancas.js';
const atleta=(extra={})=>({ano:2030,idade:24,fama:50,patrimonio:1000,contrato:{salario:1000},historia2:{motorLiga:1},temporadas:[],...extra});
test('H13 rotina: padrão neutro, troca e custo proporcional ao salário',()=>{
 const c=atleta();assert.equal(rotinaH13(c).id,'equilibrada');assert.equal(custoRotinaH13(c),0);
 const f=escolherRotinaH13(c,'familia');assert.equal(rotinaH13(f).id,'familia');assert.equal(custoRotinaH13(f),80);
 assert.equal(f.patrimonio,1000,'escolher não cobra na hora');
 assert.equal(escolherRotinaH13(f,'familia'),f);assert.equal(escolherRotinaH13(c,'x'),c);
 const legado=atleta({historia2:null});assert.equal(escolherRotinaH13(legado,'familia'),legado,'carreira antiga não muda');
 for(const r of ROTINAS_H13.slice(1))assert.ok((r.fama<0||r.moral<0||r.lesao>1)&&r.custo>0,r.id+' cobra algo em troca');
});
test('H13 livro registra a diferença real, limita o tamanho e acusa dinheiro fora dele',()=>{
 let c=atleta();assert.equal(movimentarH13(1000,c,'nada'),c);
 c=movimentarH13(1000,{...c,patrimonio:700},'Compra');assert.deepEqual(c.livroH13,[{ano:2030,texto:'Compra',valor:-300,saldo:700}]);
 assert.equal(livroH13(c).conciliado,true);assert.equal(livroH13({...c,patrimonio:900}).conciliado,false);
 for(let i=0;i<200;i++)c=movimentarH13(c.patrimonio,{...c,patrimonio:c.patrimonio+1},'x');
 assert.equal(c.livroH13.length,MAX_MOVIMENTOS_H13);assert.equal(livroH13(c).conciliado,true);
 const legado=atleta({historia2:null});assert.equal(movimentarH13(0,legado,'x').livroH13,undefined);
});
test('H13 toda rotina com custo aparece descrita com o efeito real',()=>{
 for(const r of ROTINAS_H13.slice(1)){if(r.fama)assert.match(r.descricao,new RegExp((r.fama>0?'\\+':'−')+Math.abs(r.fama)+' de fama'));if(r.moral)assert.match(r.descricao,new RegExp((r.moral>0?'\\+':'−')+Math.abs(r.moral)+' de estado mental'));if(r.lesao)assert.match(r.descricao,new RegExp(Math.round(Math.abs(1-r.lesao)*100)+'% '+(r.lesao<1?'menor':'maior')));}
});
test('H13 extrato anual concilia com a vida pessoal',()=>{
 const f=projetarFinancasH13({ano:2031,temporadas:[{ano:2030,clube:'X',patrimonio:500,ganhos:{salario:100,bonus:10,vida:8,comissao:11,manutencao:0,total:91}}]});
 assert.equal(f.extrato[0].conciliado,true);assert.equal(f.extrato[0].vida,8);
});
