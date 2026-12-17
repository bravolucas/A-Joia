import test from 'node:test';import assert from 'node:assert/strict';
import {participantesEstadual} from '../src/competicoes/estaduaisRapidos.js';
import {criarCampanhaCopa,decisaoCopa,escolherCopa,continuarCopa,avancarCopaAutomatica,rodadaAutomaticaCopa} from '../src/treinador/copasEscolha.js';
import {POTES_PAULISTA,ordenarPaulista,paresPaulista} from '../src/competicoes/paulista.js';
const criar=(ano,agendaIA=false,usuario='Palmeiras')=>criarCampanhaCopa({nome:'Campeonato Paulista',tipo:'estadual',estado:'SP',usuario,forcaUsuario:85,clubes:participantesEstadual({estado:'SP'}).clubes,ano,formato:'estadual',interativoEstadual:true,agendaIA,seed:'paulista-'+ano});
for(const ano of [2026,2027,2032])test('Paulista '+ano+': 16 equipes, 64 partidas, 4 mandos e 4 visitas, distribuição entre potes',()=>{
 const c=criar(ano),todos=c.calendario.flat();
 assert.equal(c.regulamento,'paulista-a1');assert.equal(c.pool.length,16);assert.equal(c.calendario.length,8);assert.equal(todos.length,64);
 if(POTES_PAULISTA[ano])assert.deepEqual(c.potes.map(p=>p.slice().sort()),POTES_PAULISTA[ano].map(p=>p.slice().sort()));
 assert.equal(new Set(todos.map(j=>[j.casa,j.fora].sort().join('|'))).size,64);
 for(const rod of c.calendario)assert.equal(new Set(rod.flatMap(j=>[j.casa,j.fora])).size,16);
 for(const [i,pote] of c.potes.entries())for(const nome of pote){
 const js=todos.filter(j=>[j.casa,j.fora].includes(nome));assert.equal(js.length,8);assert.equal(js.filter(j=>j.casa===nome).length,4);
 const qtd=c.potes.map(p=>js.filter(j=>p.includes(j.casa===nome?j.fora:j.casa)).length);
 assert.deepEqual(qtd,[[3,2,2,1],[2,3,1,2],[2,1,3,2],[1,2,2,3]][i]);
 }
});
for(const agendaIA of [false,true])test('Paulista: chave completa, quartas com mando e semifinal reordenada, campeão mesmo após eliminação; agendaIA='+agendaIA,()=>{
 let c=criar(2026,agendaIA);
 for(let i=0;i<100&&(c.fase!=='fim'||c.resultado);i++){
  if(rodadaAutomaticaCopa(c)){c=avancarCopaAutomatica(c);continue;}
  const d=decisaoCopa(c);c=d?escolherCopa(c,d.chave,d.penaltis?'canto':'controlar'):continuarCopa(c);
 }
 assert.equal(c.fase,'fim');assert.ok(c.campeao);assert.equal(c.classificacao.length,16);assert.ok(c.classificacao.every(x=>x.jogos===8));assert.equal(c.rebaixados.length,2);
 assert.deepEqual(c.fases.map(f=>f.fase),['Quartas de final','Semifinal','Final']);
 const q=c.fases[0].jogos;assert.equal(q.length,4);const ranking=c.classificacao.map(x=>x.nome);
 for(const j of q){assert.equal(ranking.indexOf(j.casa)+ranking.indexOf(j.fora),7);assert.ok(ranking.indexOf(j.casa)<ranking.indexOf(j.fora));assert.equal(!!j.prorrogacao,false);}
 const acumulado=new Map(c.classificacao.map(x=>[x.nome,{...x}]));for(const j of q){for(const [n,pro,contra] of [[j.casa,j.golsCasa,j.golsFora],[j.fora,j.golsFora,j.golsCasa]]){const x=acumulado.get(n);x.pontos+=pro>contra?3:pro===contra?1:0;x.vitorias+=Number(pro>contra);x.golsPro+=pro;x.saldoGols+=pro-contra;}}const vivos=new Set(q.map(j=>j.vencedor));const semis=ordenarPaulista([...acumulado.values()],c.seed).filter(x=>vivos.has(x.nome)).map(x=>x.nome);for(const j of c.fases[1].jogos){assert.equal(semis.indexOf(j.casa)+semis.indexOf(j.fora),3);assert.ok(semis.indexOf(j.casa)<semis.indexOf(j.fora));}assert.equal(c.fases[1].jogos.length,2);assert.equal(c.fases[2].jogos.length,1);assert.equal(c.fases[2].jogos[0].partidas.length,2);
});
test('desempate paulista prioriza vitórias sobre saldo',()=>{const a={nome:'A',pontos:10,vitorias:2,saldoGols:8,golsPro:10},b={nome:'B',pontos:10,vitorias:3,saldoGols:1,golsPro:5};assert.equal(ordenarPaulista([a,b])[0].nome,'B');assert.deepEqual(paresPaulista(['A','B','C','D']),['A','D','B','C']);});
