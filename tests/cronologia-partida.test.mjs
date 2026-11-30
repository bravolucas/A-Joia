import test from 'node:test';
import assert from 'node:assert/strict';
import {criarCronologiaPartida,comCronologiaPartida,resumoPartida} from '../src/comum/cronologiaPartida.js';
const j={casa:'Real Madrid',fora:'Barcelona',golsCasa:2,golsFora:2};
const l={jogou:true,titular:true,minutos:90,gols:1,assist:1,eventos:[{tipo:'assistencia',minuto:22},{tipo:'gol',minuto:88}]};
test('2x2: todos os quatro gols, mesma assistência e gol aos minutos registrados',()=>{
 const e=criarCronologiaPartida(j,j.casa,l,'teste');
 assert.equal(e.length,4);assert.equal(e.filter(x=>x.lado==='casa').length,2);assert.equal(e.filter(x=>x.lado==='fora').length,2);
 assert.deepEqual(e.filter(x=>x.participacao).map(x=>[x.minuto,x.participacao,x.time]),[[22,'assistencia',j.casa],[88,'gol',j.casa]]);
 assert.deepEqual(e.map(x=>x.minuto),e.map(x=>x.minuto).sort((a,b)=>a-b));
 assert.equal(e.at(-1).golsCasa,2);assert.equal(e.at(-1).golsFora,2);
 assert.deepEqual(e,criarCronologiaPartida(j,j.casa,l,'teste'));
 assert.equal(l.eventos.length,2);
});
test('visitante, goleada, zero gols, banco e entrada no segundo tempo',()=>{
 for(let gc=0;gc<=8;gc++)for(let gf=0;gf<=8;gf++){
  const jogo={...j,golsCasa:gc,golsFora:gf};
  const e=criarCronologiaPartida(jogo,j.fora,{jogou:false,minutos:0,eventos:[]},'jogo');
  assert.equal(e.length,gc+gf);assert.equal(e.filter(x=>x.lado==='casa').length,gc);assert.equal(e.filter(x=>x.lado==='fora').length,gf);
 }
 const e=criarCronologiaPartida(j,j.fora,{jogou:true,titular:false,minutos:20,gols:1,assist:0,eventos:[{tipo:'gol',minuto:88}]},'fora');
 assert.equal(e.find(x=>x.tipo==='entrada').minuto,71);assert.equal(e.find(x=>x.participacao==='gol').time,j.fora);
});
test('pênaltis não adicionam gols e prorrogação não altera o placar',()=>{
 const jogo={...j,penaltis:true,prorrogacao:true,vencedor:j.casa};
 const e=criarCronologiaPartida(jogo,j.casa,l,'pen');
 assert.equal(e.filter(x=>x.tipo==='gol').length,4);
});
test('save antigo não inventa minutos; novo save conserva cronologia',()=>{
 const velho=resumoPartida(j,j.casa,l);
 assert.equal(velho.completo,false);assert.deepEqual(velho.semMinuto,[{time:j.fora,quantidade:2}]);
 const novo=JSON.parse(JSON.stringify(comCronologiaPartida(j,j.casa,l,'save')));
 assert.deepEqual(resumoPartida(j,j.casa,novo),{eventos:novo.cronologia,completo:true});
});

test('save legado com todos os gols individuais conhecidos também mostra a progressão do placar',()=>{const jogo={...j,golsFora:0};const r=resumoPartida(jogo,j.casa,l);assert.equal(r.completo,true);assert.deepEqual(r.eventos.map(e=>[e.golsCasa,e.golsFora]),[[1,0],[2,0]]);});
