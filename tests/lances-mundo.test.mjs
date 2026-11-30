import test from 'node:test';
import assert from 'node:assert/strict';
import {estatisticasDasPartidas} from '../src/simulacao/estatisticasMundo.js';
import {jogosDaEdicao,compactarJogos} from '../src/simulacao/mundoVivo.js';
import {partidasDoAtleta} from '../src/simulacao/historicoConfrontos.js';
import {LIGAS} from '../src/dados/data.js';
test('gols e assistências partilhados por jogo são exatamente os mesmos do histórico anual',()=>{
 const jogadores=['A','B'].flatMap(clubeNome=>['GOL','ZAG','MC','ATA'].map((posicao,i)=>({id:clubeNome+i,nome:clubeNome+i,clubeNome,posicao,idade:25,ovr:75,carreira:{}})));
 const antes={jogadores},mundo={jogadores:structuredClone(jogadores),temporada:1};
 const jogos=[{casa:'A',fora:'B',golsCasa:4,golsFora:2,rodada:1},{casa:'B',fora:'A',golsCasa:0,golsFora:3,rodada:2}];
 const card={ano:2026,clube:'Outro',classificacoesMundo:{brasileirao:{jogos}}};
 const novo=estatisticasDasPartidas(mundo,antes,card,'teste',{arquivarLances:true});
 const nome=LIGAS.brasileirao.nome,edicao={ano:2026,nome,jogos:compactarJogos(jogos),lancesAtletas:novo.lancesTemporada.competicoes[nome]};
 const ed=JSON.parse(JSON.stringify(edicao)),partidas=jogosDaEdicao(ed);
 for(const j of partidas)for(const [i,f]of j.lancesAtletas.entries()){assert.equal(f.gols.length,i?j.golsFora:j.golsCasa);for(const [autor,assist]of f.gols){assert.ok(f.ids.includes(autor));if(assist){assert.ok(f.ids.includes(assist));assert.notEqual(autor,assist);}}}
 const universo={edicoes:[ed],atletas:Object.fromEntries(novo.jogadores.map(p=>[p.id,{historico:[{ano:2026,clube:p.clubeNome,porCompeticao:p.porCompeticao}]}]))};
 for(const p of novo.jogadores){const js=partidasDoAtleta({universo},p.id);assert.equal(js.length,p.jogos);assert.equal(js.reduce((s,j)=>s+j.gols,0),p.gols);assert.equal(js.reduce((s,j)=>s+j.assistencias,0),p.assist);assert.ok(js.every(j=>j.origem==='lances-arquivados'));}
 assert.deepEqual(jogosDaEdicao(ed,{incluirSumulas:false}),jogosDaEdicao({jogos:ed.jogos}));
 const outra=estatisticasDasPartidas(mundo,antes,card,'teste',{arquivarLances:true});assert.deepEqual(outra.lancesTemporada,novo.lancesTemporada);
});

import {completarDetalhesLances,melhorEmCampo,atuacaoDoAtleta} from '../src/simulacao/lancesMundo.js';
test('minutagem respeita substituições e preserva autoria, notas e melhor em campo',()=>{
 const d={ids:['a','b','c'],gols:[['a','b'],['c','b'],['a','c']],goleiro:null};
 const ficha={minutos:['a',60,'b',90,'c',30],titulares:2};
 completarDetalhesLances(d,ficha,3,0,()=>.5);
 assert.equal(d.gols.length,3);
 assert.ok(d.gols.find(g=>g[0]==='a'&&g[1]==='b')[2]<=60);
 assert.ok(d.gols.find(g=>g[0]==='c')[2]>=61);
 assert.equal(d.gols.find(g=>g[0]==='a'&&g[1]==='c')[2],null);
 assert.equal(atuacaoDoAtleta(d,'a').gols,2);
 assert.equal(atuacaoDoAtleta(d,'c').minutos,30);
 assert.ok(d.notas.every(n=>n>=3&&n<=10));
 assert.ok(melhorEmCampo({lancesAtletas:[d,null]}));
});
