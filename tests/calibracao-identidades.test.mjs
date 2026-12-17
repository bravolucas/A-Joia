import test from 'node:test';
import assert from 'node:assert/strict';
import {calibracaoIdentidade,enquadramentoIdentidade,MODELOS_CALIBRADOS} from '../src/comum/calibracaoIdentidades.js';
import {POSES_OBRIGATORIAS} from '../src/comum/identidadesCinematicas.js';
import {camadaUniforme} from '../src/comum/uniformeCinematico.js';
test('modelo 01 possui calibração específica para todas as poses',()=>{
 for(const id of POSES_OBRIGATORIAS){
  const c=calibracaoIdentidade('modelo-01',id);assert.ok(c,id);
  const r=enquadramentoIdentidade(c),[x0,y0,x1,y1]=c.cabelo;
  assert.ok(r.x>=0&&r.y>=0&&r.x+r.largura<=720&&r.y+r.altura<=768,id);
  assert.ok(r.x<=x0&&r.x+r.largura>=x1&&r.y<=y0&&r.y+r.altura>=y1,id);
  if(c.escudo){const [x,y,w,h]=c.escudo;assert.ok(x-w/2>=0&&x+w/2<=720&&y-h/2>=0&&y+h/2<=768);}
 }
 assert.equal(calibracaoIdentidade('a','jogador-neutro'),null);
 assert.equal(calibracaoIdentidade('modelo-futuro','jogador-neutro'),null);
});
test('uniforme do novo modelo não recolore terno ou pele',()=>{
 const pixels=new Uint8ClampedArray([24,70,180,255,165,100,70,255]);
 const uniforme={base:'#ff0000',padrao:'liso'};
 const roupa=camadaUniforme(pixels,2,1,'jogador-neutro',uniforme,calibracaoIdentidade('modelo-01','jogador-neutro'));
 assert.equal(roupa[3],255);assert.equal(roupa[7],0);
 const gala=camadaUniforme(pixels,2,1,'gala-neutro',uniforme,calibracaoIdentidade('modelo-01','gala-neutro'));
 assert.ok(gala.every(x=>x===0));
});

test('modelo 01 preserva bola e agasalho, inclui manga da camisa erguida',()=>{
 const w=720,h=768,px=new Uint8ClampedArray(w*h*4);
 const i=(x,y)=>(y*w+x)*4;
 const tinta=[24,70,180,255],escuro=[20,30,50,255];
 const u={base:'#ff0000',padrao:'listras',secundaria:'#ffffff'};
 const processar=id=>camadaUniforme(px,w,h,id,u,calibracaoIdentidade('modelo-01',id));
 px.set(tinta,i(280,460));px.set(tinta,i(172,370));
 let out=processar('apresentacao-camisa');assert.equal(out[i(280,460)+3],255);assert.equal(out[i(172,370)+3],0);
 px.fill(0);px.set(tinta,i(344,708));px.set(tinta,i(340,270));
 out=processar('conducao-bola');assert.equal(out[i(344,708)+3],0);assert.equal(out[i(340,270)+3],255);
 px.fill(0);px.set(escuro,i(300,550));px.set(tinta,i(630,550));
 out=processar('saudacao-agasalho');assert.equal(out[i(300,550)+3],0);assert.equal(out[i(630,550)+3],255);
});


test('todos os modelos liberados possuem pacote completo e calibração, sem perder o modelo 01',async()=>{
 const {existsSync,readdirSync}=await import('node:fs');
 const raiz=new URL('../arte/jornada/personagens/identidades/',import.meta.url);
 assert.ok(MODELOS_CALIBRADOS.includes('modelo-01'));
 const pastas=readdirSync(raiz,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort();
 assert.deepEqual(pastas,[...MODELOS_CALIBRADOS].sort());
 for(const modelo of MODELOS_CALIBRADOS)for(const pose of POSES_OBRIGATORIAS){
  assert.ok(existsSync(new URL(modelo+'/'+pose+'.webp',raiz)),modelo+'/'+pose);
  assert.ok(calibracaoIdentidade(modelo,pose),modelo+'/'+pose);
 }
 assert.equal(calibracaoIdentidade('constructor','jogador-neutro'),null);
});
