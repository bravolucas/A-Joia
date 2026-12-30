import test from 'node:test';
import assert from 'node:assert/strict';
import {avaliarNotaH6,notaNaReguaH6,ORIGEM_NOTA_H6} from '../src/jogador/historia2/notaPartida.js';
import {criarJogador,iniciarCopa,jogarTemporada,aplicarMomento,fecharTemporada,DISTANCIA_MAXIMA_CONVOCACAO} from '../src/jogador/rapido.js';
import {dadosCalendarioJogador} from '../src/jogador/copasJogador.js';

import {passagensTemporada,jogouPeloClube,clubeDoTitulo} from '../src/jogador/passagensTemporada.js';
import {porCompeticaoTemporada} from '../src/jogador/FechamentoTemporadaDados.js';
import {dadosMeuClube} from '../src/jogador/meuClubeSignature.js';

const card=(posicao,extra={})=>({ano:2030,clube:'A',posicao,livroH6:{versao:1,atletaId:'x',ano:2030,clube:'A',perfilProducao:{modo:'ativo',avaliacao:1,reguaNota:1,atletaId:'x',ano:2030,clube:'A',posicao}},...extra});
const jogo=(golsCasa,golsFora)=>({casa:'A',fora:'B',golsCasa,golsFora});
const lances={jogou:true,titular:true,minutos:90,gols:0,assist:0};
const semRegua=k=>{const x=structuredClone(k);delete x.livroH6.perfilProducao.reguaNota;return x;};

test('goleiro e zagueiro partem de base própria; temporada antiga mantém a nota de antes',()=>{
 for(const pos of ['GOL','ZAG']){
  const novo=avaliarNotaH6(card(pos),jogo(1,1),'A',lances).nota,antigo=avaliarNotaH6(semRegua(card(pos)),jogo(1,1),'A',lances).nota;
  assert.ok(novo>antigo,pos);assert.ok(novo>=6.4,pos);
 }
 assert.equal(avaliarNotaH6(card('ATA'),jogo(1,1),'A',lances).nota,avaliarNotaH6(semRegua(card('ATA')),jogo(1,1),'A',lances).nota);
});
test('régua da temporada: toda posição pode ter ano bom, normal ou ruim',()=>{
 const r=(pos,nota)=>notaNaReguaH6(card(pos,{nota,origemNota:ORIGEM_NOTA_H6}));
 for(const [pos,boa,normal,ruim] of [['GOL',6.8,6.7,6.6],['ZAG',7.05,6.82,6.6],['MC',6.95,6.74,6.5],['ATA',7.3,6.95,6.6]]){
  assert.ok(r(pos,boa)>=7.65,pos);assert.ok(r(pos,normal)>6.5&&r(pos,normal)<7.65,pos);assert.ok(r(pos,ruim)<6.5,pos);
 }
 assert.equal(notaNaReguaH6(semRegua(card('GOL',{nota:6.2,origemNota:ORIGEM_NOTA_H6}))),6.2);
 assert.equal(notaNaReguaH6({nota:7.3}),7.3);
});
test('convocação: a última vaga só existe perto do corte',()=>{
 const c={...criarJogador({nome:'Meia',nac:'BRA',posicao:'MEI',origem:'base',personalidade:'ascensao',codigo:'CONV',ritmo:'normal'}),idade:20,ano:2030};
 const corte=iniciarCopa(c,99).copa.corte;
 assert.equal(iniciarCopa(c,corte).copa.convocado,true);
 const perto=iniciarCopa(c,corte-DISTANCIA_MAXIMA_CONVOCACAO);assert.equal(perto.copa.etapa,'convocacao');
 const longe=iniciarCopa(c,corte-DISTANCIA_MAXIMA_CONVOCACAO-1);
 assert.equal(longe.copa,null);assert.equal(longe.selecao.convocado,false);assert.equal(longe.selecao.jogos,0);assert.ok(longe.selecao.semVoce);
});
test('totais da carreira são de clubes: gols pela seleção ficam na seleção',()=>{
 const c0=criarJogador({nome:'Nove',nac:'NZL',posicao:'ATA',origem:'base',personalidade:'ascensao',codigo:'TOT',ritmo:'normal'});
 let c={...c0,idade:24,ano:2027,clubeNome:'Santos',primeiroClube:'Santos'};for(const k of Object.keys(c.attrs))c.attrs[k]=90;
 let {c:x,card:k}=jogarTemporada(c);
 while(k.pendente)k=aplicarMomento(k,true);
 k={...k,amistososSelecao:{...k.amistososSelecao,convocado:true,jogos:6,gols:5,assist:1,partidas:k.amistososSelecao?.partidas||[]}};
 const f=fecharTemporada(x,k);
 assert.equal(f.c.totais.gols,f.card.gols);assert.equal(f.c.totais.jogos,f.card.jogos);assert.ok(f.c.selecao.gols>=5);
});
test('troca no meio do ano: o total continua sendo o da liga inteira',()=>{
 const rodadas=Array.from({length:19},(_,i)=>({tipo:'liga',rodada:i+20,data:i+8,casa:i%2===0,adversario:'B'}));
 const k={ano:2026,clube:'A',ligaNome:'Série B',calendarioLigasExternas:{equipes:[],ligas:{}},ligaPropria:{liga:'serieB',indice:6,rodadas,trechoH8:1}};
 assert.equal(dadosCalendarioJogador(k).totalJogos,38);
 delete k.ligaPropria.trechoH8;assert.equal(dadosCalendarioJogador(k).totalJogos,19);
});
test('troca no meio do ano: cada clube fica com os próprios jogos, ligas e títulos',()=>{
 const l=(nome,clube,jogos,gols)=>({nome,clube,jogos,gols,assist:0});
 const t={ano:2026,clube:'Náutico',ligaNome:'Série B',jogos:29,gols:9,assist:0,trechosH8:[{clube:'Santos'}],copaLances:{Paulista:{jogos:3,gols:1}},
  porCompeticao:[l('Paulista','Santos',3,1),l('Brasileirão','Santos',5,2),l('Série B','Náutico',21,6)],
  torneios:[{nome:'Paulista',trechoH8:0},{nome:'Copa do Brasil',trechoH8:0,semAtletaH8:true}]};
 assert.deepEqual(passagensTemporada(t).map(p=>[p.clube,p.jogos,p.gols]),[['Santos',8,3],['Náutico',21,6]]);
 assert.deepEqual(porCompeticaoTemporada(t).map(x=>[x.nome,x.clube,x.jogos]),[['Paulista','Santos',3],['Brasileirão','Santos',5],['Série B','Náutico',21]]);
 assert.equal(clubeDoTitulo(t,{nome:'Paulista'}),'Santos');assert.equal(clubeDoTitulo(t,{nome:'Série B'}),'Náutico');
 assert.ok(jogouPeloClube(t,'Santos')&&!jogouPeloClube(t,'Vasco'));
 assert.equal(dadosMeuClube({clubeNome:'Náutico',temporadas:[t]}).temporadas[0].jogos,21);
 assert.deepEqual(passagensTemporada({clube:'Santos',jogos:10,gols:1,assist:2}),[{clube:'Santos',jogos:10,gols:1,assist:2}]);
});
