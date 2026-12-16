import test from 'node:test';
import assert from 'node:assert/strict';
import {projetarPosicionalTemporadaH14} from '../src/jogador/historia2/historicoPosicional.js';
const posicional={versao:1,origem:'simulacao-posicional-v1',simulado:{passesTentados:20,passesCertos:17,desarmes:0,interceptacoes:0},goleiro:{origem:'finalizacoes-motor',defesas:3,golsSofridos:1,chutesNoAlvo:4}};
const jogo=(id,competicao)=>({id,competicao,casa:'A',fora:'B',golsCasa:2,golsFora:1,duracao:90,ficha:{jogou:true,titular:true,minutos:90,gols:0,assistencias:0,posicional}});
const novo=()=>({ano:2030,clube:'A',posicao:'GOL',ligaNome:'Liga',livroH6:{versao:1,atletaId:'x',ano:2030,clube:'A',perfilProducao:{modo:'ativo',posicional:1,atletaId:'x',ano:2030,clube:'A',posicao:'GOL'},partidas:[jogo('l','liga'),jogo('c','Copa')]},conciliacaoEstatisticasH6:{versao:1,aplicado:true,partidas:2,problemas:[],totais:{jogos:2,minutos:180,gols:0,assist:0}}});
test('H14 histórico posicional separa competições e mantém dados imutáveis',()=>{
 const t=novo(),antes=JSON.stringify(t),r=projetarPosicionalTemporadaH14(t,'x');
 assert.equal(r.temporadaCompleta,true);assert.equal(r.totais.passesCertos,34);assert.equal(r.defesasRegistradas,6);
 assert.deepEqual(r.competicoes.map(c=>[c.nome,c.fichasSimuladas,c.defesasRegistradas]),[['Liga',1,3],['Copa',1,3]]);
 assert.equal(JSON.stringify(t),antes);assert.deepEqual(projetarPosicionalTemporadaH14(JSON.parse(antes),'x'),r);
});
test('H14 histórico posicional não apresenta amostra como temporada completa',()=>{
 const t=novo();delete t.conciliacaoEstatisticasH6;assert.equal(projetarPosicionalTemporadaH14(t,'x').temporadaCompleta,false);
 const a=novo();a.livroH6.partidas[1]={...a.livroH6.partidas[1],ficha:null};const r=projetarPosicionalTemporadaH14(a,'x');
 assert.equal(r.temporadaCompleta,false);assert.equal(r.fichasSimuladas,1);assert.equal(r.competicoes[1].totais.passesTentados,null);
 const b=novo();b.conciliacaoEstatisticasH6.totais.minutos=179;assert.equal(projetarPosicionalTemporadaH14(b,'x').temporadaCompleta,false);
});
test('H14 histórico posicional rejeita saves cruzados, duplicados e legados',()=>{
 const t=novo();assert.equal(projetarPosicionalTemporadaH14(t,'outro'),null);assert.equal(projetarPosicionalTemporadaH14({...t,ano:2031},'x'),null);
 assert.equal(projetarPosicionalTemporadaH14({...t,livroH6:undefined},'x'),null);
 t.livroH6.partidas.push(t.livroH6.partidas[0]);assert.equal(projetarPosicionalTemporadaH14(t,'x'),null);
});
test('H14 histórico posicional não atribui defesa incompatível com o placar ou minutos',()=>{
 const t=novo();t.livroH6.partidas[0]={...t.livroH6.partidas[0],golsFora:2};
 const r=projetarPosicionalTemporadaH14(t,'x');assert.equal(r.defesasRegistradas,3);assert.equal(r.competicoes[0].defesasRegistradas,null);
 assert.equal(t.livroH6.partidas[0].ficha.posicional.goleiro.defesas,3);
});
