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

import {gerarLancesAoJogar,intervalosDaFicha} from '../src/simulacao/lancesMundo.js';
import {prepararPartidasLigasRapidas} from '../src/jogador/escalacoesLigasRapido.js';
test('lances de IA surgem ao jogar, sobrevivem à compactação e alimentam a temporada sem resorteio',()=>{
 const make=(clubeNome)=>['GOL','DEF','DEF','DEF','DEF','MEI','MEI','MEI','ATA','ATA','ATA','ATA'].map((setor,i)=>({id:clubeNome+i,nome:clubeNome+i,clubeNome,setor,posicao:{GOL:'GOL',DEF:'ZAG',MEI:'MC',ATA:'ATA'}[setor],ovr:75+i%3,idade:25,carreira:{}}));
 const A=make('A'),B=make('B'),jogadores=[...A,...B];
 const {jogar}=prepararPartidasLigasRapidas({A,B},'ao-vivo');
 const j={casa:'A',fora:'B',rodada:1,...jogar({nome:'A',forca:70},{nome:'B',forca:70},1,1,()=>({golsCasa:3,golsFora:1}))};
 assert.equal(j.lancesAtletas[0].gols.length,3);
 for(const [i,d]of j.lancesAtletas.entries()){
  const intervalos=intervalosDaFicha(j.sumula[i],d.ids);
  for(const [g,a,m]of d.gols)for(const id of [g,a].filter(Boolean)){const [ini,fim]=intervalos.get(id);assert.ok(m>=ini&&m<=fim);}
 }
 const salvo=jogosDaEdicao({jogos:JSON.parse(JSON.stringify(compactarJogos([j])))})[0];
 assert.deepEqual(salvo.lancesAtletas,j.lancesAtletas);
 const card={ano:2026,clube:'Outro',classificacoesMundo:{brasileirao:{jogos:[salvo]}}};
 const novo=estatisticasDasPartidas({temporada:1,jogadores:structuredClone(jogadores)},{jogadores},card,'outra-semente',{arquivarLances:true});
 const nome=LIGAS.brasileirao.nome;
 const arquivo=jogosDaEdicao({jogos:compactarJogos([salvo]),lancesAtletas:novo.lancesTemporada.competicoes[nome]})[0];
 assert.deepEqual(arquivo.lancesAtletas,j.lancesAtletas);
 for(const p of novo.jogadores){const d=j.lancesAtletas[p.clubeNome==='A'?0:1];if(!d.ids.includes(p.id))continue;const a=atuacaoDoAtleta(d,p.id);assert.equal(p.gols,a.gols);assert.equal(p.assist,a.assistencias);}
});
