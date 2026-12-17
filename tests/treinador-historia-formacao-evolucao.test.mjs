import test from 'node:test';
import assert from 'node:assert/strict';
import {participacaoDesenvolvimentoHistoria,usoDesenvolvimentoHistoria,evolucaoIndividualHistoria,perfilDesenvolvimentoF2,progressoDesenvolvimentoF2,evolucaoProgressivaHistoria} from '../src/simulacao/desenvolvimentoAtletaHistoria.js';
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


test('F2: progresso fracionário acumulado, determinístico e limitado pelo potencial',()=>{
 for(let id=0;id<300;id++){
  const p={id,ovr:60,potencial:92,idade:19,posicao:'ATA',profissionalismo:75};
  const ctx={ano:2030,seed:'f2',utilizacao:.8,estrutura:75,treino:.5};
  const curva=Array.from({length:13},(_,meses)=>progressoDesenvolvimentoF2(p,{...ctx,meses}).atual);
  assert.equal(curva[0],60);assert.ok(curva[12]<=66);
  for(let i=1;i<curva.length;i++)assert.ok(curva[i]>=curva[i-1]);
  assert.ok(curva.some(x=>!Number.isInteger(x)));
  assert.deepEqual(progressoDesenvolvimentoF2(p,ctx),progressoDesenvolvimentoF2({...p},ctx));
  const a=evolucaoProgressivaHistoria(p,{...ctx,utilizacao:0}),b=evolucaoProgressivaHistoria(p,{...ctx,utilizacao:1});
  assert.ok(a>=60&&b>=a&&b<=66);
  assert.equal(evolucaoProgressivaHistoria({...p,potencial:60},ctx),60);
  assert.equal(evolucaoProgressivaHistoria({...p,potencial:undefined},ctx),60);
 }
});
test('F2: perfis precoces e tardios variam com idade, sem mudar identidade',()=>{
 const ids=Array.from({length:1000},(_,id)=>({id,ovr:60,potencial:90,posicao:'MC'}));
 const perfis=new Set(ids.map(perfilDesenvolvimentoF2));
 assert.deepEqual(perfis,new Set(['precoce','regular','tardio']));
 const precoce=ids.find(p=>perfilDesenvolvimentoF2(p)==='precoce'),tardio=ids.find(p=>perfilDesenvolvimentoF2(p)==='tardio');
 for(const p of [precoce,tardio])assert.equal(perfilDesenvolvimentoF2({...p,idade:26,ovr:80}),perfilDesenvolvimentoF2(p));
 const jovem={idade:19,utilizacao:1,estrutura:90},adulto={idade:25,utilizacao:1,estrutura:90};
 // Mesma identidade não muda perfil por idade; a diferença é relativa à curva de base.
 const ganho=(p,ctx)=>progressoDesenvolvimentoF2({...p,idade:ctx.idade},ctx).ganho;
 assert.ok(ganho(precoce,jovem)>ganho(precoce,adulto));
 assert.ok(ganho(tardio,jovem)>0&&ganho(tardio,adulto)>0);
});
test('F2: declínio mantém regra existente e não cria potencial para cadastro antigo',()=>{
 const p={id:3,ovr:80,potencial:90,idade:35,posicao:'PD',picoIdade:28,profissionalismo:70},ctx={ano:2030,variacao:-4,utilizacao:.8};
 assert.equal(evolucaoProgressivaHistoria(p,ctx),evolucaoIndividualHistoria(p,ctx));
 assert.equal(progressoDesenvolvimentoF2(p,ctx).ganho,0);
 assert.equal(evolucaoProgressivaHistoria({id:1,ovr:65,idade:19,posicao:'MC'},ctx),65);
});
