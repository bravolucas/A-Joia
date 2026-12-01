import test from 'node:test';import assert from 'node:assert/strict';import {chancesLiga,golsEsperadosLiga,simularPlacarDeLiga} from '../src/treinador/classificacoesMundoTecnico.js';import {probabilidadesPlacar,sortearPlacar} from '../src/competicoes/motorPartida.js';import {geradorTecnico} from '../src/treinador/momentosTecnico.js';
test('probabilidades da liga vêm do mesmo placar Poisson, incluindo mando, forma e tática',()=>{const casa={nome:'A',elenco:82,ataque:86,defesa:79},fora={nome:'B',elenco:75};const g=golsEsperadosLiga(casa,fora,.5,-.2);const p=chancesLiga(casa,fora,.5,-.2,'A'),q=chancesLiga(casa,fora,.5,-.2,'B');assert.deepEqual(p,probabilidadesPlacar(g));assert.equal(q.vitoria,p.derrota);assert.equal(q.empate,p.empate);assert.equal(q.derrota,p.vitoria);assert.ok(Math.abs(p.vitoria+p.empate+p.derrota-1)<1e-10);const x=sortearPlacar(g,geradorTecnico('liga'));assert.deepEqual(simularPlacarDeLiga(casa,fora,.5,-.2,geradorTecnico('liga')),{golsCasa:x.golsA,golsFora:x.golsB});});
test('probabilidades acumuladas equivalem ao cruzamento de placares com cauda no limite',()=>{
 const distribuicao=lambda=>{const p=[Math.exp(-lambda)];for(let i=1;i<14;i++)p.push(p[i-1]*lambda/i);p.push(Math.max(0,1-p.reduce((a,b)=>a+b,0)));return p;};
 for(const a of [.12,1.24,2.5,4.2])for(const b of [.12,1.24,2.5,4.2]){
  const esperado={vitoria:0,empate:0,derrota:0},pa=distribuicao(a),pb=distribuicao(b);
  for(let i=0;i<15;i++)for(let j=0;j<15;j++)esperado[i>j?'vitoria':i===j?'empate':'derrota']+=pa[i]*pb[j];
  const p=probabilidadesPlacar({a,b});
  for(const k of Object.keys(p))assert.ok(Math.abs(p[k]-esperado[k])<1e-12);
  assert.ok(Math.abs(p.vitoria+p.empate+p.derrota-1)<1e-12);
 }
});
test('favoritismo e mando aumentam chance de vitória sem eliminar zebras',()=>{
 const fraco={nome:'Fraco',elenco:58},forte={nome:'Forte',elenco:88};
 const casa=chancesLiga(forte,fraco,0,0,'Forte'),fora=chancesLiga(fraco,forte,0,0,'Forte');
 assert.ok(casa.vitoria>fora.vitoria);
 assert.ok(fora.vitoria>.5);
 assert.ok(casa.derrota>0&&casa.empate>0);
});
