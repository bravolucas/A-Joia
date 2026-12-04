import test from 'node:test';
import assert from 'node:assert/strict';
import {forcaClubeExpress,evoluirClubesExpress,legadoClubesExpress} from '../src/jogador/express/mundo.js';
test('forças persistem, variam de forma limitada e não alteram catálogo original',()=>{
 const base=[{nome:'A',forca:82,liga:'liga'},{nome:'B',forca:65,liga:'liga'}];
 let clubes=base.map(c=>({...c})),mudou=false;
 for(let ano=2026;ano<2050;ano++){
  const torneios={liga:{classificacao:clubes.map((c,i)=>({...c,posicao:2-i}))}};
  const args={clubes,base,torneios,campeoes:[{clube:'B',tipo:'liga'}],divisoes:{},semente:'mundo-'+ano};
  const f=evoluirClubesExpress(args);
  assert.deepEqual(f,evoluirClubesExpress(args));
  for(const c of clubes){
   assert.ok(Math.abs(f[c.nome]-c.forca)<=3.001);
   assert.ok(Math.abs(f[c.nome]-base.find(b=>b.nome===c.nome).forca)<=13.001);
   mudou ||= f[c.nome]!==c.forca;
  }
  clubes=clubes.map(c=>({...c,forca:forcaClubeExpress({forcasClubes:JSON.parse(JSON.stringify(f))},c)}));
 }
 assert.ok(mudou);assert.equal(base[0].forca,82);assert.equal(base[1].forca,65);
});
test('identificação com clube exige tempo, jogos e contribuição; seleção não conta',()=>{
 const temporada={clube:'A',nota:7.5,jogos:45,gols:18,assist:10,selecao:{nome:'Copa do Mundo'},porCompeticao:[{nome:'Liga',jogos:38,gols:14,assist:8},{nome:'Copa do Mundo',jogos:7,gols:4,assist:2}],titulos:[{tipo:'liga',nome:'Liga'},{tipo:'selecao',nome:'Copa do Mundo'}]};
 const s=legadoClubesExpress(Array.from({length:6},()=>temporada)).A;
 assert.equal(s.status,'Ídolo');assert.equal(s.jogos,228);assert.equal(s.gols,84);assert.equal(s.titulos,6);
 assert.notEqual(legadoClubesExpress([temporada]).A.status,'Ídolo');
 const semClube=legadoClubesExpress([{...temporada,porCompeticao:[temporada.porCompeticao[1]],titulos:[]}]).A;
 assert.equal(semClube.jogos,0);assert.equal(semClube.pontos,0);
});
