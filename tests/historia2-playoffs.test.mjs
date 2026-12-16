import test from 'node:test';
import assert from 'node:assert/strict';
import {partidaPlayoffH6,arquivoPlayoffH6,NOME_PLAYOFF_H6} from '../src/jogador/historia2/playoffsH6.js';
const ida={fase:'ida',casa:'B',fora:'A',golsCasa:1,golsFora:1};
const volta={fase:'volta',casa:'A',fora:'B',golsCasa:2,golsFora:0};
const arquivo={regulamento:'serie-b-2026',faseRegular:38,confrontos:[{melhorCampanha:'A',adversario:'B',jogos:[ida,volta]},{melhorCampanha:'C',adversario:'D',jogos:[]}]};
const novo=()=>({ano:2030,clube:'A',posLiga:3,ligaPropria:{liga:'serieB',concluida:true},livroH6:{versao:1,atletaId:'x',ano:2030,clube:'A',partidas:[],perfilProducao:{modo:'ativo',playoffs:1,atletaId:'x',ano:2030,clube:'A'}},playoffSerieBPendente:{clube:'A',jogos:[]}});
const prox={tipo:'playoff',chave:'seed|serieB|0|0',data:12.12,fase:'ida',rodada:39,mandante:'B',visitante:'A'};
const passo={jogo:ida,estado:{jogos:[ida]}};
test('H6 playoff captura as duas pernas e rejeita repetição',()=>{
 const a=novo(),p=partidaPlayoffH6(a,prox,passo);assert.equal(p.id,JSON.stringify([2030,NOME_PLAYOFF_H6,'playoff|'+prox.chave]));
 const b={...a,livroH6:{...a.livroH6,partidas:[{id:p.id,data:p.data}]}};
 assert.equal(partidaPlayoffH6(b,prox,passo),null);
 const c={...b,playoffSerieBPendente:{clube:'A',jogos:[ida]}},q={...prox,chave:'seed|serieB|0|1',data:12.35,fase:'volta',rodada:40,mandante:'A',visitante:'B'};
 assert.ok(partidaPlayoffH6(c,q,{jogo:volta,estado:{jogos:[ida,volta]}}));
 assert.deepEqual(partidaPlayoffH6(JSON.parse(JSON.stringify(c)),q,{jogo:volta,estado:{jogos:[ida,volta]}}),partidaPlayoffH6(c,q,{jogo:volta,estado:{jogos:[ida,volta]}}));
});
test('H6 playoff rejeita placar divergente, data retroativa e opt-in ausente',()=>{
 const a=novo();assert.equal(partidaPlayoffH6(a,prox,{...passo,jogo:{...ida,golsCasa:3}}),null);
 assert.equal(partidaPlayoffH6(a,{...prox,mandante:'A'},passo),null);
 assert.equal(partidaPlayoffH6({...a,livroH6:{...a.livroH6,partidas:[{data:13}]}},prox,passo),null);
 assert.equal(partidaPlayoffH6({...a,livroH6:{...a.livroH6,perfilProducao:{...a.livroH6.perfilProducao,playoffs:0}}},prox,passo),null);
});
test('H6 playoff arquivo requer duas pernas oficiais, não conta outros clubes',()=>{
 const a=novo();assert.equal(arquivoPlayoffH6(a).valido,false);
 assert.deepEqual(arquivoPlayoffH6({...a,playoffsSerieB:arquivo}),{partidas:[ida,volta],valido:true});
 assert.equal(arquivoPlayoffH6({...a,playoffsSerieB:{...arquivo,confrontos:[{...arquivo.confrontos[0],jogos:[volta,ida]},arquivo.confrontos[1]]}}).valido,false);
 const b={...a,clube:'E',posLiga:1,livroH6:{...a.livroH6,clube:'E',perfilProducao:{...a.livroH6.perfilProducao,clube:'E'}},playoffsSerieB:arquivo};
 assert.deepEqual(arquivoPlayoffH6(b),{partidas:[],valido:true});
 assert.equal(arquivoPlayoffH6({...b,posLiga:4}).valido,false);
});
