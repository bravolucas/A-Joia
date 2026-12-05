import test from 'node:test';
import assert from 'node:assert/strict';
import {calibracaoIdentidade,enquadramentoIdentidade} from '../src/comum/calibracaoIdentidades.js';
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
