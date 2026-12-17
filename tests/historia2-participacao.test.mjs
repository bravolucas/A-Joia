import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarLivroH6,fichaParticipacaoH6,registrarPartidaH6,resumirLivroH6,janelaH4DeH6} from '../src/jogador/historia2/participacao.js';
import {criarLivroH4,registrarMesH4,projetarEvolucaoH4} from '../src/jogador/historia2/desenvolvimento.js';
const attrs=Object.fromEntries(['velocidade','drible','finalizacao','passe','defesa','fisico'].map(a=>[a,60]));
const c={museuId:'teste',ano:2030,idade:20,posicao:'ATA',attrs,potencial:Object.fromEntries(Object.keys(attrs).map(a=>[a,90]))};
const card={ano:2030,clube:'A',gols:30,jogos:48};
const jogo=(data=2.1,lances={jogou:true,titular:false,minutos:30,gols:1,assist:0,eventos:[{tipo:'gol',minuto:75}]})=>({ano:2030,data,competicao:'liga',casa:'A',fora:'B',golsCasa:2,golsFora:1,lances});
const iniciar=()=>iniciarLivroH6(c,card,{optIn:true});
test('H6 desligado por padrão, sem tocar em placar ou estatísticas anuais',()=>{
 assert.equal(iniciarLivroH6(c,card),card);
 assert.equal(registrarPartidaH6(card,jogo(),'r1'),card);
 assert.equal(iniciarLivroH6({...c,tecnico:{}},card,{optIn:true}),card);
 const n=registrarPartidaH6(iniciar(),jogo(),'r1');
 assert.equal(n.gols,30);assert.equal(n.jogos,48);assert.equal(card.livroH6,undefined);
});
test('H6 ficha distingue entrada observada, titular e ausência de nota',()=>{
 const f=fichaParticipacaoH6(jogo(),'A');assert.equal(f.entrada,61);assert.equal(f.minutos,30);assert.equal(f.nota,null);assert.equal(f.saida,null);assert.deepEqual(f.eventos,[{tipo:'gol',minuto:75}]);
 assert.equal(fichaParticipacaoH6(jogo(2,{jogou:true,minutos:100,gols:0,assist:0}),'A'),null);
 assert.equal(fichaParticipacaoH6(jogo(2,{jogou:true,minutos:30,gols:2,assist:1}),'A'),null);
});
test('H6 partida sem ficha não equivale a atleta no banco',()=>{
 let a=registrarPartidaH6(iniciar(),jogo(2,null),'r1');
 assert.equal(resumirLivroH6(a.livroH6).minutos,null);
 a=registrarPartidaH6(a,jogo(2.2,{jogou:false,minutos:0,gols:0,assist:0}),'r2');
 const m=resumirLivroH6(a.livroH6);assert.equal(m.partidas,2);assert.equal(m.fichas,1);assert.equal(m.jogos,0);assert.equal(m.minutos,0);
});
test('H6 idempotência após reabertura e conflito preserva original',()=>{
 const a=registrarPartidaH6(iniciar(),jogo(),'r1'),b=JSON.parse(JSON.stringify(a));
 assert.equal(registrarPartidaH6(b,jogo(),'r1'),b);
 const n=registrarPartidaH6(b,{...jogo(),golsCasa:3},'r1');
 assert.equal(n.livroH6.conflito,true);assert.equal(n.livroH6.partidas[0].golsCasa,2);
 assert.equal(registrarPartidaH6(b,{...jogo(),ano:2031},'r2'),b);
 assert.equal(registrarPartidaH6(b,{...jogo(),casa:'C'},'r2'),b);
});
test('H6 ponte H4 exige janela fechada, denominador comprovado e cobertura',()=>{
 let a=registrarPartidaH6(iniciar(),jogo(2.1),'r1');
 a=registrarPartidaH6(a,jogo(2.5),'r2');a=registrarPartidaH6(a,jogo(2.8,null),'r3');
 const op={mes:1,desde:2,ate:3,encerrada:true,totalEsperado:3};
 assert.equal(janelaH4DeH6(a.livroH6,{...op,totalEsperado:4}),null);
 assert.equal(janelaH4DeH6(a.livroH6,{...op,encerrada:false}),null);
 const janela=janelaH4DeH6(a.livroH6,op);assert.equal(janela.minutosPossiveis,270);assert.equal(janela.minutosObservados,180);assert.equal(janela.minutosAtleta,60);
 const livro=registrarMesH4(criarLivroH4(c),janela);assert.equal(projetarEvolucaoH4(livro).mesesObservados,1);
 assert.equal(janelaH4DeH6({...a.livroH6,conflito:true},op),null);
});

test('H6 reconhece prorrogação do motor e recusa clube externo',()=>{
 const j={...jogo(2,{jogou:true,titular:true,minutos:120,gols:0,assist:0}),prorrogacao:{golsCasa:0,golsFora:0}};
 assert.equal(fichaParticipacaoH6(j,'A').minutos,120);assert.equal(fichaParticipacaoH6(j,'C'),null);
 const n=registrarPartidaH6(iniciar(),j,'prorrogacao');assert.equal(n.livroH6.partidas[0].duracao,120);
});
