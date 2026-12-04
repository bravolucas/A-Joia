import test from 'node:test';
import assert from 'node:assert/strict';
import {POSES_CINEMATICAS} from '../src/comum/posesCinematicas.js';
import {ancoraCabecaCinematica} from '../src/comum/cabeloCinematico.js';
import {enquadramentoRetrato} from '../src/comum/enquadramentoRetrato.js';
test('retratos das cartas incluem a cabeça e permanecem dentro do arquivo original',()=>{
 const ids=new Set(['neutro','determinacao','gratidao','capitania','comemoracao','gol','gala'].flatMap(p=>POSES_CINEMATICAS[p]));
 for(const id of ids){
  const r=enquadramentoRetrato(id),a=ancoraCabecaCinematica(id);
  assert.ok(r&&a,id);assert.ok(r.x>=0&&r.y>=0&&r.x+r.largura<=720&&r.y+r.altura<=768,id);
  assert.ok(r.x<=a.x-a.largura/2&&r.x+r.largura>=a.x+a.largura/2&&r.y<=a.y,id);
  assert.ok(r.altura<768);assert.equal(r.viewBox,[r.x,r.y,r.largura,r.altura].join(' '));
 }
 assert.equal(enquadramentoRetrato('sem-retrato'),null);
});
