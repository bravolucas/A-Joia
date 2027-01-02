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

import {CALIBRACAO_LIVING} from '../src/comum/calibracaoLiving.js';
import {catalogarQuadrosLiving,selecionarQuadroLiving} from '../src/comum/quadrosLiving.js';
import {transicaoLiving,QUADRO_BRACOS} from '../src/comum/livingPlayer.js';
test('quadros são distintos das 120 poses públicas e limitados à transição adjacente',()=>{
 assert(!POSES_CENTRAL.includes(QUADRO_BRACOS));
 for(const a of [...POSES_CENTRAL,null])for(const b of [...POSES_CENTRAL,null]){
  const valido=(a==='central-sorriso'&&b==='central-bracos-cruzados')||(b==='central-sorriso'&&a==='central-bracos-cruzados');
  assert.equal(transicaoLiving(a,b),valido?QUADRO_BRACOS:null);
 }
});
test('calibração individual: tecido, cabelo, escudo e personalizações de cada identidade',()=>{
 const glob={};for(let i=1;i<=10;i++){const m='modelo-'+String(i).padStart(2,'0');glob['/living-identidades/'+m+'/central-transicao-bracos.webp']=m;}
 const catalogo=catalogarQuadrosLiving(glob);assert.equal(Object.keys(catalogo).length,10);
 for(const [m,c] of Object.entries(CALIBRACAO_LIVING)){
  const [l,t,r,b]=c.tecido,[x,y,w,h]=c.escudo;
  assert(l>=0&&r<720&&t>=0&&b<768&&l<r&&t<b);
  assert(x-w/2>=l&&x+w/2<=r&&y-h/2>=t&&y+h/2<=b);
  assert(c.regiao.linha.every(([x,y],i,a)=>x>=0&&x<720&&y>0&&y<200&&(i===0||x>a[i-1][0])));
  for(const tom of ['original','claro','bronze','escuro'])for(const cabelo of ['original','preto','castanho','loiro','ruivo']){
   const q=selecionarQuadroLiving(catalogo,{aparencia:{modelo:m,tom,cabelo},idade:60});
   assert.equal(q.modelo,m);assert.equal(q.pose,QUADRO_BRACOS);assert.equal(q.calibracao,c);
  }
 }
 assert.equal(selecionarQuadroLiving(catalogo,{aparencia:{modelo:'a'}}),null);
 assert.equal(selecionarQuadroLiving({},{aparencia:{modelo:'modelo-01'}}),null);
});

import {OLHOS_LIVING,comporPiscadaLiving,catalogarPiscadasLiving} from '../src/comum/piscadaLiving.js';
test('cada piscada tem arte e altera exclusivamente as pálpebras, nunca alfa ou uniforme',()=>{
 const glob={};
 for(let i=1;i<=10;i++){
  const m='modelo-'+String(i).padStart(2,'0'),nome=m+'/central-piscada.webp';
  const b=readFileSync(new URL('../arte/jornada/personagens/living-identidades/'+nome,import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.toString('ascii',12,16),'VP8X');assert(b[20]&16);
  assert.equal(b.readUIntLE(24,3)+1,720);assert.equal(b.readUIntLE(27,3)+1,768);
  glob['/living-identidades/'+nome]=nome;
  const pares=OLHOS_LIVING[m];assert.equal(pares.length,2);
  const a=new Uint8ClampedArray(720*768*4).fill(255),f=new Uint8ClampedArray(a.length);
  for(let p=3;p<f.length;p+=4)f[p]=255;
  const saida=comporPiscadaLiving(a,f,720,768,m);let edits=0;
  for(let p=0;p<saida.length;p+=4){
   assert.equal(saida[p+3],a[p+3]);
   if(saida[p]!==a[p]){const x=p/4%720,y=Math.floor(p/4/720);assert(pares.some(([cx,cy,,,rx,ry])=>Math.hypot((x-cx)/rx,(y-cy)/ry)<1));edits++;}
  }
  assert(edits>1000&&edits<4000);
 }
 assert.equal(Object.keys(catalogarPiscadasLiving(glob)).length,10);
});
