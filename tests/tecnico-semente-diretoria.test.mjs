import test from 'node:test';import assert from 'node:assert/strict';
import {avaliarDiretoriaTemporada} from '../src/treinador/exigenciasTecnico.js';
import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
import {iniciarCarreiraTecnico} from '../src/treinador/tecnico.js';
const t={clube:'Real Madrid',liga:'espanha',diretoria:90,torcida:90,temporadas:[]};
const a={ano:2040,clube:t.clube,liga:t.liga,posicao:2,cumpriuObjetivo:false,titulosConquistados:[]};
test('identidades distintas variam demissões sem modificar o risco da política',()=>{
 const resultados=Array.from({length:400},(_,i)=>avaliarDiretoriaTemporada({...t,sementeDiretoria:'carreira-'+i},a));
 assert.ok(resultados.every(r=>r.risco===.3));
 const n=resultados.filter(r=>r.demitido).length;
 assert.ok(n>=80&&n<=160,n+' / 400');
});
test('save antigo conserva sorteio anterior e recarregar não muda resultado',()=>{
 const antigo=avaliarDiretoriaTemporada(t,a);
 assert.equal(antigo.demitido,geradorTecnico('2040|Real Madrid|diretoria-v2')()<antigo.risco);
 const novo={...t,sementeDiretoria:'abc'};
 assert.deepEqual(avaliarDiretoriaTemporada(novo,a),avaliarDiretoriaTemporada(JSON.parse(JSON.stringify(novo)),a));
});
test('carreira nova persiste identidade de origem e não a substitui ao reabrir',()=>{
 const c={codigo:'id-save-A',nome:'Teste',idade:40,ano:2040,aposentado:true,temporadas:[]};
 const novo=iniciarCarreiraTecnico(c);
 assert.equal(novo.tecnico.sementeDiretoria,c.codigo);
 assert.equal(iniciarCarreiraTecnico(JSON.parse(JSON.stringify(novo))).tecnico.sementeDiretoria,c.codigo);
});
