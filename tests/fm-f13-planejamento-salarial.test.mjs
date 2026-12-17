import test from 'node:test';
import assert from 'node:assert/strict';
import {planejamentoSalarialF13} from '../src/treinador/planejamentoSalarialF13.js';
const elenco=(n)=>Array.from({length:n},(_,id)=>({id,contrato:3}));
test('divide margem atual por vagas reais, sem mutação ou previsão fictícia',()=>{
 const e=elenco(18);e[0].contrato=1;e[1].emprestimo={dono:'Outro'};const antes=structuredClone(e),r=planejamentoSalarialF13(e,{espacoSalarial:1001});
 assert.deepEqual(r,{vagasAtuais:4,vagasProjetadas:6,margem:1001,excesso:0,referenciaPorVaga:250,carenciasAtuais:null,carenciasProjetadas:null,faltantesProjetados:null,bloqueado:false,atencao:true});
 assert.deepEqual(e,antes);
});
test('teto insuficiente, elenco cheio e dados desconhecidos não inventam verba',()=>{
 const r=planejamentoSalarialF13(elenco(10),{espacoSalarial:-100});
 assert.equal(r.bloqueado,true);assert.equal(r.excesso,100);assert.equal(r.referenciaPorVaga,0);
 assert.equal(planejamentoSalarialF13(elenco(22),{espacoSalarial:100}).referenciaPorVaga,null);
 assert.equal(planejamentoSalarialF13(elenco(22),{espacoSalarial:100}).atencao,false);
 assert.equal(planejamentoSalarialF13([],{}),null);
});

test('22 atletas podem esconder carência grave por posição',()=>{
 const e=elenco(22).map(p=>({...p,posicao:'ATA'}));const r=planejamentoSalarialF13(e,{espacoSalarial:500});
 assert.equal(r.vagasAtuais,0);assert.equal(r.carenciasAtuais,20);assert.equal(r.carenciasProjetadas,20);assert.equal(r.faltantesProjetados.ZAG,4);assert.equal(r.atencao,true);
});

test('posição inválida de save antigo não é apresentada como carência confirmada',()=>{
 const e=elenco(22).map(p=>({...p,posicao:'ATA'}));e[0].posicao='DEF';
 const r=planejamentoSalarialF13(e,{espacoSalarial:500});
 assert.equal(r.vagasAtuais,0);assert.equal(r.carenciasAtuais,null);assert.equal(r.carenciasProjetadas,null);assert.equal(r.faltantesProjetados,null);
});
