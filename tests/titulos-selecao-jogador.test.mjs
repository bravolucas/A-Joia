import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizarTitulosCopas,corrigirTitulosSelecaoLegados,eventosConhecidos} from '../src/historia/historiaFutebol.js';
import {jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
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

test('edição mundial divergente usa a final gravada, sem repetir partidas',()=>{
 const a=base(),final={casa:'Brasil',fora:'Argentina',golsCasa:2,golsFora:1,vencedor:'Brasil',fase:'Final'};
 a.torneios[0].fases=[{fase:'Final',jogos:[final]}];
 const antiga={ano:2030,nome:'Copa do Mundo',tipo:'copaMundo',campeao:'Argentina',vice:'Brasil',jogos:[{...final,golsCasa:1,golsFora:2,vencedor:'Argentina'}]};
 const outra={ano:2034,nome:'Copa do Mundo',campeao:'França',jogos:[]};
 const c={nac:'BRA',temporadas:[a],titulos:{copaMundo:1},lista:[{ano:2030,nome:'Copa do Mundo',tipo:'copaMundo',clube:'Brasil'}],historiaFutebol:{titulos:[{ano:2030,nome:'Copa do Mundo',tipo:'copaMundo',clube:'Brasil',voce:true}]},universo:{edicoes:[antiga,outra]}};
 const r=corrigirTitulosSelecaoLegados(c),e=r.universo.edicoes[0];assert.equal(e.campeao,'Brasil');assert.equal(e.vice,'Argentina');assert.equal(jogosDaEdicao(e)[0].golsCasa,2);assert.equal(jogosDaEdicao(e).length,1);assert.equal(r.universo.edicoes[1],outra);assert.equal(r.titulos.copaMundo,1);assert.equal(corrigirTitulosSelecaoLegados(r),r);assert.equal(c.universo.edicoes[0],antiga);
 const semFinal={...c,temporadas:[{...a,torneios:[{...a.torneios[0],fases:[]}]}]};assert.equal(corrigirTitulosSelecaoLegados(semFinal),semFinal);
});
