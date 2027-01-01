import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {POSES_CENTRAL,poseContextualCentral,catalogarPosesCentral,selecionarPoseCentral,eventoRealCentral} from '../src/comum/posesCentral.js';
import {CALIBRACAO_CENTRAL} from '../src/comum/calibracaoCentral.js';
import {marcasCentral,pixelProtegidoCentral} from "../src/comum/marcasCentral.js";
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
 assert.equal(selecionarPoseCentral(catalogo,{aparencia:{modelo:'modelo-01'},pose:'central-bola'}).modelo,'modelo-01');
});

test('eventos reais: contrato aberto, lesão, clássico, destaque e moral',()=>{
 for(const id of ['propostas','renovacao','fimContrato','clausula','livre','emprestimo','impasse','janela-h8']){
  assert.equal(eventoRealCentral({eventoId:id,eventoAberto:true}),'contrato');
  assert.equal(eventoRealCentral({eventoId:id,eventoAberto:false}),undefined);
 }
 for(const [id,pose] of [['lesaoPre','central-treinamento'],['classico','central-munhequeira'],['golDePlaca','central-bola']]){
  assert.equal(poseContextualCentral({pendente:true,evento:eventoRealCentral({eventoId:id,eventoAberto:true})}),pose);
 }
 assert.equal(eventoRealCentral({moral:78}),'moralAlta');
 assert.equal(eventoRealCentral({moral:77}),undefined);
 assert.equal(eventoRealCentral({moral:37}),'moralBaixa');
 assert.equal(eventoRealCentral({moral:38}),undefined);
 assert.equal(eventoRealCentral({eventoId:'capitao',eventoAberto:true}),undefined);
 assert.equal(eventoRealCentral({capitaoClube:'A',clubeAtual:'B'}),undefined);
 assert.equal(eventoRealCentral({capitaoClube:'A',clubeAtual:'A'}),'capitania');
});
test('escudos somente em tecido, número somente nas costas, e dez bolas protegidas',()=>{
 let escudos=0,numeros=0,bolas=0;
 for(const m of Object.keys(CALIBRACAO_CENTRAL)){
  for(const pose of POSES_CENTRAL){
   const marca=marcasCentral(m,pose);
   if(marca.escudo){
    escudos++;
    const [x,y,w,h]=marca.escudo;
    assert(x-w/2>=0&&y-h/2>=0&&x+w/2<=720&&y+h/2<=768);
    assert(!['central-contrato','central-sobre-o-ombro'].includes(pose));
    const [l,t,r,b]=CALIBRACAO_CENTRAL[m][pose].tecido;
    assert(x-w/2>=l&&x+w/2<=r&&y-h/2>=t&&y+h/2<=b);
   }
   if(marca.numero){
    numeros++;assert.equal(pose,'central-sobre-o-ombro');
    assert(marca.numero[0]>0&&marca.numero[1]<768);
   }
   if(marca.protegerBola){
    bolas++;assert.equal(pose,'central-bola');
    const [x,y,r]=marca.protegerBola;
    assert(pixelProtegidoCentral(marca,x,y));assert(pixelProtegidoCentral(marca,x+r-1,y));
    assert(!pixelProtegidoCentral(marca,x+r+2,y));
   }
  }
 }
 assert.equal(escudos,89);assert.equal(numeros,10);assert.equal(bolas,10);
});
