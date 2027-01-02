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

test('10 candidatos intermediários são WebP RGBA 720×768 distintos',()=>{
 const hashes=new Set();
 for(let i=1;i<=10;i++){
  const m='modelo-'+String(i).padStart(2,'0');
  const b=readFileSync(new URL('../arte/jornada/personagens/living-identidades/'+m+'/central-transicao-bracos.webp',import.meta.url));
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,12),'WEBP');
  assert.equal(b.toString('ascii',12,16),'VP8X');
  assert(b[20]&16);
  assert.equal(b.readUIntLE(24,3)+1,720);
  assert.equal(b.readUIntLE(27,3)+1,768);
  assert.equal(b.readUInt32LE(4),b.length-8);
  const h=b.toString('base64');assert(!hashes.has(h));hashes.add(h);
 }
 assert.equal(hashes.size,10);
});
