import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarNegociacaoF11,relatorioNegociacoesF11} from '../src/treinador/negociacoesProfissionaisF11.js';
const t={modalidade:'historia',motorTecnicoVersao:2,ano:2031};
const termos={proposta:{nome:'A',tipo:'clube',salario:100,objetivo:'Subir',motivo:'Candidatura aceita'},estrategia:'salario',risco:.25,salarioPedido:108,clausula:true};
test('F11 registra termos e diferencia recusa de contrato aceito',()=>{
 const recusa=registrarNegociacaoF11(t,{...termos,aceita:false});const a=recusa.negociacoesF11[0];assert.equal(a.salarioPedido,108);assert.equal(a.clausulaSolicitada,true);assert.equal(a.aceita,false);assert.equal(a.salarioContratado,undefined);assert.equal(a.origem,'candidatura');
 const aceito=registrarNegociacaoF11({...t,...recusa},{...termos,aceita:true,contratado:{salario:108,clausulaRebaixamento:{clube:'A',ano:2031}}});
 const r=relatorioNegociacoesF11({...t,...aceito});assert.equal(r.total,2);assert.equal(r.aceitas,1);assert.equal(r.recusadas,1);assert.equal(r.registros[0].clausulaContratada,true);assert.equal(r.registros[0].salarioContratado,108);assert.equal(t.negociacoesF11,undefined);assert.equal(recusa.negociacoesF11.length,1);
});
test('F11 preserva Express, cláusula nacional e ausência de registros',()=>{
 assert.equal(Object.keys(registrarNegociacaoF11({...t,modalidade:'express'},{...termos,aceita:true})).length,0);
 assert.equal(relatorioNegociacoesF11({...t,ultimaNegociacao:{aceita:true}}).total,0);
 const a=registrarNegociacaoF11(t,{...termos,proposta:{...termos.proposta,tipo:'selecao'},aceita:true,contratado:{salario:120}}).negociacoesF11[0];assert.equal(a.clausulaSolicitada,false);assert.equal(a.clausulaContratada,false);
});
