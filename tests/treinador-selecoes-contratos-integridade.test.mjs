import test from 'node:test';
import assert from 'node:assert/strict';
import {convocarSelecaoV2} from '../src/treinador/selecoesDinamicasV2.js';
import {avaliarContratoScoutingHistoria} from '../src/treinador/contratoScoutingHistoria.js';
import {registrarConfrontoTecnicoF15} from '../src/treinador/confrontosTecnicosF15.js';
test('convocação elimina duplicados antes das cotas',()=>{
 const p={nac:'BRA',clubeNome:'A',posicao:'GOL',ovr:80};
 const jogadores=[{...p,id:1},{...p,id:1},{...p,id:2},{...p,id:3},p];
 assert.equal(convocarSelecaoV2(jogadores,'BRA').length,3);
});
test('cotação com piso ou exigência inválida não é aceita',()=>{
 const q={status:'negociavel',pedido:100,piso:50,salario:10,saldo:1000,espacoSalarial:100};
 for(const alteracao of [{piso:NaN},{salarioExigido:NaN},{pedido:NaN}])
  assert.equal(avaliarContratoScoutingHistoria({...q,...alteracao},{valor:100,salario:20}).status,'indisponivel');
});
test('histórico ignora partida pendente',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2026};
 assert.equal(registrarConfrontoTecnicoF15(t,{casa:'A',fora:'B',ano:2026,golsCasa:0,golsFora:0,finalPendente:true}),t);
});
