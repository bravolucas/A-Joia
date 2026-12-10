import test from 'node:test';
import assert from 'node:assert/strict';
import {agendaUniversoHistoria,proximasRodadasMundoHistoria} from '../src/simulacao/agendaUniversoHistoria.js';
import {criarCalendarioLigasRapido,avancarCalendarioLigasRapido} from '../src/jogador/ligasCalendarioRapido.js';
const equipes=[...['A','B','C','D'].map(nome=>({nome,liga:'brasileirao',elenco:60})),...['E','F','G'].map(nome=>({nome,liga:'inglaterra',elenco:60})),...['H','I'].map(nome=>({nome,liga:'serieC',elenco:50}))];
const mundo=criarCalendarioLigasRapido(equipes,'agenda-pareada',2030);
const t={modalidade:'historia',motorTecnicoVersao:2,fase:'calendario',ano:2030,clube:'A',liga:'brasileirao',temporadaPausada:{mundo}};
const liga={tipo:'liga',indice:1,rodada:2,data:7,adversario:{nome:'B'}},copa={tipo:'copa',data:7,chave:'c1',campanha:{nome:'Copa'},decisao:{adversario:'C'}};
test('agenda usa a escolha do motor, deduplica e respeita o empate de datas',()=>{
 const antes=JSON.stringify(t),r=agendaUniversoHistoria(t,{agenda:[liga,liga],proximo:liga,copa});
 const dia=r.eventos.filter(e=>e.data===7);
 assert.deepEqual(dia.map(e=>e.tipo),['liga','copa']);assert.equal(dia[0].status,'proximo');
 assert.equal(r.eventos.filter(e=>e.tipo==='mundo').length,1);
 assert.equal(r.eventos.find(e=>e.tipo==='mundo').total,6);
 assert.ok(r.semData[0].includes('Série C'));
 assert.equal(JSON.stringify(t),antes);
 assert.deepEqual(agendaUniversoHistoria(JSON.parse(antes),{agenda:[liga,liga],proximo:liga,copa}),r);
});
test('rodada mundial projetada coincide com a próxima rodada do motor após avanço',()=>{
 const e=proximasRodadasMundoHistoria(mundo,'brasileirao')[0];
 const m=avancarCalendarioLigasRapido(mundo,e.data);
 assert.equal(m.ligas.inglaterra.classificacao.reduce((s,x)=>s+x.jogos,0),2);
 const p=proximasRodadasMundoHistoria(m,'brasileirao')[0];assert.equal(p.rodada,2);assert.ok(p.data>e.data);
 const recarga=JSON.parse(JSON.stringify(m));
 assert.deepEqual(proximasRodadasMundoHistoria(recarga,'brasileirao'),[p]);
 assert.deepEqual(proximasRodadasMundoHistoria(avancarCalendarioLigasRapido(m,Infinity),'brasileirao'),[]);
});
test('janela e partidas confirmadas têm IDs próprios; não inventa data e isola modos',()=>{
 const j={ano:2030,data:6,partidaId:'p1',casa:'A',fora:'B',golsCasa:1,golsFora:0,competicao:'liga',escalacao:{clube:'A'}};
 const c={...t,janelaIntermediariaHistoria:{versao:1,ano:2030,clube:'A',data:7,status:'aberta'},calendarioRecentes:[j,j,{...j,partidaId:'p2',data:undefined},{...j,partidaId:'p3',agregado:true}]};
 const r=agendaUniversoHistoria(c);
 assert.equal(r.eventos.filter(e=>e.tipo==='resultado').length,1);assert.equal(r.eventos.find(e=>e.tipo==='mercado').status,'aberta');
 assert.equal(agendaUniversoHistoria({...c,calendarioRecentes:[j,{...j,golsCasa:2}]}).eventos.some(e=>e.tipo==='resultado'),false);
 assert.equal(agendaUniversoHistoria({...t,modalidade:'express'}),null);
 assert.deepEqual(agendaUniversoHistoria({...t,desempregado:true}).eventos,[]);
});
