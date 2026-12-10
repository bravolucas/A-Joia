import test from 'node:test';import assert from 'node:assert/strict';
import {candidatoPontoHistoria as candidato,atualizarPontoHistoria as atualizar} from '../src/simulacao/pontoRecuperacaoHistoria.js';
const chave='ajoia_treinador_v1',v={etapa:'tecnico',c:{nome:'Teste',codigo:'CP-1',tecnico:{modalidade:'historia',motorTecnicoVersao:2,origem:'treinador-independente',fase:'resultado',ano:2027,temporadas:[{ano:2026}],universo:{versao:1,anos:[2026]}}}};
test('ponto exige ano arquivado e encerramento confirmado',()=>{
 const p=candidato(chave,v);assert.equal(p.ano,2026);assert.equal(atualizar(null,p),true);assert.equal(atualizar(p,p),false);assert.equal(atualizar(p,{...p,ano:2025}),false);assert.equal(atualizar(p,{...p,ano:2027}),true);
 for(const alteracao of [{fase:'calendario'},{temporadas:[{ano:2027}]},{temporadas:[{ano:2026,avaliacaoDiretoria:{pendente:true}}]},{universo:{versao:1,anos:[]}},{copasEmJogo:{}},{motorTecnicoVersao:1}])assert.equal(candidato(chave,{...v,c:{...v.c,tecnico:{...v.c.tecnico,...alteracao}}}),null);
 assert.equal(candidato('ajoia_express_anual_v1',v),null);assert.equal(candidato('ajoia_rapido_v1',v),null);
});
