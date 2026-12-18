import test from 'node:test';
import assert from 'node:assert/strict';
import {relatorioCandidaturasF11} from '../src/treinador/relatorioCandidaturasF11.js';
test('F11: retrospectiva anual usa candidaturas únicas e motivos registrados',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,ano:2027,candidaturasTecnico:[{ano:2027,clube:'A',aceito:false,motivo:'Experiência insuficiente'},{ano:2027,clube:'A',aceito:false,motivo:'Duplicado'},{ano:2027,clube:'B',aceito:true},{ano:2026,clube:'A',aceito:false},{ano:2026,clube:'C',aceito:false,motivo:'Experiência insuficiente'}]};
 const antes=structuredClone(t),r=relatorioCandidaturasF11(t);
 assert.deepEqual(r.porAno,[{ano:2027,total:2,aceitas:1,recusadas:1},{ano:2026,total:2,aceitas:0,recusadas:2}]);
 assert.deepEqual(r.motivosRecusa,[{motivo:'Experiência insuficiente',total:2},{motivo:'Motivo não registrado',total:1}]);assert.equal(r.total,4);assert.equal(r.taxaInteresse,.25);assert.deepEqual(t,antes);
 assert.equal(relatorioCandidaturasF11({...t,modalidade:'express'}),null);
});

test('F11: retrospectiva tolera saves antigos e exclui temporadas futuras',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,ano:2027};
 for(const candidaturasTecnico of [undefined,null,{},42,'invalid']){
  const save={...t,candidaturasTecnico};
  assert.equal(relatorioCandidaturasF11(save).total,0);
 }
 const save={...t,candidaturasTecnico:[null,{ano:2028,clube:'Futuro',aceito:true},{ano:2027,clube:'Atual',aceito:true}]};
 const antes=structuredClone(save),r=relatorioCandidaturasF11(save);
 assert.equal(r.total,1);assert.equal(r.registros[0].clube,'Atual');assert.deepEqual(save,antes);
});
