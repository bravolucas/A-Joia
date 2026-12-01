import test from 'node:test';
import assert from 'node:assert/strict';
import {limparClassicosAvulsos,classicoDaPartida} from '../src/jogador/copasJogador.js';
import {readFileSync} from 'node:fs';
const classico={tipo:'classico',mini:'cabeceio',titulo:'Clássico avulso'};
const outro={tipo:'selecao',mini:'penalti'};
const evento={id:'derby',tipo:'momento',momento:classico,data:7.7};
const selecao={id:'selecao',tipo:'selecao',data:8};
const base={ano:2026,clube:'Corinthians',pendente:classico,filaMomentos:[],calendarioRecentes:[{casa:'Corinthians',fora:'Palmeiras',golsCasa:2,golsFora:1}],titulos:[],momentos:[]};
const estado=(card,etapa='momento')=>({etapa,c:{temporadas:[]},card});
test('remove clássico ativo e retoma seleção sem mudar resultados salvos',()=>{
 const antes=estado({...base,calendarioCopas:{ano:2026,clube:base.clube,campeonatos:[],indice:-1,concluidas:[],vistos:[],eventos:[evento,selecao],pausa:evento,dataAtual:7.7}});
 const depois=limparClassicosAvulsos(antes);
 assert.equal(depois.etapa,'copa');assert.equal(depois.card.pendente,null);
 assert.deepEqual(depois.card.calendarioRecentes,antes.card.calendarioRecentes);
 assert.deepEqual(depois.card.calendarioCopas.eventos,[selecao]);
 assert.equal(depois.card.calendarioCopas.pausa.id,'selecao');
 assert.equal(limparClassicosAvulsos(depois),depois);
});
test('save legado sem compromisso restante retoma encerramento sem inventar resultado',()=>{
 const antes=estado(base),depois=limparClassicosAvulsos(antes);
 assert.equal(depois.etapa,'retomarTemporada');assert.equal(depois.card.pendente,null);
 assert.deepEqual(depois.card.momentos,[]);assert.deepEqual(depois.card.calendarioRecentes,base.calendarioRecentes);
});
test('remove somente clássico futuro e mantém decisão válida',()=>{
 const antes=estado({...base,pendente:outro,filaMomentos:[classico]});
 const depois=limparClassicosAvulsos(antes);
 assert.equal(depois.etapa,'momento');assert.equal(depois.card.pendente,outro);assert.deepEqual(depois.card.filaMomentos,[]);
});
test('preserva modal de resultado e temporadas encerradas',()=>{
 const antes={...estado(base,'calendario'),resultadoLiga:base.calendarioRecentes[0]};
 const depois=limparClassicosAvulsos(antes);assert.equal(depois.resultadoLiga,antes.resultadoLiga);assert.equal(depois.etapa,'calendario');
 const fechado={...estado(base),c:{temporadas:[{ano:2026}]}};assert.equal(limparClassicosAvulsos(fechado),fechado);
});
test('bônus usa clássico real vencido com participação e não vale para reserva não utilizado',()=>{
 const j={casa:'Corinthians',fora:'Palmeiras',resultado:'V',competicao:'liga',rodada:12,lances:{jogou:true}};
 const real=classicoDaPartida(base,j);assert.equal(real.acertou,true);assert.equal(real.origem,'partida');
 assert.equal(classicoDaPartida(base,{...j,lances:{jogou:false}}),undefined);
 assert.equal(classicoDaPartida({...base,classico:real},{...j,resultado:'D'}),real);
});
test('novo calendário não cria clássico desconectado',()=>{
 const r=readFileSync(new URL('../src/jogador/rapido.js',import.meta.url),'utf8');
 const c=readFileSync(new URL('../src/jogador/copasJogador.js',import.meta.url),'utf8');
 assert.doesNotMatch(r,/momentos\.push\(\{\s*tipo:\s*["']classico["']/);
 assert.doesNotMatch(r,/const rivalClassico = !interativo/);
 assert.ok(c.includes("!['continental','copa','mundial','classico'].includes(m.tipo)"));
});

test('último clássico avulso não consome a próxima rodada real',()=>{
 const antes=estado({...base,ligaPropria:{indice:0,rodadas:[{rodada:1,data:8,adversario:'Palmeiras'}]},calendarioCopas:{ano:2026,clube:base.clube,campeonatos:[],indice:-1,concluidas:[],vistos:[],eventos:[evento],pausa:evento,dataAtual:7.7}});
 const depois=limparClassicosAvulsos(antes);
 assert.equal(depois.etapa,'calendario');assert.equal(depois.card.ligaPropria.indice,0);
 assert.equal(depois.card.calendarioCopas,null);
 assert.deepEqual(depois.card.calendarioRecentes,antes.card.calendarioRecentes);
});

test('remove clássico avulso de passe, cabeceio e leitura tática sem tocar nos demais lances',()=>{
 for(const mini of ['passe','cabeceio','decisao','decisaoDefensiva']){
  const m={...classico,mini};
  const antes=estado({...base,pendente:m,filaMomentos:[{...m},{...outro}]});
  const depois=limparClassicosAvulsos(antes);
  assert.equal(depois.etapa,'momento');
  assert.deepEqual(depois.card.pendente,outro);
  assert.deepEqual(depois.card.filaMomentos,[]);
  assert.deepEqual(depois.card.calendarioRecentes,antes.card.calendarioRecentes);
  assert.deepEqual(depois.card.titulos,antes.card.titulos);
 }
});
