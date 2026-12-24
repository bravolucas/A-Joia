import test from 'node:test';
import assert from 'node:assert/strict';
import {recordesPartidasH14} from '../src/jogador/historia2/recordesPartidasH14.js';
const p=(i,{gols=0,nota=6.5,casa='A',fora='B',trecho}={})=>({id:String(i),data:i,competicao:'liga',casa,fora,ficha:{jogou:true,gols,assistencias:0,nota},...(trecho!==undefined?{trechoH8:trecho}:{})});
test('H14 recordes por partida',()=>{
 const c={museuId:'x',temporadas:[{ano:2030,clube:'A',livroH6:{atletaId:'x',clube:'A',partidas:[p(1,{gols:1}),p(2,{gols:2,nota:8.9,fora:'C'}),p(3,{gols:1,fora:'C'}),p(4),p(5,{gols:3,fora:'C'})]}}]};
 const r=recordesPartidasH14(c);
 assert.equal(r.partidas,5);assert.equal(r.melhorAtuacao.nota,8.9);assert.equal(r.maisGolsNumJogo.gols,3);
 assert.equal(r.hatTricks,1);assert.equal(r.maiorSequenciaMarcando.jogos,3);assert.deepEqual(r.fregues,{adversario:'C',gols:6});
 assert.equal(r.clubes[0].golsPorJogo,1.4);
 assert.equal(recordesPartidasH14({temporadas:[]}),null);
});
test('H14 troca no meio do ano separa os clubes; livro de outro atleta é ignorado',()=>{
 const c={museuId:'x',temporadas:[{ano:2030,clube:'B',trechosH8:[{clube:'A'}],livroH6:{atletaId:'x',clube:'B',partidas:[p(1,{gols:1,casa:'A',fora:'Z',trecho:0}),p(2,{gols:2,casa:'B',fora:'Y'})]}},
  {ano:2031,clube:'Q',livroH6:{atletaId:'outro',clube:'Q',partidas:[p(3,{gols:5})]}}]};
 const r=recordesPartidasH14(c);
 assert.deepEqual(r.clubes.map(x=>x.clube).sort(),['A','B']);assert.equal(r.partidas,2);assert.equal(r.clubes.find(x=>x.clube==='A').gols,1);
});
