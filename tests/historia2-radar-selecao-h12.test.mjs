import test from 'node:test';
import assert from 'node:assert/strict';
import {radarSelecaoH12,legadoInternacionalH12} from '../src/jogador/historia2/radarSelecaoH12.js';
const rivais=[{nome:'A',ovr:80},{nome:'B',ovr:76},{nome:'C',ovr:70}];
const card=nota=>({livroH6:{partidas:Array.from({length:6},(_,i)=>({competicao:'liga',ficha:{jogou:true,nota}}))}});
test('H12 radar: titular, convocável, observado, distante e inelegível',()=>{
 assert.equal(radarSelecaoH12({ovr:84,corte:78,rivais}).situacao,'titular');
 const c=radarSelecaoH12({ovr:78,corte:77,rivais,card:card(7.6)});
 assert.equal(c.situacao,'convocavel');assert.equal(c.posicaoFila,2);assert.match(c.fala,/boa fase/);assert.deepEqual(c.rivaisAcima,['A']);
 const o=radarSelecaoH12({ovr:74,corte:76,rivais,card:card(5.8)});
 assert.equal(o.situacao,'observado');assert.equal(o.faltam,2);assert.match(o.fala,/fase ruim/);
 assert.equal(radarSelecaoH12({ovr:60,corte:76,rivais}).situacao,'distante');
 assert.equal(radarSelecaoH12({ovr:70,corte:70,elegivel:false,idade:17}).situacao,'inelegivel');
 assert.equal(radarSelecaoH12({ovr:null,corte:70}),null);
 assert.equal(radarSelecaoH12({ovr:78,corte:77,rivais,card:card(7.6)}).forma,7.6);
 assert.equal(radarSelecaoH12({ovr:78,corte:77,rivais,card:{livroH6:{partidas:[]}}}).forma,null,'sem amostra, sem forma');
});
test('H12 legado internacional',()=>{
 const l=legadoInternacionalH12([{convocado:true,tipo:'copaMundo',jogos:5,gols:2},{convocado:false,tipo:'amistosos',jogos:0},{convocado:true,tipo:'continentalSelecao',jogos:4,gols:1}]);
 assert.deepEqual(l,{convocacoes:2,jogos:9,gols:3,copas:1,continentais:1});
 assert.deepEqual(legadoInternacionalH12(),{convocacoes:0,jogos:0,gols:0,copas:0,continentais:0});
});
