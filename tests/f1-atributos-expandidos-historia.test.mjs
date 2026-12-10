import test from 'node:test';
import assert from 'node:assert/strict';
import {atributosExpandidosHistoria,escalaAtributo20Historia,NOMES_ATRIBUTOS_EXPANDIDOS} from '../src/simulacao/atributosExpandidosHistoria.js';
import {perfilAtletaHistoria,calcularOvrPerfilHistoria,codificarAtributosHistoria} from '../src/simulacao/perfilAtletaHistoria.js';
test('perfis completos de linha e goleiro têm todos os atributos 1–20, sem alterar OVR',()=>{
 for(const posicao of ['GOL','LD','LE','ZAG','VOL','MC','MEI','PD','PE','ATA'])for(const ovr of [1,40,60,80,99])for(let id=1;id<=10;id++){
  const p={id,posicao,ovr,potencial:99},perfil=perfilAtletaHistoria(p),r=atributosExpandidosHistoria(p,perfil);
  assert.equal(Object.keys(r.atributos).length,posicao==='GOL'?35:36);
  assert.equal(r.grupos.tecnico.length,posicao==='GOL'?13:14);assert.equal(r.grupos.mental.length,14);assert.equal(r.grupos.fisico.length,8);
  assert.ok(Object.values(r.atributos).every(n=>Number.isInteger(n)&&n>=1&&n<=20));
  assert.ok(Object.keys(r.atributos).every(k=>NOMES_ATRIBUTOS_EXPANDIDOS[k]));
  assert.equal(calcularOvrPerfilHistoria(perfil.atributos,posicao),ovr);assert.equal(p.ovr,ovr);
 }
});
test('leitura preserva atributos canônicos, determinismo e save legado',()=>{
 const p={id:7,posicao:'ATA',ovr:78},perfil=perfilAtletaHistoria(p);
 p.atributosHistoria=codificarAtributosHistoria(perfil.atributos);
 const antes=JSON.stringify(p),r=atributosExpandidosHistoria(p);
 for(const k of Object.keys(perfil.atributos))if(k in r.atributos)assert.equal(r.atributos[k],escalaAtributo20Historia(perfil.atributos[k]));
 assert.deepEqual(atributosExpandidosHistoria({...p,clubeNome:'Outro',idade:29}),r);
 assert.equal(JSON.stringify(p),antes);assert.equal(atributosExpandidosHistoria({id:7,posicao:'?',ovr:78}),null);
 assert.equal(escalaAtributo20Historia(1),1);assert.equal(escalaAtributo20Historia(99),20);assert.equal(escalaAtributo20Historia(null),null);
});
