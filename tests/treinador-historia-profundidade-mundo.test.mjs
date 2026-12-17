import test from 'node:test';
import assert from 'node:assert/strict';
import {consultarPartidasHistoria,quantidadePartidasHistoria} from '../src/simulacao/profundidadeConsultaHistoria.js';
import {criarCalendarioLigasRapido,avancarCalendarioLigasRapido,finalizarCalendarioLigasRapido} from '../src/jogador/ligasCalendarioRapido.js';
import {jogosDaEdicao} from '../src/simulacao/mundoVivo.js';
const nomes=['A','B','C','D','E','F','G','H'];
const equipes=nomes.map(nome=>({nome,liga:'inglaterra',elenco:65,ataque:65,defesa:65}));
const elencos=Object.fromEntries(nomes.map(nome=>[nome,Array.from({length:22},(_,i)=>({id:nome+i,nome:nome+i,idade:24,ovr:65,setor:i<2?'GOL':i<10?'DEF':i<17?'MEI':'ATA'}))]));
const criar=()=>criarCalendarioLigasRapido(equipes,'profundidade-pareada',2030,elencos);
test('compressão das súmulas preserva placares, escalações, autores, memória e decisões após recarga',()=>{
 let a=criar(),b={...criar(),compactacaoSumulasHistoria:true};
 for(const data of [-2,1,3,5.8]){
  a=avancarCalendarioLigasRapido(a,data);b=avancarCalendarioLigasRapido(b,data);
  assert.deepEqual(a.ligas.inglaterra.classificacao,b.ligas.inglaterra.classificacao);
  assert.deepEqual(jogosDaEdicao(a.ligas.inglaterra),jogosDaEdicao(b.ligas.inglaterra));
  assert.deepEqual(a.memoria,b.memoria);assert.deepEqual(a.decisoes,b.decisoes);assert.deepEqual(a.noticias,b.noticias);
  a=JSON.parse(JSON.stringify(a));b=JSON.parse(JSON.stringify(b));
 }
 assert.ok(b.ligas.inglaterra.jogos.sumulas);
 const antes=Buffer.byteLength(JSON.stringify(a.ligas.inglaterra.jogos)),depois=Buffer.byteLength(JSON.stringify(b.ligas.inglaterra.jogos));
 console.log(JSON.stringify({benchmarkSumulas:{antes,depois,reducao:1-depois/antes,partidas:quantidadePartidasHistoria(b.ligas.inglaterra)}}));
 assert.ok(depois<antes,'amostra de 56 partidas não ficou menor');
 assert.deepEqual(finalizarCalendarioLigasRapido(a),finalizarCalendarioLigasRapido(b));
});
test('níveis de consulta não decodificam arquivo quando fechado/agregado e nunca modificam dados',()=>{
 const b=avancarCalendarioLigasRapido({...criar(),compactacaoSumulasHistoria:true},5.8),e=b.ligas.inglaterra,antes=JSON.stringify(e);
 let leituras=0;const ler=(...args)=>{leituras++;return jogosDaEdicao(...args)};
 assert.equal(quantidadePartidasHistoria(e),56);
 assert.deepEqual(consultarPartidasHistoria(e,{nivel:'agregada',ler}),[]);
 assert.deepEqual(consultarPartidasHistoria(e,{aberta:false,ler}),[]);assert.equal(leituras,0);
 const compacta=consultarPartidasHistoria(e,{nivel:'compacta',ler}),rica=consultarPartidasHistoria(e,{nivel:'detalhada',ler});
 assert.equal(compacta.length,56);assert.ok(compacta.every(j=>!j.sumula&&!j.lancesAtletas));
 assert.ok(rica.every(j=>j.sumula&&j.lancesAtletas));
 assert.deepEqual(compacta.map(j=>[j.casa,j.fora,j.golsCasa,j.golsFora]),rica.map(j=>[j.casa,j.fora,j.golsCasa,j.golsFora]));
 assert.equal(JSON.stringify(e),antes);
});
