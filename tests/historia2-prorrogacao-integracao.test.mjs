import test from 'node:test';
import assert from 'node:assert/strict';
import {lancesJogadorCopa} from '../src/jogador/copasJogador.js';
import {iniciarLivroH6,fichaParticipacaoH6} from '../src/jogador/historia2/participacao.js';
import {adaptarParticipacaoCopaH6} from '../src/jogador/historia2/prorrogacaoH6.js';
const c={museuId:'prorrogacao-integracao',ano:2030,posicao:'ATA',attrs:{finalizacao:80,passe:70,drible:75},historia2:{versao:1,ativo:true,motorLiga:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorProrrogacao:1}};
const card=iniciarLivroH6(c,{ano:2030,clube:'A',posicao:'ATA',share:.8,jogos:0,gols:0,assist:0},{optIn:true});
const j={casa:'A',fora:'B',golsCasa:2,golsFora:2,prorrogacao:{golsCasa:1,golsFora:1}};
const reserva={jogou:true,titular:false,minutos:25,entrada:66,saida:null};
function campanha(base,penaltis=false){
 const participacao=adaptarParticipacaoCopaH6(base,120);
 return {usuario:'A',resultado:{jogo:j,participacaoH6:{versao:1,chave:'jogo-original',participacao},...(penaltis?{disputaPenaltis:{batidas:[{proprio:true,gol:true}]}}:{})}};
}
test('H6 integração mantém a mesma ficha de campo após pênaltis e reabertura',()=>{
 const a=lancesJogadorCopa(card,campanha(reserva),'jogo-original');
 const b=lancesJogadorCopa(JSON.parse(JSON.stringify(card)),campanha(reserva,true),'penaltis');
 assert.deepEqual(a,b);assert.equal(b.minutos,55);assert.equal(b.entrada,66);
 assert.ok(b.gols+b.assist<=2);assert.ok(b.eventos.every(e=>e.minuto>=66&&e.minuto<=120));
 assert.equal(b.cronologia.find(e=>e.tipo==='entrada').minuto,66);
 assert.equal(b.cronologia.at(-1).golsCasa,2);assert.equal(b.cronologia.at(-1).golsFora,2);
 assert.equal(fichaParticipacaoH6({...j,lances:b},'A').entrada,66);
});
test('H6 integração recusa cobrança pessoal incompatível com participação congelada',()=>{
 const substituido={jogou:true,titular:true,minutos:65,entrada:null,saida:65};
 assert.equal(lancesJogadorCopa(card,campanha(substituido,true),'penaltis'),null);
 const ausente={jogou:false,titular:false,minutos:0,entrada:null,saida:null};
 assert.equal(lancesJogadorCopa(card,campanha(ausente,true),'penaltis'),null);
 const cp=campanha(reserva);cp.resultado.penaltisPendentes=true;
 assert.equal(lancesJogadorCopa(card,cp,'jogo-original'),null);
});
