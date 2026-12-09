import test from 'node:test';
import assert from 'node:assert/strict';
import {preliminaresLibertadoresHistoria as pre,anexarPreliminaresLibertadoresHistoria as anexar,criarCampanhaCopa,simularCampanhaCopa,resumoCampanhaCopa,criarLibertadoresPreliminarHistoria,decisaoCopa,escolherCopa,continuarCopa,rodadaAutomaticaCopa,avancarCopaAutomatica} from '../src/treinador/copasEscolha.js';
const clubes=Array.from({length:44},(_,i)=>({nome:'C'+String(i).padStart(2,'0'),pais:'P'+i%10,forca:60+i%22,entrada:i<24?'principal':'pre'}));
const op={clubes,ano:2030,seed:'pre-cap5',usuario:'C00'};
test('preliminares preservam 24 vagas diretas e decidem oito vagas em doze duelos',()=>{
 const antes=JSON.stringify(op),r=pre(op);
 assert.ok(r);assert.equal(r.clubes.length,32);assert.equal(r.classificados.length,8);assert.equal(r.eliminados.length,12);
 assert.ok(clubes.slice(0,24).every(x=>r.clubes.some(y=>y.nome===x.nome)));
 assert.equal(new Set(r.clubes.map(x=>x.nome)).size,32);assert.ok(r.eliminados.every(n=>!r.clubes.some(x=>x.nome===n)));
 const jogos=r.fases.flatMap(f=>f.jogos);assert.equal(jogos.length,12);
 for(const j of jogos){const [ida,volta]=j.partidas;assert.equal(ida.casa,volta.fora);assert.equal(ida.fora,volta.casa);assert.equal(j.golsCasa,ida.golsCasa+volta.golsFora);assert.equal(j.golsFora,ida.golsFora+volta.golsCasa);assert.ok([j.casa,j.fora].includes(j.vencedor));assert.ok(![j.casa,j.fora].includes('C00'));}
 assert.deepEqual(pre({...op,clubes:[...clubes].reverse()}),r);assert.equal(JSON.stringify(op),antes);
 assert.equal(pre({...op,usuario:'C24'}),null);assert.equal(pre({...op,clubes:clubes.slice(0,31)}),null);
 assert.equal(pre({...op,clubes:[...clubes,clubes[0]]}),null);
});
test('edição arquiva todos os duelos preliminares e exclui os eliminados dos grupos e da final',()=>{
 const r=pre(op),opts={nome:'Libertadores',tipo:'continental',usuario:'C00',forcaUsuario:60,clubes:r.clubes,ano:2030,formato:'grupos',seed:'pre-grupos',motorTecnicoVersao:2};
 const inicial=anexar(criarCampanhaCopa(opts),r);assert.equal(inicial.fases.length,r.fases.length);assert.equal(inicial.jogosUsuario.length,0);
 const fim=anexar(simularCampanhaCopa(opts),r),resumo=resumoCampanhaCopa(fim);
 assert.ok(resumo.campeao);assert.equal(resumo.grupos.length,8);assert.deepEqual(resumo.fases.slice(0,r.fases.length),r.fases);
 assert.ok(resumo.grupos.flatMap(g=>g.classificacao).every(x=>!r.eliminados.includes(x.nome)));
 assert.ok(!r.eliminados.includes(resumo.campeao));assert.deepEqual(JSON.parse(JSON.stringify(resumo)).preliminaresHistoria,resumo.preliminaresHistoria);
});

import {dataCopa} from '../src/competicoes/calendarioCopas.js';
test('preliminares no calendário: 32 vagas, nenhum sorteio antecipado, recarga em cada ação',()=>{
 for(const usuario of ['C00','C24','C25']){
  let c=criarLibertadoresPreliminarHistoria({...op,usuario,forcaUsuario:clubes.find(x=>x.nome===usuario).forca});
  assert.ok(c.preliminarAtivaHistoria);assert.equal(c.gruposSorteados,undefined);
  let data=-Infinity,passos=0;
  while(c.preliminarAtivaHistoria&&passos++<40){
   const d=decisaoCopa(c),auto=rodadaAutomaticaCopa(c),dia=dataCopa(c);
   assert.ok(dia>=data);data=dia;
   const avancar=x=>auto?avancarCopaAutomatica(x):d?escolherCopa(x,d.chave,d.penaltis?'canto':'controlar'):continuarCopa(x);
   const n=avancar(c);assert.notEqual(n,c);assert.deepEqual(avancar(JSON.parse(JSON.stringify(c))),n);c=n;
  }
  assert.equal(c.fase,'grupos');assert.equal(c.participantes,32);assert.equal(c.usuario,usuario);
  const inscritos=c.gruposSorteados.flatMap(g=>g.times);
  assert.equal(new Set(inscritos).size,32);assert.ok(clubes.slice(0,24).every(x=>inscritos.includes(x.nome)));
  assert.equal(c.fases.flatMap(f=>f.jogos).length,12);assert.equal(c.preliminaresHistoria.classificados.length,8);assert.equal(c.eliminados.length,12);
  assert.ok(c.eliminados.every(n=>!inscritos.includes(n)));assert.ok(c.jogosUsuario.every(j=>[j.casa,j.fora].includes(usuario)));
  assert.equal(!!c.eliminadoPre,!inscritos.includes(usuario));
  if(c.eliminadoPre)assert.ok(rodadaAutomaticaCopa(c));
 }
});
test('preliminar externa não produz decisão manual nem campeão antecipado',()=>{
 let c=criarLibertadoresPreliminarHistoria({...op,forcaUsuario:60,externaSulHistoria:true});
 for(let i=0;c.preliminarAtivaHistoria&&i<20;i++){assert.equal(decisaoCopa(c),null);assert.ok(rodadaAutomaticaCopa(c));c=avancarCopaAutomatica(c);}
 assert.equal(c.fase,'grupos');assert.equal(c.campeao,null);assert.equal(c.jogosUsuario.length,0);assert.equal(decisaoCopa(c),null);
});
