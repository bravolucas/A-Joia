import test from 'node:test';import assert from 'node:assert/strict';
import {avaliarDiretoriaTemporada} from '../src/treinador/exigenciasTecnico.js';
import {iniciarCarreiraTecnico} from '../src/treinador/tecnico.js';
const t={clube:'Real Madrid',liga:'espanha',diretoria:80,torcida:80,temporadas:[]};
const a={ano:2040,clube:t.clube,liga:t.liga,posicao:2,cumpriuObjetivo:false,titulosConquistados:[]};
test('identidades diferentes variam a decisão da diretoria sem permitir rerrolagem',()=>{
 const resultados=Array.from({length:400},(_,i)=>avaliarDiretoriaTemporada({...t,sementeDiretoria:'carreira-'+i},a));
 assert.ok(resultados.every(r=>r.risco===resultados[0].risco));
 const n=resultados.filter(r=>r.demitido).length;assert.ok(n>=60&&n<=160,n+' / 400');
 const novo={...t,sementeDiretoria:'abc'};
 assert.deepEqual(avaliarDiretoriaTemporada(novo,a),avaliarDiretoriaTemporada(JSON.parse(JSON.stringify(novo)),a));
});
test('títulos anteriores dão crédito limitado e fracassos repetidos aumentam a pressão',()=>{
 const base={...t,sementeDiretoria:'teste'};
 const sucesso={...base,temporadas:[{ano:2039,clube:t.clube,cumpriuObjetivo:true,titulosConquistados:['Liga','Copa']}]};
 const fracasso={...base,temporadas:[2038,2039].map(ano=>({ano,clube:t.clube,cumpriuObjetivo:false,titulosConquistados:[]}))};
 assert.ok(avaliarDiretoriaTemporada(sucesso,a).risco<avaliarDiretoriaTemporada(base,a).risco);
 assert.ok(avaliarDiretoriaTemporada(fracasso,a).risco>avaliarDiretoriaTemporada(base,a).risco);
 assert.ok(avaliarDiretoriaTemporada(sucesso,{...a,posicao:5}).risco>.7);
 assert.equal(avaliarDiretoriaTemporada(sucesso,{...a,posicao:20,rebaixado:true}).risco,1);
 assert.equal(avaliarDiretoriaTemporada(fracasso,{...a,posicao:5,titulosConquistados:['UEFA Champions League']}).demitido,false);
});
test('nova carreira persiste identidade; política de saves legados permanece inalterada',()=>{
 const c={codigo:'id-save-A',nome:'Teste',idade:40,ano:2040,aposentado:true,temporadas:[]};
 const novo=iniciarCarreiraTecnico(c);
 assert.equal(novo.tecnico.sementeDiretoria,c.codigo);
 assert.equal(iniciarCarreiraTecnico(JSON.parse(JSON.stringify(novo))).tecnico.sementeDiretoria,c.codigo);
 assert.equal(avaliarDiretoriaTemporada(t,{...a,posicao:3}).risco,.9);
});


test('Libertadores concede crédito sem garantir emprego em crise ou quebra contratual',()=>{
 const base={clube:'Flamengo',liga:'brasileirao',diretoria:80,torcida:80,temporadas:[],sementeDiretoria:'auditoria-220'};
 const a={ano:2040,clube:base.clube,liga:base.liga,posicao:6,cumpriuObjetivo:false,titulosConquistados:['Libertadores']};
 assert.ok(avaliarDiretoriaTemporada(base,a).risco<=.04);
 assert.ok(avaliarDiretoriaTemporada(base,{...a,posicao:8}).risco>.04);
 assert.ok(avaliarDiretoriaTemporada(base,{...a,titulosConquistados:['Copa do Brasil']}).risco>.04);
 assert.ok(avaliarDiretoriaTemporada({...base,promessaContrato:{clube:base.clube,posicaoMaxima:3}},a).risco>.04);
 assert.equal(avaliarDiretoriaTemporada({...base,contratoCurto:{clube:base.clube,ano:a.ano}},a).risco,1);
 assert.equal(avaliarDiretoriaTemporada({...base,diretoria:0,torcida:0},a).demitido,true);
 assert.ok(avaliarDiretoriaTemporada(base,{...a,posicao:19,rebaixado:true}).risco>.04);
});
