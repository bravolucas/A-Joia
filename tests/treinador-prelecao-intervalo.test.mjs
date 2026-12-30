import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarSessaoPartidaHistoria,avancarSessaoPartidaHistoria,decidirSessaoPartidaHistoria} from '../src/treinador/sessaoPartidaHistoria.js';
import {taxasDinamicasHistoria} from '../src/simulacao/dinamicaPartidaHistoria.js';
import {efeitoPrelecaoHistoria,reacoesPrelecaoHistoria,TONS_PRELECAO_HISTORIA} from '../src/simulacao/prelecaoHistoria.js';
const pos=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MC','PD','PE','ATA'];
const folha=clube=>({clube,cadastroConfirmadoHistoria:true,banco:[],titulares:pos.map((vaga,i)=>({vaga,jogador:{id:clube+i,nome:clube+i,posicao:vaga,ovr:75}}))});
const ctx=semente=>({semente,pro:'A',contra:'B',escalacao:folha('A'),escalacaoAdversariaHistoria:folha('B')});
const taxas={pro:1.4,contra:1.4},calmo={amareloPorMinuto:0,vermelhoPorMinuto:0,ataqueExpulsao:1,defesaExpulsao:1,lesaoPorMinuto:0};

test('preleção: efeito pelo placar do intervalo',()=>{
 assert.deepEqual(efeitoPrelecaoHistoria('cobrar',{pro:0,contra:1}),{situacao:'perdendo',pro:1.06,contra:1});
 assert.deepEqual(efeitoPrelecaoHistoria('acalmar',{pro:2,contra:0}),{situacao:'vencendo',pro:1,contra:.96});
 assert.equal(efeitoPrelecaoHistoria('gritar',{pro:0,contra:0}),null);
});

test('preleção: só no intervalo, uma vez, e vale do 46 ao 90',()=>{
 let s=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx('p1')),30,calmo);
 assert.throws(()=>decidirSessaoPartidaHistoria(s,{tipo:'prelecao',tom:'motivar'}),/intervalo/);
 s=avancarSessaoPartidaHistoria(s,45,calmo);
 const a=decidirSessaoPartidaHistoria(s,{tipo:'prelecao',tom:'motivar'});
 assert.equal(a.estado.prelecaoHistoria.tom,'motivar');
 assert.throws(()=>decidirSessaoPartidaHistoria(a,{tipo:'prelecao',tom:'cobrar'}),/uma vez/);
 const base=taxasDinamicasHistoria({pro:1,contra:1},s.estado,60,calmo),com=taxasDinamicasHistoria({pro:1,contra:1},a.estado,60,calmo);
 assert.ok(com.pro>base.pro||com.contra<base.contra||(a.estado.prelecaoHistoria.pro===1&&a.estado.prelecaoHistoria.contra===1));
 assert.deepEqual(taxasDinamicasHistoria({pro:1,contra:1},a.estado,40,calmo),taxasDinamicasHistoria({pro:1,contra:1},s.estado,40,calmo),'1º tempo não muda');
 const fim=avancarSessaoPartidaHistoria(a,90,calmo),recarga=avancarSessaoPartidaHistoria(JSON.parse(JSON.stringify(a)),90,calmo);
 assert.deepEqual(recarga.finalizacoes,fim.finalizacoes,'determinístico após recarga');
});

test('preleção: cobrar o time que está perdendo rende mais gols no 2º tempo (média)',()=>{
 let com=0,sem=0,n=0;
 for(let i=0;i<300;i++){
  const s=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx('m'+i)),45,calmo);
  if(s.pro>=s.contra)continue;n++;
  const g=x=>avancarSessaoPartidaHistoria(x,90,calmo).pro-s.pro;
  sem+=g(s);com+=g(decidirSessaoPartidaHistoria(s,{tipo:'prelecao',tom:'cobrar'}));
 }
 assert.ok(n>30,'amostra de jogos perdendo no intervalo');
 assert.ok(com>=sem,`cobrar: ${com} gols contra ${sem} sem conversa em ${n} jogos`);
});

import {taxasDinamicasHistoria as taxasCera} from '../src/simulacao/dinamicaPartidaHistoria.js';
test('fazer cera: só a partir dos 70 e esfria o jogo',()=>{
 let s=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx('cera')),60,calmo);
 assert.throws(()=>decidirSessaoPartidaHistoria(s,{tipo:'tatica',estilo:'cera'}),/Instrução/);
 s=avancarSessaoPartidaHistoria(s,70,calmo);
 const a=decidirSessaoPartidaHistoria(s,{tipo:'tatica',estilo:'cera'});
 const sem=taxasCera({pro:1,contra:1},s.estado,80,calmo),com=taxasCera({pro:1,contra:1},a.estado,80,calmo);
 assert.ok(com.pro<sem.pro&&com.contra<sem.contra);
 let menos=0,mais=0;
 for(let i=0;i<200;i++){const b=avancarSessaoPartidaHistoria(iniciarSessaoPartidaHistoria(taxas,ctx('c'+i)),70,calmo);
  const g=x=>{const f=avancarSessaoPartidaHistoria(x,90,calmo);return f.contra-b.contra;};mais+=g(b);menos+=g(decidirSessaoPartidaHistoria(b,{tipo:'tatica',estilo:'cera'}));}
 assert.ok(menos<mais,`gols sofridos depois dos 70: ${menos} com cera contra ${mais}`);
});

test('F6.4: preleção antes do jogo vale só no 1º tempo e não gasta a do intervalo',()=>{
 const s=iniciarSessaoPartidaHistoria({pro:1,contra:2},ctx('pre')),a=decidirSessaoPartidaHistoria(s,{tipo:'prelecao',tom:'motivar'});
 assert.equal(a.estado.prelecaoInicialHistoria.situacao,'azarao');
 assert.throws(()=>decidirSessaoPartidaHistoria(a,{tipo:'prelecao',tom:'cobrar'}),/uma vez/);
 const t=(e,m)=>taxasDinamicasHistoria({pro:1,contra:1},e.estado,m,calmo);
 assert.notDeepEqual(t(a,20),t(s,20));assert.deepEqual(t(a,60),t(s,60));
 const meio=avancarSessaoPartidaHistoria(a,45,calmo);
 assert.ok(decidirSessaoPartidaHistoria(meio,{tipo:'prelecao',tom:'acalmar'}).estado.prelecaoHistoria);
});
test('F6.4: a personalidade muda o efeito, sem um tom sempre melhor e com limite de 3%',()=>{
 const melhor={},soma=Object.fromEntries(TONS_PRELECAO_HISTORIA.map(t=>[t,0]));
 for(let i=0;i<400;i++){
  const e=iniciarSessaoPartidaHistoria(taxas,{...ctx('x'),escalacao:folha('T'+i+'-')}).estado;
  const r=TONS_PRELECAO_HISTORIA.map(t=>{const x=reacoesPrelecaoHistoria(e,t);assert.ok(Math.abs(x.ajuste)<=.03);assert.ok(!x.bem.some(n=>x.mal.includes(n)));soma[t]+=x.ajuste/400;return [t,x.ajuste];}).sort((a,b)=>b[1]-a[1]);
  melhor[r[0][0]]=(melhor[r[0][0]]||0)+1;
 }
 for(const t of TONS_PRELECAO_HISTORIA){assert.ok(Math.abs(soma[t])<.01,t+' '+soma[t]);assert.ok(melhor[t]>=40,JSON.stringify(melhor));}
});
