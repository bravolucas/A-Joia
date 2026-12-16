import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarLivroH6} from '../src/jogador/historia2/participacao.js';
import {registrarSelecaoCompartilhadaH12,registrarAmistososH12,resumirSelecaoH12} from '../src/jogador/historia2/participacaoSelecao.js';
const c={museuId:'selecao-audit',ano:2030};
const novo=()=>iniciarLivroH6(c,{ano:2030,clube:'Flamengo',copa:{convocado:true,nac:'BRA',label:'Brasil',tipo:'copaMundo'}},{optIn:true});
const campanha=()=>({ano:2030,tipo:'copaMundo',nome:'Copa do Mundo',seed:'copa-audit',usuario:'Brasil',resultado:{jogo:{casa:'Brasil',fora:'Argentina',golsCasa:2,golsFora:1},penaltisPendentes:false}});
const ficha={jogou:true,titular:true,minutos:90,gols:1,assist:1};
test('H12 livro da seleção não modifica registro de clube nem resultado',()=>{
 const a=novo(),cp=campanha();
 const b=registrarSelecaoCompartilhadaH12(a,cp,'jogo1',ficha);
 assert.equal(b.livroH6,a.livroH6);assert.equal(a.livroSelecaoH12,undefined);
 assert.equal(resumirSelecaoH12(b,'BRA').escopos.copaMundo.minutos,90);
 assert.equal(resumirSelecaoH12(b,'POR'),null);
 assert.equal(registrarSelecaoCompartilhadaH12(JSON.parse(JSON.stringify(b)),cp,'jogo1',ficha).livroSelecaoH12.partidas.length,1);
});
test('H12 disputa pendente e agregado não contam como partida; conflito não sobrescreve',()=>{
 const a=novo(),cp=campanha();
 assert.equal(registrarSelecaoCompartilhadaH12(a,{...cp,resultado:{...cp.resultado,penaltisPendentes:true}},'jogo1',ficha),a);
 assert.equal(registrarSelecaoCompartilhadaH12(a,{...cp,resultado:{jogo:{...cp.resultado.jogo,agregado:true}}},'jogo1',ficha),a);
 const b=registrarSelecaoCompartilhadaH12(a,cp,'jogo1',ficha),n=registrarSelecaoCompartilhadaH12(b,cp,'jogo1',{...ficha,gols:0});
 assert.equal(n.livroSelecaoH12.conflito,true);assert.equal(n.livroSelecaoH12.partidas[0].ficha.gols,1);
});
test('H12 amistosos usam súmula real, falta de ficha permanece desconhecida',()=>{
 const a={...novo(),amistososSelecao:{ano:2030,convocado:true,nome:'Amistosos',elenco:{nac:'BRA'},partidas:[{adv:{id:'ARG'},gp:1,gc:0,elenco:{jogadores:[{id:'usuario',minutos:30,titular:false,gols:0,assist:1,nota:7}]}},{adv:{id:'POR'},gp:0,gc:0}]}};
 const b=registrarAmistososH12(a,'BRA'),s=resumirSelecaoH12(b,'BRA').escopos.amistosos;
 assert.deepEqual(s,{partidas:2,fichas:1,jogos:1,minutos:30,gols:0,assistencias:1});
 assert.equal(registrarAmistososH12(b,'BRA'),b);
 assert.equal(registrarAmistososH12(a,'POR'),a);
});
test('H12 sem piloto não registra nada; escopos internacionais são independentes',()=>{
 const a=novo();const {livroH6,...legado}=a;
 assert.equal(registrarSelecaoCompartilhadaH12(legado,campanha(),'jogo1',ficha),legado);
 let b=registrarSelecaoCompartilhadaH12(a,campanha(),'jogo1',ficha);
 b={...b,copa:{...b.copa,tipo:'continentalSelecao'}};
 b=registrarSelecaoCompartilhadaH12(b,{...campanha(),tipo:'continentalSelecao',nome:'Copa continental'},'jogo1',{jogou:false,minutos:0,gols:0,assist:0});
 const s=resumirSelecaoH12(b,'BRA').escopos;
 assert.equal(s.copaMundo.jogos,1);assert.equal(s.continentalSelecao.jogos,0);
 assert.equal(s.continentalSelecao.minutos,0);
});
