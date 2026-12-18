import test from 'node:test';
import assert from 'node:assert/strict';
import {propostaRenovacaoIAV2} from '../src/treinador/contratosIA_V2.js';
test('renovação não autoriza orçamento desconhecido',()=>{
 const p={idade:25,ovr:70,salario:10};
 assert.equal(propostaRenovacaoIAV2(p,{folha:100,teto:NaN,necessario:true}).aceita,false);
 assert.equal(propostaRenovacaoIAV2(p,{folha:5,teto:100,necessario:true}).aceita,false);
 assert.equal(propostaRenovacaoIAV2(null).aceita,false);
});
