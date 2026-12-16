import test from 'node:test';
import assert from 'node:assert/strict';
import {iniciarSaudeH7,disponibilidadeH7,concluirSaudeH7,riscoLesaoH7,concluirRetornoCopaH7} from '../src/jogador/historia2/saudeLiga.js';
import {iniciarLivroH6,registrarPartidaH6} from '../src/jogador/historia2/participacao.js';
const atleta={museuId:'qa-saude',ano:2030,idade:24,historia2:{versao:1,ativo:true,motorLiga:1,motorSaude:1}};
const r={rodada:1,data:1,casa:true,adversario:'B'};
const novo=()=>iniciarSaudeH7(atleta,iniciarLivroH6(atleta,{ano:2030,clube:'A',escalacaoH:{versao:1,atletaId:atleta.museuId},ligaPropria:{liga:'L',rodadas:[r],indice:0}},{optIn:true}));
function ficha(a,competicao='liga',origem='liga|L|1',data=1,minutos=90){return registrarPartidaH6(a,{ano:2030,competicao,data,casa:'A',fora:'B',golsCasa:1,golsFora:0,lances:{jogou:minutos>0,titular:minutos>0,minutos,gols:0,assist:0}},origem);}
const avancar=a=>({...ficha(a),ligaPropria:{...a.ligaPropria,indice:1}});
test('H7 rejeita transplante de saúde para outra identidade de save',()=>{
 const a=novo(),b=avancar(a),outro={...b,livroH6:{...b.livroH6,atletaId:'outra-carreira'}};
 assert.equal(concluirSaudeH7(a,outro,r,{}, {rng:()=>0}),outro);
 const cp=ficha(a,'Copa','copa-1',1.3,45),outra={...cp,livroH6:{...cp.livroH6,atletaId:'outra-carreira'}};
 assert.equal(concluirRetornoCopaH7(a,outra,1.3,JSON.stringify([2030,'Copa','copa-1'])),outra);
});
test('H7 registro inválido ou cruzado retorna disponibilidade desconhecida sem lançar erro',()=>{
 const a=novo();
 for(const b of [{...a,livroH6:{...a.livroH6,ano:2031}},{...a,livroH6:{...a.livroH6,clube:'C'}},{...a,saudeH7:{...a.saudeH7,eventos:[null]}},{...a,saudeH7:{...a.saudeH7,eventos:[{id:'x',nome:'Entorse',inicio:30,liberacao:20,retornos:[]}]}},{...a,saudeH7:{...a.saudeH7,processadas:['x','x']}}])assert.equal(disponibilidadeH7(b,1.2),null);
});
test('H7 sorteio, afastamento e retorno sobrevivem reabertura JSON',()=>{
 const a=novo(),b=concluirSaudeH7(a,avancar(a),r,{}, {rng:()=>0});
 assert.equal(b.saudeH7.eventos.length,1);
 assert.equal(disponibilidadeH7(b,1.1).situacao,'afastado');
 assert.equal(disponibilidadeH7(b,1.3).limite,45);
 const c=JSON.parse(JSON.stringify(b));
 assert.deepEqual(disponibilidadeH7(c,1.3),disponibilidadeH7(b,1.3));
 const d=ficha(c,'Copa','copa-1',1.3,45),e=concluirRetornoCopaH7(c,d,1.3,JSON.stringify([2030,'Copa','copa-1']));
 assert.equal(disponibilidadeH7(e,1.4).limite,65);
 assert.equal(riscoLesaoH7(e,{saude:disponibilidadeH7(e,1.4)},65),0);
});
