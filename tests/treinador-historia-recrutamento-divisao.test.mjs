import test from 'node:test';
import assert from 'node:assert/strict';
import {dividirSalarioEmprestimo,folhasSalariaisHistoria,avaliarEmprestimoHistoria} from '../src/treinador/emprestimoHistoria.js';
import {prepararFinancasClubesV2,finalizarFinancasClubesV2} from '../src/treinador/financasClubesV2.js';
test('divisão preserva salário total inclusive valores ímpares',()=>{
 for(let s=1;s<=1000;s++)for(const p of [50,100]){const v=dividirSalarioEmprestimo(s,p);assert.equal(v.cessionario+v.proprietario,s);}
 const p={clubeNome:'B',salario:21,emprestimo:{dono:'A',historiaV1:true,percentual:50}};
 assert.deepEqual([...folhasSalariaisHistoria([p])],[['B',11],['A',10]]);
 assert.deepEqual([...folhasSalariaisHistoria([{...p,emprestimo:{dono:'A',percentual:50}}])],[['B',21]]);
 assert.deepEqual([...folhasSalariaisHistoria([{...p,clubeNome:'A',emprestimo:undefined}])],[['A',21]]);
});
test('cotação aceita somente percentuais previstos e respeita margem salarial efetiva',()=>{
 const q={status:'negociavel',id:'1',clube:'B',ano:2030,origem:'A',salario:21,contrato:3,ateTemporada:1,espacoSalarial:11};
 assert.equal(avaliarEmprestimoHistoria(q,q,50).aceita,true);assert.equal(avaliarEmprestimoHistoria(q,q,100).aceita,false);assert.equal(avaliarEmprestimoHistoria(q,q,25).aceita,false);
});
test('balanço anual cobra cada clube uma vez e após retorno proprietário assume salário integral',()=>{
 const p={id:1,clubeNome:'B',posicao:'ATA',idade:22,ovr:70,liga:'brasileirao',salario:21,contrato:3,emprestimo:{dono:'A',historiaV1:true,percentual:50}};
 const mundo={jogadores:[p]},clubes=['A','B'].map(nome=>({nome,forca:70,liga:'brasileirao'}));
 const preparo=prepararFinancasClubesV2({mundo,clubes,ano:2030});
 assert.equal(preparo.balancos.A.salariosJogadores,120);assert.equal(preparo.balancos.B.salariosJogadores,132);
 const retorno={...p,clubeNome:'A',contrato:2,emprestimo:undefined};
 const fim=finalizarFinancasClubesV2(mundo,preparo,[retorno]);
 assert.equal(fim.financasClubesV2.A.folhaMensal,21);assert.equal(fim.financasClubesV2.B.folhaMensal,0);
});
