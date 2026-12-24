import test from 'node:test';
import assert from 'node:assert/strict';
import {reconhecimentoH15} from '../src/jogador/historia2/reconhecimentoH15.js';
const temporada=(clube,extra={})=>({clube,jogos:35,gols:15,titulos:[{tipo:'liga'}],...extra});
test('H15 homenagens por identificação e halls por legado',()=>{
 assert.equal(reconhecimentoH15({aposentado:false}),null);
 const lenda={aposentado:true,numero:10,clubeNome:'Santos',torcida:{Santos:95,Bahia:60},jornada:{capitao:{clube:'Santos'}},legado:{pontos:700},
  temporadas:[...Array(8).fill(null).map((_,i)=>temporada('Santos',i===3?{bola:{pos:1}}:{})),temporada('Bahia',{jogos:30,gols:10,titulos:[]}),temporada('Bahia',{titulos:[]})]};
 const r=reconhecimentoH15(lenda);
 const santos=r.homenagens.find(h=>h.clube==='Santos');
 assert.equal(santos.nivel,'lenda');assert.match(santos.homenagem,/camisa 10/);
 assert.deepEqual(r.halls.map(h=>h.id),['clube:Santos','nacional','mundial']);
 const comum=reconhecimentoH15({aposentado:true,clubeNome:'X',torcida:{X:30},legado:{pontos:120},temporadas:[temporada('X',{jogos:10,gols:1,titulos:[]})]});
 assert.deepEqual(comum.halls,[]);assert.deepEqual(comum.homenagens,[]);
});
test('H15 no máximo três homenagens de clubes "Querido"',()=>{
 const temporadas=['A','B','C','D','E'].flatMap(cl=>[{clube:cl,jogos:35,gols:12,titulos:[]},{clube:cl,jogos:35,gols:12,titulos:[]}]);
 const r=reconhecimentoH15({aposentado:true,clubeNome:'E',torcida:{},legado:{pontos:100},temporadas});
 assert.ok(r.homenagens.filter(h=>h.nivel==='querido').length<=3);
});
