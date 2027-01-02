import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {POSES_CENTRAL,poseContextualCentral,catalogarPosesCentral,selecionarPoseCentral,eventoRealCentral} from '../src/comum/posesCentral.js';
import {CALIBRACAO_CENTRAL} from '../src/comum/calibracaoCentral.js';
import {marcasCentral,pixelProtegidoCentral} from "../src/comum/marcasCentral.js";
import {calibrarPersonalizacaoCentral,camadaPersonalizacaoCentral,pesoPeleCentral,pesoCabeloCentral} from '../src/comum/personalizacaoCentral.js';
import {acessorioCentral,protegeAcessorioCentral,limiteCabeloCentral} from '../src/comum/mascarasCentral.js';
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
test('preserva identidade com personalização e fallback para arquivo ausente',()=>{
 const catalogo=catalogarPosesCentral(assets);
 const pose='central-bracos-cruzados';
 for(const m of Object.keys(CALIBRACAO_CENTRAL)){
  const a={modelo:m};
  assert.equal(selecionarPoseCentral(catalogo,{aparencia:a,idade:24,pose}).modelo,m);
  assert.equal(selecionarPoseCentral(catalogo,{aparencia:{...a,tom:'escuro'},idade:24,pose}).modelo,m);
  const cabelo=selecionarPoseCentral(catalogo,{aparencia:{...a,cabelo:'loiro'},idade:24,pose});
  assert.equal(cabelo.modelo,m);
  assert.equal(selecionarPoseCentral(catalogo,{aparencia:a,idade:60,pose}).modelo,m);
  for(const p of ['central-contrato','central-capitao']){
   assert.equal(selecionarPoseCentral(catalogo,{aparencia:{...a,tom:'escuro'},idade:24,pose:p}).modelo,m);
   const colorido=selecionarPoseCentral(catalogo,{aparencia:{...a,cabelo:'loiro'},idade:60,pose:p});
   assert.equal(colorido.modelo,m);
  }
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

test('120 núcleos de cabelo e 120 poses de pele: marcas e região dentro do recorte',()=>{
 let cabelo=0,pele=0,corCabelo=0;
 for(const [m,poses] of Object.entries(CALIBRACAO_CENTRAL))for(const [pose,cal] of Object.entries(poses)){
  const r=calibrarPersonalizacaoCentral(m,pose,cal);
  assert(r);const [x,y,x1,y1]=r.cabelo;
  assert(x>=0&&y>=0&&x1<720&&y1<768&&x1>x&&y1>y);
  cabelo++;if(r.pele)pele++;if(r.corCabelo)corCabelo++;
 }
 assert.equal(cabelo,120);assert.equal(pele,120);assert.equal(corCabelo,120);
});
test('máscara cromática contínua: protege alfa, bola, roupa, acessórios e não muda a geometria',()=>{
 const m='modelo-01',pose='central-bola',cal={...CALIBRACAO_CENTRAL[m][pose],...marcasCentral(m,pose)};
 const r=calibrarPersonalizacaoCentral(m,pose,cal),[x0,y0,x1,y1]=r.cabelo;
 assert(pesoCabeloCentral(52,40,33,255,(x0+x1)/2,y0+12,r)>0);
 assert.equal(pesoCabeloCentral(52,40,33,255,(x0+x1)/2,y1+1,r),0);
 assert.equal(pesoPeleCentral(160,110,85,255,cal.protegerBola[0],cal.protegerBola[1],r,cal),0);
 assert.equal(pesoPeleCentral(15,60,150,255,400,410,r,cal),0);
 assert.equal(pesoPeleCentral(245,245,245,255,400,410,r,cal),0);
 assert.equal(pesoPeleCentral(180,145,110,0,400,410,r,cal),0);
 assert(pesoPeleCentral(100,73,54,255,300,350,r,cal)>0);
 const p=new Uint8ClampedArray(720*768*4);
 const i=(350*720+300)*4;p.set([100,73,54,255],i);
 const o=camadaPersonalizacaoCentral(p,720,768,{modelo:m,tom:'escuro'},24,r,cal);
 assert(o[i]<100);assert.equal(o[i+3],255);assert.equal(o[3],0);assert.equal(p[i],100);
 const identidade=camadaPersonalizacaoCentral(p,720,768,{modelo:m,tom:'original'},24,r,cal);
 assert(identidade.every(x=>x===0));
});
test('camisa de costas elegível preserva o modelo e número calibrado',()=>{
 const catalogo=catalogarPosesCentral(assets);
 for(const m of Object.keys(CALIBRACAO_CENTRAL)){
  const pose='central-sobre-o-ombro';
  const r=selecionarPoseCentral(catalogo,{aparencia:{modelo:m,tom:'bronze'},idade:51,pose});
  assert.equal(r.modelo,m);assert.equal(r.pose,pose);assert(r.calibracao.numero);
 }
 assert.equal(selecionarPoseCentral(catalogo,{aparencia:{modelo:'a'},pose:'central-sobre-o-ombro'}),null);
});

test('24 contornos capilares ativos e 20 acessórios protegidos, sem bloquear o restante da pele',()=>{
 let linhas=0,acessorios=0;
 for(const [m,poses] of Object.entries(CALIBRACAO_CENTRAL))for(const [pose,cal] of Object.entries(poses)){
  const r=calibrarPersonalizacaoCentral(m,pose,cal);
  if(r.linha){
   linhas++;
   assert(r.linha.every(([x,y])=>x>=0&&x<=720&&y>=0&&y<=768));
   const [x,y]=r.linha[5];
   assert.equal(limiteCabeloCentral(r.linha,x),y);
   assert.equal(pesoCabeloCentral(115,80,50,255,x,y+20,r),0);
  }
  const ac=acessorioCentral(m,pose);
  if(!ac)continue;
  acessorios++;
  const p=ac.tipo==='faixa'?ac.poligono: [[ac.segmento[0],ac.segmento[1]],[ac.segmento[2],ac.segmento[3]]];
  assert(p.every(([x,y])=>x>=0&&x<=720&&y>=0&&y<=768));
  const x=p.reduce((n,p)=>n+p[0],0)/p.length,y=p.reduce((n,p)=>n+p[1],0)/p.length;
  assert(protegeAcessorioCentral(ac,x,y));
  assert.equal(pesoPeleCentral(190,140,68,255,x,y,r,cal),0);
  assert(!protegeAcessorioCentral(ac,360,250));
 }
 assert.equal(linhas,24);assert.equal(acessorios,20);
});

test('transição capilar ruiva permite os quatro pigmentos sem colorir a testa',()=>{
 for(const pose of POSES_CENTRAL){
  const modelo='modelo-08',cal=CALIBRACAO_CENTRAL[modelo][pose],r=calibrarPersonalizacaoCentral(modelo,pose,cal);
  for(const cabelo of ['preto','castanho','loiro','ruivo']){
   const escolhido=selecionarPoseCentral(catalogarPosesCentral(assets),{aparencia:{modelo,tom:'escuro',cabelo},idade:60,pose});
   assert.equal(escolhido.modelo,modelo);
  }
  const [x]=r.linha[Math.floor(r.linha.length/2)],y=limiteCabeloCentral(r.linha,x);
  assert.equal(pesoCabeloCentral(180,125,95,255,x,y+4,r),0);
  const escuro=pesoCabeloCentral(90,55,32,255,x,y-10,r);
  const iluminado=pesoCabeloCentral(175,120,85,255,x,y-10,r);
  assert(escuro>=iluminado);
 }
});

test('pose de evolução aguarda a revelação real e a simulação não encobre pendências',()=>{
 const escolha=opts=>poseContextualCentral({evento:eventoRealCentral(opts)});
 for(const d of [-3,0,4]){
  assert.equal(escolha({desafioResultado:{d},moral:99}),'central-maos-na-cintura');
  assert.equal(escolha({desafioResultado:{d},desafioRevelado:true}),d>0?'central-punho-no-peito':d<0?'central-decepcao':'central-maos-na-cintura');
 }
 assert.equal(escolha({simulando:true,moral:99}),'central-maos-na-cintura');
 assert.equal(escolha({desafioResultado:{d:'4'},desafioRevelado:true}),'central-maos-na-cintura');
 assert.equal(escolha({eventoId:'propostas',eventoAberto:true,desafioResultado:{d:4},desafioRevelado:true,simulando:true}),'central-contrato');
 assert.equal(poseContextualCentral({pendente:true,evento:'aguardando'}),'central-pensativo');
 assert.equal(poseContextualCentral({treino:true,evento:'evolucao'}),'central-treinamento');
 assert.equal(escolha({}),'central-bracos-cruzados');
});
