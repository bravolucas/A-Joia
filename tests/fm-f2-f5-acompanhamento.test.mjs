import test from 'node:test';
import assert from 'node:assert/strict';
import {registrarAcompanhamentoMensalF2,consultarAcompanhamentoMensalF2} from '../src/treinador/acompanhamentoMensalF2.js';
import {planejarSemanaF5,avaliarCargaSemanaF5} from '../src/treinador/treinoSemanalF5.js';
const t={modalidade:'historia',motorTecnicoVersao:2,tipoEquipe:'clube',clube:'A',ano:2030};
const partida=(id,data,extra={})=>({partidaId:id,data,ano:2030,casa:'A',fora:'B',golsCasa:1,golsFora:0,escalacao:{clube:'A'},cargaFisicaHistoria:Array.from({length:11},(_,i)=>[String(i),90]),...extra});
test('F2: registra meses negativos, minutos reais, treino no mês correto e recarga idempotente',()=>{
 const j=partida('a',-2.8,{escalacao:{clube:'A',treinoHistoria:{clube:'A',ano:2030,chave:'treino1',dataTreino:-3.1,dias:4,plano:'equilibrado'}}});
 const a=registrarAcompanhamentoMensalF2(t,j);
 const salvo=JSON.parse(JSON.stringify(a));
 assert.strictEqual(registrarAcompanhamentoMensalF2(salvo,j),salvo);
 const b=registrarAcompanhamentoMensalF2(salvo,partida('b',1.2,{cargaFisicaHistoria:[]}));
 const linhas=consultarAcompanhamentoMensalF2(b,{id:0});
 assert.deepEqual(linhas.map(m=>[m.mes,m.minutos,m.fichas,m.jogos,m.treinos]),[[-4,null,0,0,1],[-3,90,1,1,0],[1,null,0,1,0]]);
 assert.equal(t.acompanhamentoMensalF2,undefined);
 assert.deepEqual(consultarAcompanhamentoMensalF2({...b,ano:2031},{id:0}),[]);
 assert.strictEqual(registrarAcompanhamentoMensalF2({...t,modalidade:'express'},j).acompanhamentoMensalF2,undefined);
});
test('F2: prorrogação, ficha incompleta e duplicidade de treino não inventam minutos',()=>{
 const treino={clube:'A',ano:2030,chave:'x',dataTreino:1.1,dias:2,plano:'intenso'};
 const a=registrarAcompanhamentoMensalF2(t,partida('a',1.3,{prorrogacao:true,cargaFisicaHistoria:Array.from({length:11},(_,i)=>[String(i),120]),escalacao:{clube:'A',treinoHistoria:treino}}));
 const b=registrarAcompanhamentoMensalF2(a,partida('b',1.5,{cargaFisicaHistoria:[['0',90],['0',90]],escalacao:{clube:'A',treinoHistoria:treino}}));
 assert.deepEqual(consultarAcompanhamentoMensalF2(b,{id:0})[0],{mes:1,ano:2030,jogos:2,fichas:1,treinos:1,diasTreino:2,minutos:120,cobertura:.5});
 assert.equal(consultarAcompanhamentoMensalF2(b,{id:99})[0].minutos,null);
});
test('F5: semana fictícia comporta jogos, recuperação e descanso mesmo antes de janeiro',()=>{
 const semana=planejarSemanaF5({inicio:-90,jogos:[-88,-84],intensidade:'alta'});
 assert.equal(semana[2].tipo,'jogo');assert.equal(semana[3].tipo,'recuperacao');assert.equal(semana[4].tipo,'descanso');assert.equal(semana[6].tipo,'jogo');
 assert.equal(avaliarCargaSemanaF5(semana).partidas,2);
});
