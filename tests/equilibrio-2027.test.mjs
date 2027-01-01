import test from 'node:test';
import assert from 'node:assert/strict';
import {CLUBES_EXPRESS as clubes,LIGAS_EXPRESS as ligas} from '../src/jogador/express/catalogoExpress.js';
import {IDS_SUL_2027,LIGAS_SUL_2027} from '../src/dados/ligasSul2027.js';
import {mercadoOrigemExpress,ofertasDiretasExpress,ofertasEmprestimoExpress} from '../src/jogador/express/mercado.js';
import {vagasExpress} from '../src/jogador/express/carreira.js';

test('voltar para casa usa a liga nacional quando disponível',()=>{
 for(const id of IDS_SUL_2027){
  assert.deepEqual(mercadoOrigemExpress(LIGAS_SUL_2027[id].nac,clubes),[id]);
 }
 assert.ok(mercadoOrigemExpress('COL',[]).includes('brasileirao'));
});
for(const gerar of [ofertasDiretasExpress,ofertasEmprestimoExpress]){
 test(gerar.name+' preserva oportunidades internacionais sem concentrar jovens ingleses nas ligas novas',()=>{
  const atual=clubes.find(c=>c.liga==='inglaterra');
  let sul=0;
  for(let i=0;i<100;i++){
   const perfil={codigo:'origem'+i,nac:'ENG',idade:20,ovr:60+i%11,potencial:82};
   const op=gerar({perfil,atual,clubes,ligas,ano:2028});
   assert.equal(new Set(op.map(o=>o.clube)).size,3);
   sul+=op.filter(o=>IDS_SUL_2027.includes(o.ligaId)).length;
  }
  assert.ok(sul>0&&sul<60,String(sul));
 });
}
test('pré simulada respeita a ordem nacional, mantém os campeões e varia com a edição',()=>{
 const ranking={};
 for(const c of clubes)(ranking[c.liga]??=[]).push(c.nome);
 const campeoes=[{tipo:'continental',nome:'Libertadores',clube:ranking.peru.at(-1)},
  {tipo:'continental',nome:'Copa Sul-Americana',clube:ranking.venezuela.at(-1)},
  {tipo:'copa',nome:'Copa do Brasil',clube:ranking.serieB[0]},
  {tipo:'copa',nome:'Copa Argentina',clube:ranking.argentina.at(-1)}];
 const calcular=i=>vagasExpress(ranking,clubes,campeoes,{},'edicao'+i).Libertadores;
 const vencedores=new Set();
 for(let i=0;i<50;i++){
  const lib=calcular(i);
  assert.deepEqual(lib,calcular(i));
  assert.equal(new Set(lib).size,32);
  for(const t of campeoes)assert.ok(lib.includes(t.clube));
  for(const id of IDS_SUL_2027){
   assert.ok(ranking[id].slice(0,2).every(n=>lib.includes(n)));
   assert.ok(!lib.includes(ranking[id][3]));
  }
  vencedores.add(lib.at(-1));
 }
 assert.ok(vencedores.size>1);
});
