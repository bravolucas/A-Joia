import test from 'node:test';
import assert from 'node:assert/strict';
import {partidaAutomaticaH6} from '../src/jogador/historia2/copasAutomaticas.js';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
const c={museuId:'auto-h6',ano:2030,posicao:'ATA',attrs:{finalizacao:80,passe:70,drible:75},historia2:{versao:1,ativo:true,motorLiga:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorCopasAutomaticas:1}};
const novo=(atleta=c)=>iniciarLivroH6(atleta,{ano:2030,clube:'A',posicao:'ATA'},{optIn:true});
const anterior={ano:2030,usuario:'A',nome:'Copa',tipo:'continental',seed:'auto',fase:'grupos',agendaIA:true,rodada:0,totalRodadas:2,manual:[1],calendario:[[{casa:'A',fora:'B'}],[{casa:'C',fora:'A'}]],jogosUsuario:[]};
const jogo={casa:'A',fora:'B',golsCasa:2,golsFora:1,rodada:1,fase:'Fase de grupos'};
const depois={...anterior,rodada:1,jogosUsuario:[jogo]};
test('H6 automática identifica partida nova com data e chave estável',()=>{
 const a=novo(),p=partidaAutomaticaH6(a,anterior,depois,4.1);
 assert.equal(p.data,4.1);assert.equal(p.competicao,'Copa');assert.deepEqual(p.jogo,jogo);
 assert.deepEqual(partidaAutomaticaH6(JSON.parse(JSON.stringify(a)),anterior,depois,4.1),p);
 const b=registrarPartidaH6(a,{...jogo,ano:2030,competicao:p.competicao,data:p.data,lances:{jogou:true,titular:true,minutos:90,gols:1,assist:0}},p.origem);
 assert.equal(b.livroH6.partidas[0].id,p.id);
 assert.equal(partidaAutomaticaH6(b,anterior,depois,4.1),null);
});
test('H6 automática preserva opt-in e rejeita rodadas manuais, calendário ambíguo ou sem data',()=>{
 const a=novo();
 assert.equal(partidaAutomaticaH6(novo({...c,historia2:{...c.historia2,motorCopasAutomaticas:0}}),anterior,depois,4.1),null);
 for(const cp of [{...anterior,manual:[0]},{...anterior,fase:'mata'},{...anterior,calendario:[{}]},{...anterior,calendario:[[...anterior.calendario[0],{casa:'A',fora:'C'}]]},{...anterior,usuario:'C'}])assert.equal(partidaAutomaticaH6(a,cp,depois,4.1),null);
 assert.equal(partidaAutomaticaH6(a,anterior,depois,null),null);
 assert.equal(partidaAutomaticaH6(a,anterior,{...depois,jogosUsuario:[jogo,{...jogo}]},4.1),null);
});
test('H6 automática não inventa data retrospectiva nem aceita arquivo reescrito',()=>{
 const a=novo(),b=registrarPartidaH6(a,{...jogo,ano:2030,competicao:'liga',data:5,lances:{jogou:true,minutos:90,gols:0,assist:0}},'liga|L|1');
 assert.equal(partidaAutomaticaH6(b,anterior,depois,4.1),null);
 const antiga={...jogo,casa:'C',fora:'A',rodada:0};
 assert.equal(partidaAutomaticaH6(a,{...anterior,jogosUsuario:[antiga]},{...depois,jogosUsuario:[{...antiga,golsCasa:3},jogo]},4.1),null);
 assert.equal(partidaAutomaticaH6(a,anterior,{...depois,jogosUsuario:[{...jogo,fora:'C'}]},4.1),null);
});
