import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {POSES_CENTRAL,selecionarPoseCentral} from '../src/comum/posesCentral.js';
import {movimentoLiving,ESTUDIO_LIVING} from '../src/comum/livingPlayer.js';
test('os 10 atletas compartilham os 12 perfis de presença sem mudar sua identidade',()=>{
 assert.deepEqual(new Set(ESTUDIO_LIVING.slice(1).map(([id])=>id)),new Set(POSES_CENTRAL));
 assert.equal(movimentoLiving('__proto__'),null);
 assert.equal(movimentoLiving(null),null);
 for(let n=1;n<=10;n++){
  const modelo='modelo-'+String(n).padStart(2,'0');
  const assets={[modelo]:Object.fromEntries(POSES_CENTRAL.map(p=>[p,modelo+'/'+p]))};
  for(const pose of POSES_CENTRAL){
   assert(movimentoLiving(pose));
   const result=selecionarPoseCentral(assets,{aparencia:{modelo},idade:24,pose});
   assert.equal(result.modelo,modelo);
   assert.equal(result.pose,pose);
  }
 }
});
test('movimento reduzido, pausa, visibilidade e composição indivisível',()=>{
 const css=readFileSync(new URL('../src/comum/livingPlayer.css',import.meta.url),'utf8');
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/data-living-pausado=true/);
 assert.match(css,/data-living-visivel=false/);
 assert.match(css,/animation-play-state:paused/);
});
