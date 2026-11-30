import test from 'node:test';import assert from 'node:assert/strict';
import {terceirosLibertadores,inscritosLibertadores} from '../src/competicoes/repescagensPersistentes.js';
import {simularCampanhaCopa} from '../src/treinador/copasEscolha.js';
import {copaNacionalMundo,calcularVagasRapidas} from '../src/competicoes/regrasCopasRapidas.js';
const grupos=Array.from({length:8},(_,i)=>({classificacao:Array.from({length:4},(_,j)=>({nome:'LIB-'+i+'-'+j,posicao:j+1,jogos:6}))}));
const lib={nome:'Libertadores',ano:2026,grupos};
test('repescagem extrai os oito terceiros da edição, nunca de força ou outra temporada',()=>{
 const nomes=terceirosLibertadores(lib,2026);assert.deepEqual(nomes,grupos.map(g=>g.classificacao[2].nome));assert.equal(inscritosLibertadores(lib).size,32);
 assert.deepEqual(terceirosLibertadores(lib,2027),[]);assert.deepEqual(terceirosLibertadores({...lib,grupos:grupos.slice(1)},2026),[]);
 const parcial=structuredClone(lib);parcial.grupos[0].classificacao[0].jogos=5;assert.deepEqual(terceirosLibertadores(parcial,2026),[]);
});
test('Sul-Americana: playoffs usam exatamente terceiros reais',()=>{
 const clubes=Array.from({length:32},(_,i)=>({nome:'SULA-'+i,forca:65+i%15,pais:'P'+i%8}));
 const repescagem=terceirosLibertadores(lib,2026).map(nome=>({nome,forca:60}));
 const c=simularCampanhaCopa({nome:'Copa Sul-Americana',tipo:'continental',usuario:clubes[0].nome,forcaUsuario:65,clubes,ano:2026,formato:'grupos',repescagem,repescagemReal:true});
 const playoff=c.fases.find(f=>/Playoff/.test(f.fase));
 assert.ok(playoff);assert.equal(playoff.jogos.length,8);assert.deepEqual(c.classificadosRepescagem.slice().sort(),repescagem.map(x=>x.nome).sort());
 for(const j of playoff.jogos)assert.equal([j.casa,j.fora].filter(n=>repescagem.some(x=>x.nome===n)).length,1);
 assert.equal(c.fase,'fim');assert.ok(c.campeao);
 const sem=simularCampanhaCopa({nome:'Copa Sul-Americana',tipo:'continental',usuario:clubes[0].nome,forcaUsuario:65,clubes,ano:2026,formato:'grupos',repescagemReal:true});
 assert.ok(!sem.fases.some(f=>/Playoff/.test(f.fase)));assert.equal(sem.fase,'fim');
});
test('cache nacional não reaproveita campeão de carreira com clubes diferentes',()=>{
 const a=copaNacionalMundo('Copa de teste','Teste',[{nome:'A',pais:'Teste',forca:70},{nome:'B',pais:'Teste',forca:75}],2026);
 const b=copaNacionalMundo('Copa de teste','Teste',[{nome:'C',pais:'Teste',forca:70},{nome:'D',pais:'Teste',forca:75}],2026);
 assert.ok(['A','B'].includes(a.campeao));assert.ok(['C','D'].includes(b.campeao));
});
test('vagas ignoram campeão continental de edição antiga e final pendente',()=>{
 const base={ano:2026,classificacoesMundo:{brasileirao:{classificacao:[{nome:'Palmeiras'},{nome:'Flamengo'},{nome:'Botafogo'},{nome:'São Paulo'},{nome:'Santos'},{nome:'Grêmio'},{nome:'Internacional'},{nome:'Cruzeiro'},{nome:'Corinthians'}]}},torneios:[{nome:'Copa do Brasil',ano:2026,campeao:'Palmeiras',vice:'Flamengo'}]};
 const a=calcularVagasRapidas(base),b=calcularVagasRapidas({...base,torneios:[...base.torneios,{nome:'Libertadores',ano:2025,campeao:'Corinthians'},{nome:'Libertadores',ano:2026,campeao:'Corinthians',finalPendente:true}]});
 assert.deepEqual(a,b);
});