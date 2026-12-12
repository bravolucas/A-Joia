import test from 'node:test';
import assert from 'node:assert/strict';
import {compromissosSalariaisF9} from '../src/treinador/compromissosSalariaisF9.js';

test('F9.1: folha contratada por temporada, com empréstimos e contratos sem duração',()=>{
 const emp=(dono,percentual=100)=>({historiaV1:true,dono,percentual});
 const jogadores=[
  {id:1,clubeNome:'A',salario:10,contrato:3},
  {id:2,clubeNome:'A',salario:5,contrato:1},
  {id:3,clubeNome:'A',salario:7},                                   // sem duração: à parte
  {id:4,clubeNome:'A',salario:9,contrato:2,emprestimo:emp('B',50)},  // emprestado ao A: só a parcela de agora
  {id:5,clubeNome:'C',salario:8,contrato:3,emprestimo:emp('A',50)},  // emprestado pelo A: parcela agora e integral depois
  {id:6,clubeNome:'A',salario:99,contrato:2,aposentado:true},
  {id:7,clubeNome:'Z',salario:50,contrato:4},
 ];
 const r=compromissosSalariaisF9(jogadores,'A');
 assert.deepEqual(r.anos.map(a=>[a.folhaMensal,a.contratos]),[[10+5+5+4,4],[10+8,2],[10+8,2],[0,0]]);
 assert.equal(r.desconhecidos,1);
 assert.equal(compromissosSalariaisF9(jogadores,null),null);
});
