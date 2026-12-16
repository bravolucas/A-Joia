import test from 'node:test';
import assert from 'node:assert/strict';
import {entrevistaContextualF11} from '../src/treinador/entrevistaContextualF11.js';
import {registrarNegociacaoF11} from '../src/treinador/negociacoesProfissionaisF11.js';
const p={nome:'Avaí',liga:'brasileirao',tipo:'clube',salario:20};
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2030,propostas:[p],temporadas:[{ano:2029,clube:'Santos',liga:'brasileirao',posicao:5,jogos:38},{ano:2028,clube:'B',liga:'espanha',posicao:1,interrompida:true}]};
test('F11 entrevista usa apenas proposta disponível e campanhas registradas',()=>{
 const antes=JSON.stringify(t),e=entrevistaContextualF11(t,p);
 assert.equal(e.evidencia.campanhas,1);assert.equal(e.evidencia.mesmaLiga,1);assert.equal(e.evidencia.credencial,null);assert.equal(e.evidencia.reforcosAcompanhados,null);assert.equal(e.evidencia.operacoesFinanceiras,null);
 assert.equal(entrevistaContextualF11(t,{...p,nome:'Outro'}),null);
 assert.equal(entrevistaContextualF11({...t,modalidade:'express'},p),null);
 assert.equal(JSON.stringify(t),antes);
});
test('F11 distingue seleção de clube e conserva a resposta na negociação',()=>{
 const s={nome:'Portugal',tipo:'selecao',liga:'selecao:UEFA'},e=entrevistaContextualF11({...t,propostas:[s]},s);
 assert.equal(e.perfil,'selecao');assert.equal(e.prioridade,'Preparação da seleção');
 const r=registrarNegociacaoF11(t,{proposta:p,estrategia:'salario',risco:.2,salarioPedido:24,aceita:false}).negociacoesF11[0];
 assert.equal(r.entrevistaF11.resposta,entrevistaContextualF11(t,p).respostas.salario);assert.equal(r.entrevistaF11.evidencia.campanhas,1);assert.equal(r.aceita,false);assert.equal(r.risco,.2);
});
