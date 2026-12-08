import test from 'node:test';
import assert from 'node:assert/strict';
import {participacaoDesenvolvimentoHistoria,usoDesenvolvimentoHistoria,evolucaoIndividualHistoria} from '../src/simulacao/desenvolvimentoAtletaHistoria.js';
const atletas=Array.from({length:12},(_,i)=>({id:i+1,clubeNome:'A'}));
const ficha={ids:atletas.slice(0,11).map(p=>String(p.id)),minutos:Array(11).fill(90)};
const jogo={casa:'A',fora:'B',golsCasa:1,golsFora:0,partidaId:'a',lancesAtletas:[ficha,null]};
test('minutos registrados, ausência de ficha e ausência de utilização são distintos',()=>{
 const r=participacaoDesenvolvimentoHistoria({classificacoesMundo:{teste:{jogos:[jogo,jogo,{...jogo,partidaId:'b',lancesAtletas:undefined}]}}},atletas).get('A');
 assert.equal(r.jogos,2);assert.equal(r.fichas,1);
 assert.deepEqual(usoDesenvolvimentoHistoria(atletas[0],r),{utilizacao:.75,cobertura:.5,minutos:90});
 assert.deepEqual(usoDesenvolvimentoHistoria(atletas[11],r),{utilizacao:.25,cobertura:.5,minutos:0});
 assert.equal(usoDesenvolvimentoHistoria({...atletas[0],chegadaIntermediariaHistoria:{}},r).utilizacao,.5);
 assert.equal(usoDesenvolvimentoHistoria(atletas[0],null).minutos,null);
});
test('evolução jovem respeita teto, limites e monotonicidade por utilização e treino',()=>{
 for(let id=0;id<300;id++){
  const p={id,ovr:60,potencial:92,idade:19,posicao:'ATA',profissionalismo:75},ctx={ano:2030,seed:'teste'};
  const a=evolucaoIndividualHistoria(p,{...ctx,utilizacao:0}),b=evolucaoIndividualHistoria(p,{...ctx,utilizacao:1}),c=evolucaoIndividualHistoria(p,{...ctx,utilizacao:1,treino:1,estrutura:90});
  assert.ok(a>=60&&a<=b&&b<=c&&c<=66);
  assert.equal(evolucaoIndividualHistoria({...p,ovr:92},ctx),92);
  assert.equal(evolucaoIndividualHistoria({...p,potencial:undefined},ctx),60);
  assert.equal(evolucaoIndividualHistoria(p,{...ctx,utilizacao:1}),b);
 }
});
test('veteranos por posição: declínio limitado, goleiros em média mais resistentes',()=>{
 let gol=0,linha=0;
 for(let id=0;id<1000;id++){const p={id,ovr:80,potencial:90,idade:35,picoIdade:28,profissionalismo:70};const c={ano:2030,variacao:-4,utilizacao:.8};const a=evolucaoIndividualHistoria({...p,posicao:'GOL'},c),b=evolucaoIndividualHistoria({...p,posicao:'PD'},c);assert.ok(a<=80&&a>=73&&b<=80&&b>=73);gol+=a;linha+=b;}
 assert.ok(gol>linha);
});
