import test from 'node:test';
import assert from 'node:assert/strict';
import {cargaDaPartidaHistoria,fadigaEntrePartidasHistoria} from '../src/treinador/condicaoFisicaHistoria.js';
import {definirPlanoTreinoHistoria} from '../src/treinador/treinamentoHistoria.js';
import {avaliarExpectativaHistoria} from '../src/treinador/convivenciaHistoria.js';

test('carga persistida inválida ou duplicada não multiplica fadiga',()=>{
 const j={partidaId:'a',ano:2026,data:1,escalacao:{clube:'A'},cargaFisicaHistoria:[['1',90],[1,90],null,['2',NaN],['3',-1]]};
 assert.deepEqual(cargaDaPartidaHistoria(j,'A'),[['1',90]]);
 assert.equal(fadigaEntrePartidasHistoria([j,j],'A',2026,1).get('1'),28);
});
test('treinador desempregado ou demitido não define plano',()=>{
 const base={modalidade:'historia',motorTecnicoVersao:2,ano:2026,clube:'A'};
 for(const t of [{...base,desempregado:true},{...base,demitido:true},{...base,clube:null}])
  assert.equal(definirPlanoTreinoHistoria(t,'intenso'),t);
});
test('expectativas ignoram registros impossíveis e papéis desconhecidos',()=>{
 const jogos=[...Array.from({length:4},()=>({minutos:90,duracao:90})),null,{minutos:200,duracao:90},{minutos:-1,duracao:90}];
 const a=avaliarExpectativaHistoria({papel:'titular',jogos});
 assert.equal(a.jogos,4);
 assert.equal(a.status,'avaliando');
 assert.equal(avaliarExpectativaHistoria({papel:'constructor',jogos}).status,'avaliando');
});
