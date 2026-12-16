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

import {CLUBES_CONVITES_TECNICO,negociarContratoTecnico,salarioNegociadoTecnico,riscoNegociacaoTecnico} from '../src/treinador/tecnico.js';
test('F11 integra histórico à negociação real sem modificar resultado ou salário',()=>{
 const p={...CLUBES_CONVITES_TECNICO.find(x=>x.nome==='Flamengo'),tipo:'clube',motivo:'Candidatura aceita'};
 const c={nome:'Auditoria',idade:50,ano:2031,tecnico:{...t,fase:'resultado',desempregado:true,clube:null,reputacao:70,temporadas:[],propostas:[p]}};
 const antes=JSON.stringify(c),recusa=negociarContratoTecnico(c,p.nome,'salario',()=>0,{clausula:true});
 assert.equal(recusa.tecnico.ultimaNegociacao.aceita,false);assert.equal(recusa.tecnico.negociacoesF11[0].aceita,false);
 assert.equal(recusa.tecnico.negociacoesF11[0].risco,riscoNegociacaoTecnico(c.tecnico,p,'salario'));
 const sucesso=negociarContratoTecnico(c,p.nome,'ambicioso',()=>.99,{clausula:true}),r=relatorioNegociacoesF11(JSON.parse(JSON.stringify(sucesso.tecnico)));
 assert.equal(sucesso.tecnico.clube,p.nome);assert.equal(sucesso.tecnico.salario,salarioNegociadoTecnico(p,'ambicioso',true));assert.equal(r.registros[0].salarioContratado,sucesso.tecnico.salario);assert.equal(r.registros[0].posicaoPrometida,4);assert.equal(r.registros[0].clausulaContratada,true);assert.equal(JSON.stringify(c),antes);
});
