import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararEscalacaoH,contextoEscalacaoH,decidirParticipacaoH} from '../src/jogador/historia2/escalacaoLiga.js';
import {iniciarLivroH6,registrarPartidaH6,fichaParticipacaoH6} from '../src/jogador/historia2/participacao.js';
import {lancesJogadorCopa} from '../src/jogador/copasJogador.js';
const c={museuId:'a',ano:2030,clubeNome:'A',posicao:'ATA',historia2:{versao:1,ativo:true,motorLiga:1},mundo:{jogadores:[{id:1,nome:'Concorrente',clubeNome:'A',posicao:'ATA',ovr:80}]}};
const rodadas=[1,1.1,1.2,1.5].map((data,i)=>({data,rodada:i+1,casa:true,adversario:'B'+i}));
const novo=()=>iniciarLivroH6(c,{ano:2030,clube:'A',share:.65,posicao:'ATA',jogos:40,gols:20,assist:10,ligaPropria:{liga:'L',rodadas,indice:0}},{optIn:true});
const seq=(...v)=>()=>v.shift()??.5;
function jogar(card,i){const r=rodadas[i];const k=registrarPartidaH6(card,{ano:2030,competicao:'liga',data:r.data,casa:'A',fora:r.adversario,golsCasa:2,golsFora:0,lances:{jogou:true,titular:true,minutos:90,gols:1,assist:0}},'liga|L|'+r.rodada);return {...k,ligaPropria:{...k.ligaPropria,indice:i+1}};}
test('engine exige opt-in, preserva versão desconhecida e piloto observacional',()=>{
 const a=novo();assert.equal(prepararEscalacaoH({...c,historia2:{versao:1,ativo:true}},a,70),a);
 assert.equal(prepararEscalacaoH({...c,historia2:{...c.historia2,versao:2}},a,70),a);
 assert.equal(contextoEscalacaoH(a,rodadas[0]),null);
 const b=prepararEscalacaoH(c,a,70);assert.equal(b.escalacaoH.rivalOvr,80);assert.equal(prepararEscalacaoH(c,b,90),b);
});
test('concorrência e carga alteram probabilidade, sem inventar lesão',()=>{
 const a=prepararEscalacaoH(c,novo(),70),b=prepararEscalacaoH(c,novo(),90);
 assert.ok(contextoEscalacaoH(a,rodadas[0]).titular<contextoEscalacaoH(b,rodadas[0]).titular);
 const k=jogar(jogar(a,0),1),ctx=contextoEscalacaoH(k,rodadas[2]);
 assert.equal(ctx.minutosRecentes,180);assert.equal(ctx.carga,1);
 assert.ok(ctx.titular<contextoEscalacaoH(a,rodadas[0]).titular);
 assert.deepEqual(contextoEscalacaoH(JSON.parse(JSON.stringify(k)),rodadas[2]),ctx);
});
test('ficha ausente não vira descanso',()=>{
 const a=prepararEscalacaoH(c,novo(),70);
 const b={...a,ligaPropria:{...a.ligaPropria,indice:1}};
 assert.equal(contextoEscalacaoH(b,rodadas[1]).carga,null);
});
test('titular, saída antecipada, entrada e ausência têm minutos coerentes',()=>{
 const ctx={titular:.8,entrada:.7,carga:1};
 assert.deepEqual(decidirParticipacaoH(ctx,seq(.1,.1,0)),{jogou:true,titular:true,minutos:60,entrada:null,saida:60});
 assert.equal(decidirParticipacaoH({...ctx,carga:0},seq(.1)).minutos,90);
 assert.deepEqual(decidirParticipacaoH(ctx,seq(.9,.2,0)),{jogou:true,titular:false,minutos:15,entrada:76,saida:null});
 assert.equal(decidirParticipacaoH(ctx,seq(.9,.9)).jogou,false);
});
test('lances da liga mantêm placar e produção no período em campo',()=>{
 const a=novo(),jogo={casa:'A',fora:'B',golsCasa:3,golsFora:2},cp={usuario:'A',resultado:{jogo}};
 const antes=JSON.stringify(jogo);let trocas=0;
 for(let i=0;i<100;i++){
  const l=lancesJogadorCopa(a,cp,'h5-'+i,{titular:.94,entrada:.98,carga:1});
  assert.ok(l.gols+l.assist<=3);assert.equal(JSON.stringify(jogo),antes);
  assert.deepEqual(l,lancesJogadorCopa(a,cp,'h5-'+i,{titular:.94,entrada:.98,carga:1}));
  const ficha=fichaParticipacaoH6({...jogo,lances:l},'A');assert.ok(ficha);
  if(l.saida!==null&&l.saida!==undefined){trocas++;assert.equal(ficha.saida,l.saida);assert.ok(l.eventos.every(e=>e.minuto<=l.saida));assert.ok(l.cronologia.some(e=>e.tipo==='substituicao'&&e.minuto===l.saida));}
 }
 assert.ok(trocas>0);
 assert.deepEqual(lancesJogadorCopa(a,cp,'legado'),lancesJogadorCopa({...a,escalacaoH:{versao:1}},cp,'legado'));
});
