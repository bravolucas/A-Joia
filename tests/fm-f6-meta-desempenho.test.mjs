import test from 'node:test';
import assert from 'node:assert/strict';
import {agirConvivenciaHistoria,registrarConvivenciaHistoria,moralIndividualHistoria} from '../src/treinador/convivenciaHistoria.js';
import {criarMetaDesempenhoF6,registrarMetaDesempenhoF6,producaoNaPartidaF6,tiposMetaF6,JOGOS_META_F6} from '../src/treinador/metaDesempenhoF6.js';

const base=()=>({tecnico:{modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030,fase:'calendario',
 gestao:{clube:'A',elenco:[{id:'1',nome:'Um',posicao:'ATA'},{id:'2',nome:'Dois',posicao:'GOL'}]},
 convivenciaHistoria:{versao:1,clube:'A',ano:2030,acordos:[{id:'1',papel:'titular',jogos:[],conversa:false},{id:'2',papel:'titular',jogos:[],conversa:false}],partidas:[]}}});
const meta=(id,m,alvo)=>({tipo:'meta-f6',id,clube:'A',ano:2030,meta:m,alvo});
const acordo=(t,id)=>t.convivenciaHistoria.acordos.find(a=>a.id===id);
// Partida em casa do clube A; gols:[[autor,assistência,minuto]]; sofridos: gols do adversário B.
const jogo=(n,{gols=[],sofridos=0,min1=90,min2=90}={})=>({partidaId:'p'+n,ano:2030,casa:'A',fora:'B',
 escalacao:{clube:'A',titulares:Array.from({length:11},(_,i)=>({jogador:{id:String(i+1)}})),banco:[]},
 cargaFisicaHistoria:[['1',min1],['2',min2],...Array.from({length:9},(_,i)=>[String(i+3),90])],
 lancesAtletas:[{gols},null],cronologia:[...gols.map(([,,m])=>({tipo:'gol',time:'A',minuto:m})),...Array.from({length:sofridos},(_,i)=>({tipo:'gol',time:'B',minuto:10+i}))]});

test('F6.3: tipos por posição e validação do alvo',()=>{
 assert.deepEqual(tiposMetaF6('ATA'),['participacao-gols']);assert.deepEqual(tiposMetaF6('GOL'),['jogos-sem-sofrer']);
 assert.equal(criarMetaDesempenhoF6('participacao-gols',9,'ATA'),null);
 assert.equal(criarMetaDesempenhoF6('jogos-sem-sofrer',1,'ATA'),null);
 assert.equal(criarMetaDesempenhoF6('participacao-gols',2,'ATA').status,'em-andamento');
});

test('F6.3: meta combinada uma vez, sem mexer em moral, papel ou minutos',()=>{
 const c=base(),n=agirConvivenciaHistoria(c,meta('1','participacao-gols',2)),a=acordo(n.tecnico,'1');
 assert.equal(a.metaF6.alvo,2);assert.equal(a.papel,'titular');assert.deepEqual(a.jogos,[]);
 assert.deepEqual(moralIndividualHistoria(n.tecnico,a),moralIndividualHistoria(c.tecnico,acordo(c.tecnico,'1')));
 assert.equal(agirConvivenciaHistoria(n,meta('1','participacao-gols',3)),n,'segunda meta recusada');
 const manual={tecnico:{...c.tecnico,partidaManualHistoria:{}}};assert.equal(agirConvivenciaHistoria(manual,meta('1','participacao-gols',2)),manual);
 assert.equal(agirConvivenciaHistoria(c,meta('9','participacao-gols',2)),c,'fora do elenco');
});

test('F6.3: participação em gols pelas fichas, sem contar partida repetida',()=>{
 let t=agirConvivenciaHistoria(base(),meta('1','participacao-gols',2)).tecnico;
 t=registrarConvivenciaHistoria(t,jogo(1,{gols:[['1',null,20]]}));
 assert.equal(registrarConvivenciaHistoria(t,jogo(1,{gols:[['1',null,20]]})),t);
 t=JSON.parse(JSON.stringify(t));
 t=registrarConvivenciaHistoria(t,jogo(2,{gols:[['5','1',30]]}));
 const m=acordo(t,'1').metaF6;assert.equal(m.realizado,2);assert.equal(m.jogos,2);assert.equal(m.status,'cumprida');
 t=registrarConvivenciaHistoria(t,jogo(3,{gols:[['1',null,10]]}));assert.equal(acordo(t,'1').metaF6.realizado,2,'meta encerrada não muda');
});

test('F6.3: sem entrar em campo não conta; descumprida após seis partidas',()=>{
 let t=agirConvivenciaHistoria(base(),meta('1','participacao-gols',1)).tecnico;
 t=registrarConvivenciaHistoria(t,jogo(0,{min1:0}));assert.equal(acordo(t,'1').metaF6.jogos,0);
 for(let i=1;i<=JOGOS_META_F6;i++)t=registrarConvivenciaHistoria(t,jogo(i));
 assert.equal(acordo(t,'1').metaF6.status,'descumprida');assert.equal(t.gestao.elenco.length,2);
});

test('F6.3: goleiro conta jogo sem sofrer gol só com 90 minutos em campo',()=>{
 let t=agirConvivenciaHistoria(base(),meta('2','jogos-sem-sofrer',2)).tecnico;
 t=registrarConvivenciaHistoria(t,jogo(1,{sofridos:1}));
 t=registrarConvivenciaHistoria(t,jogo(2,{min2:45}));
 t=registrarConvivenciaHistoria(t,jogo(3));
 const m=acordo(t,'2').metaF6;assert.equal(m.jogos,3);assert.equal(m.realizado,1);assert.equal(m.status,'em-andamento');
 assert.deepEqual(producaoNaPartidaF6(jogo(4,{sofridos:2}),'A','2'),{gols:0,assist:0,golsSofridos:2});
 assert.equal(producaoNaPartidaF6({casa:'X',fora:'Y'},'A','2'),null);
});

test('F6.3: registro inválido é ignorado',()=>{
 const m=criarMetaDesempenhoF6('participacao-gols',1,'MEI');
 assert.equal(registrarMetaDesempenhoF6(m,{partidaId:'x',minutos:90,gols:-1}),m);
 assert.equal(registrarMetaDesempenhoF6(m,{minutos:90,gols:1}),m);
});
