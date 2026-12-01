import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizarTitulosCopas,corrigirTitulosSelecaoLegados,eventosConhecidos} from '../src/historia/historiaFutebol.js';
const base=(tipo='copaMundo',nome='Copa do Mundo')=>({ano:2030,clube:'Corinthians',copa:{tipo,nome,label:'Brasil',nac:'BRA',fim:true,convocado:true,campeao:true},selecao:{tipo,nome,convocado:true,campeao:true,resultado:'Campeão'},torneios:[{tipo,nome,selecao:'Brasil',campeao:'Brasil',vice:'Argentina',faseUsuario:'Campeão'}],titulos:[{tipo,nome}]});
test('título da seleção não é comparado ao clube no fechamento',()=>{
 for(const [tipo,nome] of [['copaMundo','Copa do Mundo'],['continentalSelecao','Copa América'],['continentalSelecao','Eurocopa']]){
  const a=base(tipo,nome);assert.equal(normalizarTitulosCopas(a),a);
  const sem={...a,titulos:[]};assert.deepEqual(normalizarTitulosCopas(sem).titulos,a.titulos);
 }
});
test('recupera taça comprovada, lista e contador sem duplicação',()=>{
 const a={...base(),titulos:[]},c={nac:'BRA',temporadas:[a],titulos:{copaMundo:0},lista:[],historiaFutebol:{anos:[2030],titulos:[{ano:2030,nome:'Copa do Mundo',tipo:'copaMundo',clube:'Argentina'}]}};
 const r=corrigirTitulosSelecaoLegados(c);
 assert.equal(r.titulos.copaMundo,1);assert.equal(r.lista.length,1);assert.equal(r.lista[0].clube,'Brasil');
 assert.equal(r.temporadas[0].titulos[0].tipo,'copaMundo');
 assert.equal(r.historiaFutebol.titulos[0].clube,'Brasil');assert.equal(r.historiaFutebol.titulos[0].voce,true);
 assert.equal(eventosConhecidos(r).find(t=>t.nome==='Copa do Mundo').clube,'Brasil');
 assert.equal(corrigirTitulosSelecaoLegados(r),r);assert.equal(c.lista.length,0);
});
test('vice ou não convocado não ganha título, mesmo com campeão mundial da mesma seleção',()=>{
 const a=base();
 const vice={...a,copa:{...a.copa,campeao:false},selecao:{...a.selecao,campeao:false,resultado:'Vice-campeão'},torneios:[{...a.torneios[0],campeao:'Argentina',faseUsuario:'Vice-campeão'}]};
 assert.deepEqual(normalizarTitulosCopas(vice).titulos,[]);
 const fora={...a,titulos:[],copa:{...a.copa,convocado:false},selecao:{...a.selecao,convocado:false}};
 assert.equal(normalizarTitulosCopas(fora),fora);
});
test('campanha ainda aberta não gera conquista',()=>{
 const a=base(),aberta={...a,titulos:[],copa:{...a.copa,fim:false,campeao:false},selecao:{...a.selecao,campeao:false,resultado:'Convocado'}};
 assert.equal(normalizarTitulosCopas(aberta),aberta);
});
test('libertadores continua validada contra o clube e não a seleção',()=>{
 const a={...base(),torneios:[...base().torneios,{nome:'Libertadores',tipo:'continental',campeao:'Palmeiras'}],titulos:[...base().titulos,{nome:'Libertadores',tipo:'continental'}]};
 assert.deepEqual(normalizarTitulosCopas(a).titulos,base().titulos);
});
