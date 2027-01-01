import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {POSES_CENTRAL,poseContextualCentral,catalogarPosesCentral,selecionarPoseCentral} from '../src/comum/posesCentral.js';
import {CALIBRACAO_CENTRAL} from '../src/comum/calibracaoCentral.js';
import {POSES_OBRIGATORIAS} from '../src/comum/identidadesCinematicas.js';
const root=new URL('../arte/jornada/personagens/central-identidades/',import.meta.url);
const assets={};
test('120 poses opcionais: WebP, alpha, dimensões, calibração e hashes únicos',()=>{
 const models=readdirSync(root);assert.equal(models.length,10);
 assert.equal(POSES_CENTRAL.length,12);
 const hashes=new Set();
 const valid=r=>r.length===4&&r[0]>=0&&r[1]>=0&&r[2]<720&&r[3]<768&&r[0]<r[2]&&r[1]<r[3];
 for(const m of models){
  const files=readdirSync(new URL(m+'/',root));
  assert.equal(files.length,12);
  for(const pose of POSES_CENTRAL){
   assert(!POSES_OBRIGATORIAS.includes(pose));
   const cal=CALIBRACAO_CENTRAL[m][pose];assert(valid(cal.cabelo));if(cal.tecido)assert(valid(cal.tecido));
   const path='central-identidades/'+m+'/'+pose+'.webp';
   const b=readFileSync(new URL(m+'/'+pose+'.webp',root));
   assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
   assert.equal(b.readUInt32LE(4),b.length-8);
   assert.equal(b.toString('ascii',12,16),'VP8X');
   assert(b[20]&16);assert.equal(b.readUIntLE(24,3)+1,720);assert.equal(b.readUIntLE(27,3)+1,768);
   const h=createHash('sha256').update(b).digest('hex');assert(!hashes.has(h));hashes.add(h);
   assets['/arte/'+path]=path;
  }
 }
 assert.equal(hashes.size,120);
});
test('central escolhe somente eventos reais, preserva perfil e encerramento',()=>{
 assert.equal(poseContextualCentral({perfil:true,pendente:true}),null);
 assert.equal(poseContextualCentral({encerrando:true}),null);
 assert.equal(poseContextualCentral({treino:true,pendente:true}),'central-pensativo');
 assert.equal(poseContextualCentral({pendencias:1}),'central-pensativo');
 assert.equal(poseContextualCentral({treino:true}),'central-treinamento');
 assert.equal(poseContextualCentral({evento:'contrato',pendente:true}),'central-contrato');
 assert.equal(poseContextualCentral({evento:'capitania'}),'central-capitao');
 assert.equal(poseContextualCentral({evento:'qualquer texto'}),'central-bracos-cruzados');
});
test('fallback para original da mesma identidade, personalização, envelhecimento ou arquivo ausente',()=>{
 const catalogo=catalogarPosesCentral(assets);
 const pose='central-bracos-cruzados';
 for(const m of Object.keys(CALIBRACAO_CENTRAL)){
  const a={modelo:m};
  assert.equal(selecionarPoseCentral(catalogo,{aparencia:a,idade:24,pose}).modelo,m);
  assert.equal(selecionarPoseCentral(catalogo,{aparencia:{...a,tom:'escuro'},idade:24,pose}),null);
  assert.equal(selecionarPoseCentral(catalogo,{aparencia:{...a,cabelo:'loiro'},idade:24,pose}),null);
  assert.equal(selecionarPoseCentral(catalogo,{aparencia:a,idade:60,pose}),null);
 }
 assert.equal(selecionarPoseCentral(catalogo,{aparencia:{modelo:'a'},pose}),null);
 assert.equal(selecionarPoseCentral({}, {aparencia:{modelo:'modelo-01'},pose}),null);
 assert.equal(selecionarPoseCentral(catalogo,{aparencia:{modelo:'modelo-01'},pose:'central-bola'}),null);
});
