import test from 'node:test';
import assert from 'node:assert/strict';
import {feedHistoria,selecionarFeedHistoria} from '../src/simulacao/feedHistoria.js';
const c={tecnico:{modalidade:'historia',motorTecnicoVersao:2,clube:'A',ano:2031,universo:{
 edicoes:[{ano:2030,nome:'Liga',tipo:'liga',campeao:'B'},{ano:2030,nome:'Copa',tipo:'copa',campeao:'A'},
 {ano:2030,nome:'Pendente',campeao:'A',finalPendente:true},{ano:2030,nome:'Série C',campeao:'A',serieC:{}},
 {ano:2030,nome:'Sem campeão',classificacao:[{nome:'A'}]}],
 mercadoClubes:{A:{maiorCompra:{ano:2030,id:1,nome:'Atleta',valor:100,de:'B',clube:'B'}},B:{maiorVenda:{ano:2030,id:1,nome:'Atleta',valor:100,clube:'A'}}},
 noticias:[{ano:2029,tipo:'zebra',texto:'Texto legado'}]},
 calendarioRecentes:[{ano:2031,partidaId:'p1',competicao:'Liga',casa:'A',fora:'B',golsCasa:2,golsFora:1,escalacao:{clube:'A'}}]}};
test('feed deriva fatos comprováveis no próprio arquivo sem alterar o save',()=>{
 const antes=JSON.stringify(c),r=feedHistoria(c);
 assert.equal(r.fatos.length,4);assert.deepEqual(r.anos,[2031,2030,2029]);
 assert.equal(r.fatos.filter(n=>n.tipo==='mercado').length,1);
 assert.equal(r.fatos.filter(n=>n.fonte.tipo==='edicao').length,2);
 assert.equal(r.fatos[0].fonte.partidaId,'p1');
 assert.equal(r.legados[0].fonte,null);
 assert.equal(JSON.stringify(c),antes);
 assert.deepEqual(feedHistoria(JSON.parse(antes)),r);
 assert.equal(selecionarFeedHistoria(r,{ano:2030,tipo:'mercado'}).length,1);
 assert.equal(selecionarFeedHistoria(r,{ano:2030,limite:1}).length,1);
 assert.equal(selecionarFeedHistoria(r,{ano:2029}).length,0);
 assert.equal(selecionarFeedHistoria(r,{ano:2029,tipo:'legado'}).length,1);
 assert.equal(selecionarFeedHistoria(r,{ano:2000})[0].fonte.partidaId,'p1');
});
test('ignora prévias, agregados, resultados conflitantes e duplicatas',()=>{
 const x=structuredClone(c),p=x.tecnico.calendarioRecentes[0];
 x.tecnico.calendarioRecentes.push({...p},{...p,golsCasa:3},{...p,partidaId:'p2',agregado:true},{...p,partidaId:'p3',golsCasa:-1},{...p,partidaId:'p4',golsCasa:undefined},{...p,partidaId:'p5',escalacao:{clube:'C'}});
 x.tecnico.universo.edicoes.push({...x.tecnico.universo.edicoes[0],campeao:'C'});
 const r=feedHistoria(x);
 assert.equal(r.fatos.filter(n=>n.tipo==='partida'||n.tipo==='liga').length,0);
 assert.equal(r.fatos.length,2);
});
test('projeção não altera legado, Express ou modo jogador e aceita saves vazios',()=>{
 for(const t of [{...c.tecnico,modalidade:'express'},{...c.tecnico,motorTecnicoVersao:1},undefined])assert.equal(feedHistoria({tecnico:t}),null);
 assert.deepEqual(feedHistoria({tecnico:{modalidade:'historia',motorTecnicoVersao:2}}),{fatos:[],legados:[],anos:[]});
});

import {provaTituloSerieCHistoria,campeaoLigaArquivoHistoria} from '../src/simulacao/provaTituloSerieCHistoria.js';
const decisao={campeao:'B',vice:'C',criterio:'saldo-agregado',agregado:{B:3,C:1},jogos:[{casa:'B',fora:'C',fase:'ida',golsCasa:2,golsFora:0},{casa:'C',fora:'B',fase:'volta',golsCasa:1,golsFora:1}]};
test('Série C: comprovação pela final, nunca pelo líder regular',()=>{
 const edicao={campeao:'B',vice:'C',final:decisao};
 assert.equal(campeaoLigaArquivoHistoria('serieC',{edicaoSerieC:edicao,classificacao:[{nome:'A'}]}),'B');
 assert.equal(campeaoLigaArquivoHistoria('serieC',{classificacao:[{nome:'A'}]}),null);
 assert.equal(campeaoLigaArquivoHistoria('serieC',{edicaoSerieC:{campeao:'A'},classificacao:[{nome:'A'}]}),null);
 for(const final of [{...decisao,jogos:decisao.jogos.slice(0,1)},{...decisao,agregado:{B:2,C:1}},{...decisao,criterio:'penaltis'},{...decisao,finalPendente:true}])assert.equal(provaTituloSerieCHistoria({final}),null);
 assert.equal(provaTituloSerieCHistoria({...edicao,campeao:'A'}),null);
 const empate={...decisao,criterio:'penaltis',agregado:{B:2,C:2},jogos:[decisao.jogos[0],{...decisao.jogos[1],golsCasa:2,golsFora:0}]};
 assert.equal(provaTituloSerieCHistoria({final:empate}).campeao,'B');
});
test('feed confirma final da Série C mesmo quando campo legado contém líder errado',()=>{
 const x=structuredClone(c);
 x.tecnico.universo.edicoes=[{ano:2030,nome:'Brasileirão Série C',tipo:'liga',campeao:'A',serieC:{final:decisao},classificacao:[{nome:'A'}]}];
 const original=JSON.stringify(x),n=feedHistoria(x).fatos.find(n=>n.fonte.tipo==='edicao');
 assert.equal(n.clube,'B');assert.equal(n.fonte.vice,'C');assert.deepEqual(n.fonte.agregado,{B:3,C:1});
 assert.equal(JSON.stringify(x),original);
 x.tecnico.universo.edicoes[0].serieC={};
 assert.equal(feedHistoria(x).fatos.filter(n=>n.fonte.tipo==='edicao').length,0);
});
