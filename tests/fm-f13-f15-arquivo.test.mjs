import test from 'node:test';
import assert from 'node:assert/strict';
import {feedHistoria,selecionarFeedHistoria} from '../src/simulacao/feedHistoria.js';
import {analiseFinalizacoesF14,analisePilotoF14,analiseIndividualPilotoF14} from '../src/simulacao/analiseFinalizacoesF14.js';
import {recordesTitulosF15} from '../src/simulacao/recordesTitulosF15.js';
test('F13: notícias de movimentação profissional exigem evento e identidade, não rumores',()=>{
 const e={ano:2030,tipo:'contratacao',clube:'A',tecnicoId:'1'};
 const c={nome:'Usuário',tecnico:{modalidade:'historia',motorTecnicoVersao:2,mercadoTecnicosIA:{tecnicos:{'1':{nome:'Técnico A'}},eventos:[e,e,{...e,tipo:'rumor'},{...e,tecnicoId:'desconhecido'},{...e,clube:'B',tipo:'contratacao-usuario',tecnicoId:'usuario'}]}}};
 const antes=JSON.stringify(c),feed=feedHistoria(c),r=selecionarFeedHistoria(feed,{ano:2030,tipo:'tecnico'});
 assert.equal(r.length,2);assert.ok(r.every(n=>n.fonte.tipo==='evento-profissional'));
 assert.ok(r.some(n=>n.texto.includes('Técnico A')));assert.ok(r.some(n=>n.texto.includes('Usuário')));
 assert.equal(JSON.stringify(c),antes);assert.equal(feedHistoria({...c,tecnico:{...c.tecnico,modalidade:'express'}}),null);
});
test('F14: xG somente sobre placar compatível, sem preencher ausência com zero',()=>{
 const j={partidaId:'1',casa:'A',fora:'B',golsCasa:1,golsFora:0,finalizacoes:[{time:'A',minuto:2,xg:.3,desfecho:'gol'},{time:'B',minuto:3,xg:.2,desfecho:'defesa'},{time:'A',minuto:4,xg:.1,desfecho:'fora'}]};
 const sem={partidaId:'2',casa:'B',fora:'A',golsCasa:2,golsFora:0};
 const incoerente={...j,partidaId:'3',golsCasa:2},wo={...sem,partidaId:'4',dinamicaHistoria:{encerramento:{tipo:'insuficiencia'}}};
 const r=analiseFinalizacoesF14([j,j,sem,incoerente,wo],'A');
 assert.equal(r.partidas,4);assert.equal(r.comDados,1);assert.equal(r.semDados,2);assert.equal(r.administrativas,1);
 assert.equal(r.cobertura,1/3);assert.equal(r.pro.xg,.4);assert.equal(r.pro.golsMenosXg,.6);assert.equal(r.contra.xg,.2);
 assert.equal(r.pro.chutes,2);assert.equal(r.contra.noAlvo,1);
 assert.equal(analiseFinalizacoesF14([sem],'A').pro,null);
 assert.equal(analiseFinalizacoesF14([j,{...j,golsCasa:2}],'A').conflitos,1);
});
test('F14: total por clube pondera minutos, distingue lacunas e deduplica súmulas',()=>{
 const criar=(id,casa,fora,ate,linhas)=>({
  partidaId:id,casa,fora,golsCasa:0,golsFora:0,
  dinamicaHistoria:{pro:casa,contra:fora,ate,pilotoPosseF3:true,posseF3:linhas}
 });
 const casa=criar('casa','A','B',2,[[1,30,8,4,7,6,1,1],[2,60,5,4,0,0,2,0]]);
 const fora=criar('fora','C','A',3,[[2,60,10,9,0,0,1,1]]);
 const sem={...fora,partidaId:'sem',dinamicaHistoria:undefined};
 const admin=criar('admin','A','C',1,[[1,60,10,10,0,0,2,0]]);
 const divergente=criar('conflito','A','C',1,[[1,60,1,1,0,0,2,0]]);
 const outraCopia=criar('conflito','A','C',1,[[1,60,2,2,0,0,2,0]]);
 const dados=[{...casa,dinamicaHistoria:undefined},casa,structuredClone(casa),fora,sem,admin,{...admin,wo:true},divergente,outraCopia];
 const antes=JSON.stringify(dados),r=analisePilotoF14(dados,'A');
 assert.equal(r.partidas,4);
 assert.equal(r.comDados,2);
 assert.equal(r.parciais,1);
 assert.equal(r.semDados,1);
 assert.equal(r.conflitos,1);
 assert.equal(r.administrativas,1);
 assert.equal(r.minutos,3);
 assert.deepEqual(r.pro,{segundos:90,passes:13,certos:8,duelos:4,posse:.5,precisao:8/13});
 assert.deepEqual(r.contra,{segundos:90,passes:17,certos:15,duelos:2,posse:.5,precisao:15/17});
 assert.equal(analisePilotoF14([sem],'A').pro,null);
 assert.equal(analisePilotoF14([fora],'A').pro.precisao,null);
 assert.equal(JSON.stringify(dados),antes);
});
test('F14: autoria por edição usa identidades, clube na súmula e só jogos sem conflito',()=>{
 const atleta=id=>({id,nome:'Mesmo nome',posicao:'MC',ovr:75,inicio:1,fim:1});
 const criar=(id,casa,fora,jogadorCasa,jogadorFora)=>({
  partidaId:id,casa,fora,golsCasa:0,golsFora:0,dinamicaHistoria:{
   pro:casa,contra:fora,pilotoPosseF3:true,ate:1,semente:id,posseF3:[[1,30,7,5,6,4,1,1]],
   participantes:[atleta(jogadorCasa)],oponentes:[atleta(jogadorFora)]
  }
 });
 const casa=criar('casa','A','B',1,3),fora=criar('fora','C','A',4,2);
 const transferido=criar('transferido','A','B',2,1);
 const semAutoria=criar('sem','A','B',1,3);
 delete semAutoria.dinamicaHistoria.oponentes;
 const conflitoA=criar('conflito','A','B',1,3),conflitoB=criar('conflito','A','B',5,3);
 const admin=criar('administrativa','A','B',9,3);
 const copia=structuredClone(casa);
 copia.dinamicaHistoria.participantes[0].nome='Apelido registrado';
 const jogos=[casa,copia,fora,transferido,semAutoria,conflitoA,conflitoB,admin,{...admin,wo:true}];
 const antes=JSON.stringify(jogos),r=analiseIndividualPilotoF14(jogos,'A');
 assert.equal(r.partidas,5);
 assert.equal(r.comDados,3);
 assert.equal(r.administrativas,1);
 assert.equal(r.conflitos,1);
 assert.equal(r.minutos,3);
 assert.deepEqual(r.atletas,[
  {id:'1',nome:'Mesmo nome',jogosComAcoes:1,passes:7,certos:5,duelos:2,duelosGanhos:1},
  {id:'2',nome:'Mesmo nome',jogosComAcoes:2,passes:13,certos:9,duelos:4,duelosGanhos:2}
 ]);
 assert.equal(JSON.stringify(jogos),antes);
});
test('F15: ranking e sequências excluem conflitos, lacunas, pendências e Série C sem prova',()=>{
 const e=(ano,campeao,extra={})=>({nome:'Liga',tipo:'liga',ano,campeao,...extra});
 const edicoes=[e(2026,'A'),e(2026,'A'),e(2027,'A'),e(2029,'A'),e(2030,'B'),e(2030,'A'),e(2031,'B',{finalPendente:true}),e(2032,'B'),e(2033,'B')];
 const antes=JSON.stringify(edicoes),r=recordesTitulosF15(edicoes,'Liga');
 assert.equal(r.edicoesConfirmadas,5);assert.deepEqual(r.conflitos,[2030]);assert.equal(r.ranking[0].titulos,3);
 assert.equal(r.maiorSequencia,2);assert.deepEqual(r.sequencias.map(x=>x.clube),['A','B']);
 assert.equal(JSON.stringify(edicoes),antes);
 assert.equal(recordesTitulosF15([{nome:'Série C',ano:2030,campeao:'A',tipo:'liga'}],'Série C').edicoesConfirmadas,0);
});
