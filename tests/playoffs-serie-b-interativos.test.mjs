import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarPlayoffInterativoSerieB,proximoPlayoffSerieB,avancarPlayoffSerieB,resolverOuReusarPlayoffsSerieB} from '../src/simulacao/playoffsSerieB.js';
const tabela=Array.from({length:20},(_,i)=>({nome:'C'+(i+1),posicao:i+1,jogos:38}));
test('playoff interativo só existe para 3º–6º; ida e volta separadas e persistidas',()=>{
 assert.equal(iniciarPlayoffInterativoSerieB(tabela,'C2'),null);
 assert.equal(iniciarPlayoffInterativoSerieB(tabela,'C7'),null);
 let p=iniciarPlayoffInterativoSerieB(tabela,'C3',{},'save-2026');
 assert.equal(p.jogos.length,0);
 const ida=proximoPlayoffSerieB(p);assert.equal(ida.adversario,'C6');assert.equal(ida.casa,false);
 const a=avancarPlayoffSerieB(p,ida.chave,'atacar');assert.equal(a.resultadoFinal,null);
 p=JSON.parse(JSON.stringify(a.estado));
 assert.equal(avancarPlayoffSerieB(p,ida.chave,'atacar'),null);
 const volta=proximoPlayoffSerieB(p);assert.equal(volta.casa,true);assert.deepEqual(volta.ida,a.jogo);
 const b=avancarPlayoffSerieB(p,volta.chave,'proteger');
 assert.equal(proximoPlayoffSerieB(b.estado),null);
 assert.deepEqual(b.resultadoFinal.confrontos[0].jogos,[a.jogo,b.jogo]);
 assert.equal(new Set(b.resultadoFinal.promovidos).size,4);
 assert.equal(resolverOuReusarPlayoffsSerieB(tabela,{},()=>{throw Error('resorteio');},b.resultadoFinal),b.resultadoFinal);
 assert.deepEqual(avancarPlayoffSerieB(p,volta.chave,'proteger'),b);
});
test('estratégia altera resultados sem escolher previamente vencedor',()=>{
 let diferentes=0;
 for(let i=0;i<50;i++){const p=iniciarPlayoffInterativoSerieB(tabela,'C5',{},String(i)),k=proximoPlayoffSerieB(p).chave;
 const a=avancarPlayoffSerieB(p,k,'atacar').jogo,b=avancarPlayoffSerieB(p,k,'proteger').jogo;
 if(a.golsCasa!==b.golsCasa||a.golsFora!==b.golsFora)diferentes++;}
 assert.ok(diferentes>0);
});
import {avancarCalendarioJogador,proximoCompromissoJogador} from '../src/jogador/copasJogador.js';
import * as T from '../src/treinador/tecnico.js';
test('calendário do jogador para no playoff e salva ida e volta antes da promoção',()=>{
 const p=iniciarPlayoffInterativoSerieB(tabela,'C3',{},'jogador');
 let card={ano:2026,clube:'C3',ligaPropria:{liga:'serieB',indice:38,concluida:true,rodadas:[],simulacaoLiga:'principais'},playoffSerieBPendente:p};
 assert.equal(proximoCompromissoJogador(card).tipo,'playoff');
 assert.equal(avancarCalendarioJogador(card,{modo:'principais'}),card);
 card=avancarCalendarioJogador(card,{modo:'jogar',estrategia:'atacar'});
 assert.equal(card.playoffSerieBPendente.jogos.length,1);assert.equal(card.calendarioRecentes[0].playoff.fase,'ida');
 card=JSON.parse(JSON.stringify(card));
 assert.equal(proximoCompromissoJogador(card).fase,'volta');
 card=avancarCalendarioJogador(card,{modo:'jogar',estrategia:'proteger'});
 assert.equal(card.playoffSerieBPendente,undefined);assert.equal(card.playoffsSerieB.confrontos[0].jogos.length,2);
 assert.equal(card.calendarioRecentes[0].playoff.fase,'volta');
 assert.equal(proximoCompromissoJogador(card),null);
});
test('calendário do treinador exige confirmação da ida e preserva partida após recarregar',()=>{
 const p=iniciarPlayoffInterativoSerieB(tabela,'C3',{},'treinador');
 const tabelaTec=tabela.map(t=>({...t,pontos:50-t.posicao,meuClube:t.nome==='C3'}));
 let c={nome:'Teste',ano:2026,tecnico:{ano:2026,clube:'C3',liga:'serieB',simulacaoLiga:'principais',fase:'calendario',temporadas:[],temporadaPausada:{tipo:'calendario',indice:38,calendario:Array.from({length:38},()=>({})),datas:[],confrontos:[],classificacao:tabelaTec,playoffSerieBPendente:p}}};
 assert.equal(T.proximoCompromissoTecnico(c.tecnico).tipo,'playoff');
 assert.equal(T.avancarCalendarioTecnico(c,{modo:'principais'}),c);
 c=T.avancarCalendarioTecnico(c,{modo:'jogar',estrategia:'atacar',apresentarResultado:true});
 assert.equal(c.tecnico.temporadaPausada.playoffSerieBPendente.jogos.length,1);
 assert.equal(c.tecnico.resultadoLigaPendente.resultado.playoff.fase,'ida');
 const salvo=JSON.parse(JSON.stringify(c));assert.deepEqual(salvo.tecnico.resultadoLigaPendente,c.tecnico.resultadoLigaPendente);
 assert.equal(T.avancarCalendarioTecnico(salvo,{modo:'principais'}),salvo);
 c=T.avancarCalendarioTecnico(salvo,{modo:'confirmarResultadoLiga'});
 assert.equal(T.proximoCompromissoTecnico(c.tecnico).fase,'volta');
});