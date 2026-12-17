import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticoSelecaoF12} from '../src/treinador/diagnosticoSelecaoF12.js';
test('três goleiros convocados não significam três disponíveis',()=>{
 const goleiro=id=>({id,nome:id,nac:'BRA',posicao:'GOL',ovr:70,clubeNome:'Santos'});
 const convocados=['a','b','c'].map(goleiro);
 const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',selecoesV2:{selecoes:{BRA:{ano:2026,convocados}}}},mundo:{jogadores:[{...goleiro('a'),suspenso:true},{...goleiro('b'),clubeNome:null},goleiro('c'),goleiro('d'),{...goleiro('e'),nac:'ARG'}]}};
 const antes=structuredClone(c),r=diagnosticoSelecaoF12(c);
 assert.equal(r.contagem.GOL,3);assert.equal(r.goleirosInsuficientes,false);
 assert.equal(r.aptos.GOL,1);assert.equal(r.totalAptos,1);assert.equal(r.goleirosAptosInsuficientes,true);
 assert.equal(r.reposicoes.length,2);assert.equal(r.reposicoes[0].entra.id,'d');assert.equal(r.reposicoes[1].entra,null);assert.deepEqual(c,antes);
});
