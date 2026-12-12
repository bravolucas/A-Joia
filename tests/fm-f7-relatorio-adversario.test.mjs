import test from 'node:test';
import assert from 'node:assert/strict';
import {relatorioAdversarioF7,JOGOS_FORMA_F7} from '../src/treinador/relatorioAdversarioF7.js';
const lados=(casa,fora)=>[{ids:[],gols:casa.map(id=>[id,null,10])},{ids:[],gols:fora.map(id=>[id,null,20])}];
const estado=()=>({mundo:{jogadores:[{id:1,nome:'Ana'},{id:2,nome:'Bia'},{id:9,nome:'Rival'}]},tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'Eu',ano:2030,temporadaPausada:{tipo:'calendario',
 classificacao:[{nome:'Alvo',posicao:3,pontos:10,jogos:6,golsPro:9,golsContra:5},{nome:'Eu',posicao:5}],
 partidasLiga:[
  {rodada:1,casa:'Alvo',fora:'X',golsCasa:2,golsFora:0,lancesAtletas:lados(['1','1'],[])},
  {rodada:2,casa:'Y',fora:'Alvo',golsCasa:1,golsFora:1,lancesAtletas:lados(['9'],['2'])},
  {rodada:3,casa:'Alvo',fora:'Z',golsCasa:0,golsFora:1},
  {rodada:4,casa:'X',fora:'Y',golsCasa:3,golsFora:3},
  {rodada:6,casa:'W',fora:'Alvo',golsCasa:0,golsFora:3,lancesAtletas:lados([],['1','2','2'])},
  {rodada:7,casa:'Alvo',fora:'Q',golsCasa:null,golsFora:null},
  {rodada:5,casa:'Eu',fora:'Alvo',golsCasa:2,golsFora:1},
 ],
 confrontos:[{rodada:5,nome:'Alvo',registroPartida:{casa:'Eu',fora:'Alvo',golsCasa:2,golsFora:1}},{rodada:9,nome:'Alvo'}]}}});
test('F7.6: relatório do adversário lê tabela, forma, mando e artilharia registrados',()=>{
 const c=estado(),antes=JSON.stringify(c);
 const r=relatorioAdversarioF7(c,'Alvo');
 assert.deepEqual(r.tabela,{posicao:3,pontos:10,jogos:6,golsPro:9,golsContra:5});
 assert.deepEqual(r.forma.map(x=>[x.rodada,x.resultado]),[[6,'V'],[5,'D'],[3,'D'],[2,'E'],[1,'V']],'mais recente primeiro; jogo sem placar fica fora; jogo contra o usuário não duplica');
 assert.equal(r.forma[1].contraVoce,true);
 assert.deepEqual(r.geral,{jogos:5,vitorias:2,empates:1,derrotas:2,golsPro:7,golsContra:4});
 assert.equal(r.mandante.jogos,2);assert.equal(r.visitante.jogos,3);
 assert.deepEqual(r.artilheiros.map(x=>[x.nome,x.gols]),[['Ana',3],['Bia',3]],'gols do rival (Rival) não contam');
 assert.equal(r.jogosComAutores,3);assert.equal(r.decisao,false);
 assert.equal(JSON.stringify(c),antes,'consulta não altera o save');
 assert.equal(JOGOS_FORMA_F7,5);
});
test('F7.6: fora da História V2 com calendário, sem adversário ou contra si mesmo não há relatório',()=>{
 const c=estado();
 assert.equal(relatorioAdversarioF7(c,'Eu'),null);
 assert.equal(relatorioAdversarioF7(c,null),null);
 assert.equal(relatorioAdversarioF7({...c,tecnico:{...c.tecnico,motorTecnicoVersao:1}},'Alvo'),null);
 const vazio=relatorioAdversarioF7(c,'Novo');
 assert.equal(vazio.tabela,null);assert.equal(vazio.geral.jogos,0);assert.deepEqual(vazio.artilheiros,[]);
});
