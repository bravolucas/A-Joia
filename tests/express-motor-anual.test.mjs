import test from 'node:test';
import assert from 'node:assert/strict';
import {simularLigaExpress,simularMataMataExpress} from '../src/jogador/express/motorAnual.js';
const clubes=Array.from({length:20},(_,i)=>({nome:'Clube '+i,forca:60+i*1.5}));
test('Express: liga de 20 clubes com 38 jogos, tabela coerente e sem histórico de partidas',()=>{
 const r=simularLigaExpress({clubes,semente:'carreira|2030'});
 assert.equal(r.campeao,r.classificacao[0].nome);
 assert.equal(r.classificacao.length,20);
 assert.equal(r.classificacao.reduce((s,c)=>s+c.golsPro,0),r.classificacao.reduce((s,c)=>s+c.golsContra,0));
 assert.equal(r.classificacao.reduce((s,c)=>s+c.vitorias,0),r.classificacao.reduce((s,c)=>s+c.derrotas,0));
 for(const t of r.classificacao){assert.equal(t.jogos,38);assert.equal(t.vitorias+t.empates+t.derrotas,38);assert.equal(t.pontos,t.vitorias*3+t.empates);}
 assert.deepEqual(r,simularLigaExpress({clubes:[...clubes].reverse(),semente:'carreira|2030'}));
 assert.notDeepEqual(r,simularLigaExpress({clubes,semente:'outra carreira|2030'}));
 assert.equal(r.jogos,undefined);
});
test('Express: mata-mata não permite que eliminados sejam campeões',()=>{
 for(let i=0;i<100;i++){
  const r=simularMataMataExpress({clubes:clubes.slice(0,16),semente:i,usuario:clubes[0].nome});
  assert.notEqual(r.campeao,r.vice);
  const derrotas=r.campanha.filter(j=>!j.venceu);
  if(derrotas.length){assert.equal(derrotas.length,1);assert.equal(r.campanha.at(-1).venceu,false);assert.notEqual(r.campeao,clubes[0].nome);}
  else{assert.equal(r.campeao,clubes[0].nome);assert.equal(r.campanha.length,4);}
 }
});
test('Express: catálogo e chaves inválidas são rejeitados',()=>{
 assert.throws(()=>simularLigaExpress({clubes:[clubes[0],clubes[0]],semente:1}));
 assert.throws(()=>simularMataMataExpress({clubes:clubes.slice(0,3),semente:1}));
});
