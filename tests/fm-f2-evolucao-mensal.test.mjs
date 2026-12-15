import test from 'node:test';
import assert from 'node:assert/strict';
import {participacaoDesenvolvimentoHistoria,utilizacoesMensaisF2,usoDesenvolvimentoHistoria,progressoDesenvolvimentoF2,evolucaoProgressivaHistoria} from '../src/simulacao/desenvolvimentoAtletaHistoria.js';
const p={id:'p',clubeNome:'A',posicao:'MC',idade:20,ovr:65,potencial:94,profissionalismo:80,determinacao:80};
const ficha=(minutos)=>({possiveis:180,observados:180,jogos:2,fichas:2,minutos:new Map([['p',minutos]])});
const registro={possiveis:540,observados:540,jogos:6,fichas:6,minutos:new Map([['p',270]]),meses:new Map([[-2,ficha(180)],[-1,ficha(90)],[0,ficha(0)]])};
test('F2: utiliza meses observados com data, ficha e contexto anual nos demais',()=>{
 const serie=utilizacoesMensaisF2(p,registro);assert.equal(serie.length,12);
 assert.deepEqual(serie.slice(0,3),[1,.5,0]);assert.ok(serie.slice(3).every(x=>x===.5));
 assert.equal(usoDesenvolvimentoHistoria(p,registro).utilizacao,.5);
 assert.equal(utilizacoesMensaisF2({...p,chegadaIntermediariaHistoria:true},registro),null);
 assert.equal(utilizacoesMensaisF2({...p,emprestimo:{dono:'B'}},registro),null);
 assert.equal(utilizacoesMensaisF2(p,{...registro,possiveis:900}),null);
 assert.equal(utilizacoesMensaisF2(p,{...registro,meses:new Map([[-12,ficha(180)],[0,ficha(90)],[1,ficha(0)]])}),null);
});
test('F2: contexto variável altera a progressão fracionária sem segundo ganho anual',()=>{
 const ctx={ano:2030,seed:'teste',utilizacao:.5,estrutura:70,treino:.5};
 const constante=progressoDesenvolvimentoF2(p,ctx);
 assert.ok(Math.abs(progressoDesenvolvimentoF2(p,{...ctx,utilizacoesMensais:Array(12).fill(.5)}).ganho-constante.ganho)<1e-10);
 const baixo=progressoDesenvolvimentoF2(p,{...ctx,utilizacoesMensais:Array(12).fill(0)});
 const alto=progressoDesenvolvimentoF2(p,{...ctx,utilizacoesMensais:Array(12).fill(1)});
 assert.ok(alto.ganho>baixo.ganho);assert.ok(alto.ganho<=6);
 const mensal={...ctx,utilizacoesMensais:utilizacoesMensaisF2(p,registro)};
 const r=evolucaoProgressivaHistoria(p,mensal);assert.ok(r>=65&&r<=71);assert.equal(evolucaoProgressivaHistoria(JSON.parse(JSON.stringify(p)),mensal),r);
 assert.equal(evolucaoProgressivaHistoria({...p,idade:35},mensal),evolucaoProgressivaHistoria({...p,idade:35},ctx));
});
test('F2: fichas datadas alimentam série sem duplicar partida e sem inventar data',()=>{
 const jogos=Array.from({length:7},(_,i)=>({partidaId:'j'+i,casa:'A',fora:'B',golsCasa:1,golsFora:0,...(i<6?{data:Math.floor(i/2)}:{}),sumula:[{minutos:Array.from({length:11},(_,k)=>[k===0?'p':'x'+k,90]).flat()},null]}));
 // A ficha é uma sequência id/minutos; o total anual também inclui jogo sem data.
 const card={classificacoesMundo:{liga:{jogos:[...jogos,jogos[0]]}}};
 const r=participacaoDesenvolvimentoHistoria(card,[p]).get('A');
 assert.equal(r.jogos,7);assert.equal(r.meses.size,3);assert.equal(r.possiveis,630);
 assert.equal(r.meses.get(0).possiveis,180);
 assert.equal(utilizacoesMensaisF2(p,r)[0],1);
});
