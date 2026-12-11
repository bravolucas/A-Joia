import test from 'node:test';
import assert from 'node:assert/strict';
import {feedHistoria,selecionarFeedHistoria} from '../src/simulacao/feedHistoria.js';
import {analiseFinalizacoesF14} from '../src/simulacao/analiseFinalizacoesF14.js';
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
test('F15: ranking e sequências excluem conflitos, lacunas, pendências e Série C sem prova',()=>{
 const e=(ano,campeao,extra={})=>({nome:'Liga',tipo:'liga',ano,campeao,...extra});
 const edicoes=[e(2026,'A'),e(2026,'A'),e(2027,'A'),e(2029,'A'),e(2030,'B'),e(2030,'A'),e(2031,'B',{finalPendente:true}),e(2032,'B'),e(2033,'B')];
 const antes=JSON.stringify(edicoes),r=recordesTitulosF15(edicoes,'Liga');
 assert.equal(r.edicoesConfirmadas,5);assert.deepEqual(r.conflitos,[2030]);assert.equal(r.ranking[0].titulos,3);
 assert.equal(r.maiorSequencia,2);assert.deepEqual(r.sequencias.map(x=>x.clube),['A','B']);
 assert.equal(JSON.stringify(edicoes),antes);
 assert.equal(recordesTitulosF15([{nome:'Série C',ano:2030,campeao:'A',tipo:'liga'}],'Série C').edicoesConfirmadas,0);
});
