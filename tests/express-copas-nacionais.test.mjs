import test from 'node:test';
import assert from 'node:assert/strict';
import {copaNacionalExpress} from '../src/jogador/express/competicoes.js';
test('copas nacionais incluem todos os clubes mesmo com chave irregular',()=>{
 for(const n of [2,3,7,20,35,83]){
  const equipes=Array.from({length:n},(_,i)=>({nome:'Clube '+i,forca:55+i%40}));
  const args={equipes,semente:'copa-'+n,usuario:equipes[0].nome,nome:'Copa do Brasil'};
  const r=copaNacionalExpress(args);
  assert.deepEqual(r,copaNacionalExpress(args));
  assert.equal(r.participantes.length,n);
  assert.equal(new Set(r.participantes).size,n);
  assert.ok(r.participantes.includes(r.campeao));
  assert.notEqual(r.campeao,r.vice);
  const eliminados=[...r.eliminadosPrevia,...r.fases.flatMap(f=>f.eliminados)];
  assert.equal(eliminados.length,n-1);
  assert.equal(new Set(eliminados).size,n-1);
  assert.ok(!eliminados.includes(r.campeao));
  for(const e of equipes){
   const dados=r.estatisticas[e.nome];
   assert.ok(dados.jogos>=1);
   assert.ok(dados.cleanSheets<=dados.jogos);
  }
  assert.deepEqual(r.usuario,r.estatisticas[args.usuario]);
 }
});
test('pernas das copas seguem as etapas equivalentes do formato reduzido',()=>{
 const equipes=Array.from({length:32},(_,i)=>({nome:'Clube '+i,forca:70}));
 for(const [nome,jogos] of [['Copa do Brasil',9],['Coppa Italia',6],['FA Cup',5]]){
  const r=copaNacionalExpress({equipes,semente:'pernas',nome});
  assert.equal(r.estatisticas[r.campeao].jogos,jogos,nome);
  assert.equal(r.estatisticas[r.vice].jogos,jogos,nome);
 }
});
