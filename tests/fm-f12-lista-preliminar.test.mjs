import test from 'node:test';
import assert from 'node:assert/strict';
import {agirPreliminarF12,lerPreliminarF12} from '../src/treinador/listaPreliminarF12.js';
const jogador=(id,posicao='MC',extra={})=>({id,nome:'Atleta '+id,nac:'BRA',clubeNome:'A',posicao,ovr:70,idade:24,...extra});
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'selecao',selecao:'BRA',ano:2030,fase:'pretemporada',selecoesV2:{selecoes:{BRA:{ano:2030,convocados:[jogador(1,'GOL')]}}}},mundo:{jogadores:[...Array.from({length:4},(_,i)=>jogador(i+1,'GOL')),...Array.from({length:12},(_,i)=>jogador(i+10,'ZAG')),...Array.from({length:12},(_,i)=>jogador(i+30,'MC')),...Array.from({length:12},(_,i)=>jogador(i+50,'ATA')),jogador(90,'MC',{nac:'ARG'}),jogador(91,'MC',{suspenso:true}),jogador(92),jogador(92)]}};
const agir=(c,tipo,id)=>agirPreliminarF12(c,{nac:'BRA',ano:2030,tipo,id});
test('F12 lista preliminar manual, automática e suplentes sem modificar convocação',()=>{
 const antes=JSON.stringify(c);
 let x=agir(c,'principal','1');x=agir(x,'suplentes','1');assert.equal(lerPreliminarF12(x).principal.length,0);assert.equal(lerPreliminarF12(x).suplentes[0],'1');
 x=agir(x,'preencher');let r=lerPreliminarF12(x);assert.equal(r.principal.length,26);assert.equal(r.suplentes.length,10);assert.equal(r.goleiros,3);assert.equal(new Set([...r.principal,...r.suplentes]).size,36);
 assert.equal(agir(x,'principal','90'),x);assert.equal(agir(x,'principal','91'),x);assert.equal(agir(x,'principal','92'),x);assert.equal(agir(x,'principal',r.suplentes[0]),x);
 assert.equal(JSON.stringify(x.tecnico.selecoesV2),JSON.stringify(c.tecnico.selecoesV2));assert.equal(JSON.stringify(c),antes);
 const y=agir(x,'remover',r.principal[0]);assert.equal(lerPreliminarF12(y).principal.length,25);assert.equal(lerPreliminarF12(JSON.parse(JSON.stringify(y))).principal.length,25);
});
test('F12 escopo e fase protegidos; indisponibilidade posterior permanece visível',()=>{
 const x=agir(c,'principal','1'),r=lerPreliminarF12(x);assert.equal(r.goleiros,1);
 const y={...x,mundo:{jogadores:x.mundo.jogadores.map(a=>a.id===1?{...a,lesao:{jogosRestantes:2}}:a)}};
 assert.equal(lerPreliminarF12(y).invalidos,1);assert.equal(lerPreliminarF12(y).goleiros,0);
 const z={...x,tecnico:{...x.tecnico,fase:'calendario'}};assert.equal(agir(z,'remover','1'),z);
 const novo={...x,tecnico:{...x.tecnico,ano:2031}};assert.equal(lerPreliminarF12(novo).principal.length,0);assert.equal(agir(novo,'principal','2'),novo);
 assert.equal(agir({...x,tecnico:{...x.tecnico,modalidade:'express'}},'preencher').tecnico.preliminarF12,x.tecnico.preliminarF12);
});
