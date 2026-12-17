import test from 'node:test';
import assert from 'node:assert/strict';
import {adaptarParticipacaoCopaH6,elegivelPenaltiCopaH6,intervaloCopaH6,perfilProrrogacaoH6} from '../src/jogador/historia2/prorrogacaoH6.js';
import {iniciarLivroH6,fichaParticipacaoH6} from '../src/jogador/historia2/participacao.js';
const titular={jogou:true,titular:true,minutos:90,entrada:null,saida:null};
const reserva={jogou:true,titular:false,minutos:25,entrada:66,saida:null};
const ausente={jogou:false,titular:false,minutos:0,entrada:null,saida:null};
const c={museuId:'prorrogacao',ano:2030,posicao:'ATA',attrs:{finalizacao:80,passe:70,drible:75},historia2:{versao:1,ativo:true,motorLiga:1,motorEstatisticas:1,motorProducao:1,motorProducaoAtiva:1,motorProrrogacao:1}};
const card={ano:2030,clube:'A',posicao:'ATA'};
test('H6 prorrogação preserva titular integral, substituído e reserva saudável',()=>{
 const t=adaptarParticipacaoCopaH6(titular,120),s=adaptarParticipacaoCopaH6({...titular,minutos:65,saida:65},120),r=adaptarParticipacaoCopaH6(reserva,120);
 assert.equal(t.minutos,120);assert.deepEqual(intervaloCopaH6(t,120),{inicio:1,fim:120});
 assert.equal(s.minutos,65);assert.deepEqual(intervaloCopaH6(s,120),{inicio:1,fim:65});
 assert.equal(r.minutos,55);assert.deepEqual(intervaloCopaH6(r,120),{inicio:66,fim:120});
 assert.equal(elegivelPenaltiCopaH6(t),true);assert.equal(elegivelPenaltiCopaH6(s),false);assert.equal(elegivelPenaltiCopaH6(r),true);
 assert.deepEqual(adaptarParticipacaoCopaH6(titular,90),{...titular,duracaoParticipacao:90});
});
test('H6 prorrogação respeita retorno físico, afastamento e intervalo inválido',()=>{
 const saude={situacao:'retorno',limite:45};
 const t=adaptarParticipacaoCopaH6(titular,120,saude),r=adaptarParticipacaoCopaH6(reserva,120,saude);
 assert.equal(t.minutos,45);assert.equal(t.saida,45);assert.equal(elegivelPenaltiCopaH6(t),false);
 assert.equal(r.minutos,25);assert.equal(r.entrada,96);
 assert.equal(elegivelPenaltiCopaH6(adaptarParticipacaoCopaH6(ausente,120,{situacao:'afastado'})),false);
 assert.equal(adaptarParticipacaoCopaH6(titular,120,{situacao:'afastado'}),null);
 assert.equal(elegivelPenaltiCopaH6({...r,minutos:130}),false);
 assert.equal(intervaloCopaH6({...r,entrada:1},120),null);
});
test('H6 prorrogação preserva opt-in e identidade após recarga',()=>{
 const a=iniciarLivroH6(c,card,{optIn:true});assert.equal(perfilProrrogacaoH6(a),true);
 assert.equal(perfilProrrogacaoH6(JSON.parse(JSON.stringify(a))),true);
 assert.equal(perfilProrrogacaoH6({...a,posicao:'GOL'}),false);
 assert.equal(perfilProrrogacaoH6({...a,livroH6:{...a.livroH6,conflito:true}}),false);
 assert.equal(perfilProrrogacaoH6(iniciarLivroH6({...c,historia2:{...c.historia2,motorProrrogacao:0}},card,{optIn:true})),false);
});
test('H6 prorrogação ficha valida entrada e eventos de 120 minutos',()=>{
 const r=adaptarParticipacaoCopaH6(reserva,120),j={casa:'A',fora:'B',golsCasa:2,golsFora:1,prorrogacao:{golsCasa:1,golsFora:0},lances:{...r,gols:1,assist:0,eventos:[{tipo:'gol',minuto:112}]}};
 const f=fichaParticipacaoH6(j,'A');assert.equal(f.entrada,66);assert.equal(f.minutos,55);assert.deepEqual(f.eventos,[{tipo:'gol',minuto:112}]);
 assert.equal(fichaParticipacaoH6({...j,lances:{...j.lances,entrada:1}},'A'),null);
 assert.equal(fichaParticipacaoH6({...j,lances:{...j.lances,eventos:[{tipo:'gol',minuto:20}]}},'A').eventos,null);
 const antigo={...j.lances};delete antigo.duracaoParticipacao;assert.equal(fichaParticipacaoH6({...j,lances:antigo},'A').entrada,null);
});
