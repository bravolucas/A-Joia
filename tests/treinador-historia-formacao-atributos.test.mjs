import test from 'node:test';
import assert from 'node:assert/strict';
import {perfilAtletaHistoria,evoluirAtributosHistoria,codificarAtributosHistoria,decodificarAtributosHistoria,calcularOvrPerfilHistoria,GRUPOS_ATRIBUTOS_HISTORIA} from '../src/simulacao/perfilAtletaHistoria.js';
const pos=['GOL','LD','LE','ZAG','VOL','MC','MEI','PD','PE','ATA'];
test('atributos persistidos mantêm OVR, limites e identidade em 20 temporadas',()=>{
 for(const posicao of pos)for(let id=0;id<20;id++){
  let p={id,posicao,idade:18,ovr:60,potencial:88};for(let i=0;i<20;i++){
   let q={...p,idade:p.idade+1,ovr:Math.max(35,Math.min(88,p.ovr+(i<10?2:-2)))};
   const antes=JSON.stringify(p),a=evoluirAtributosHistoria(p,q,{ano:2030+i,seed:'teste',utilizacao:.8,treino:1});assert.equal(a.length,32);assert.equal(JSON.stringify(p),antes);
   q.atributosHistoria=a;const r=perfilAtletaHistoria(JSON.parse(JSON.stringify(q)));assert.equal(r.origem,'evolucao-simulada');assert.equal(calcularOvrPerfilHistoria(r.atributos,posicao),q.ovr);assert.ok(Object.values(r.atributos).every(v=>v>=1&&v<=99));p=q;
  }
 }
});
test('desgaste físico pode divergir de aprendizado mental com mesmo OVR',()=>{
 const media=(a,grupo)=>GRUPOS_ATRIBUTOS_HISTORIA[grupo].reduce((s,k)=>s+a[k],0)/GRUPOS_ATRIBUTOS_HISTORIA[grupo].length;let fisico=0,mental=0;
 for(let id=0;id<200;id++){const p={id,posicao:'PD',idade:34,ovr:75,potencial:90},q={...p,idade:35};const a=perfilAtletaHistoria(p).atributos,b=decodificarAtributosHistoria(evoluirAtributosHistoria(p,q,{ano:2030,utilizacao:.8}));fisico+=media(b,'fisico')-media(a,'fisico');mental+=media(b,'mental')-media(a,'mental');}
 assert.ok(fisico<0);assert.ok(mental>fisico);
});
test('leitura de saves legados e inválidos não perde nível e não inventa dados persistidos',()=>{
 const p={id:12,posicao:'MC',ovr:70},a=perfilAtletaHistoria(p);assert.equal(decodificarAtributosHistoria('1:'+'zz'.repeat(15)),null);assert.equal(codificarAtributosHistoria({}),null);
 assert.deepEqual(perfilAtletaHistoria({...p,atributosHistoria:'inválido'}),a);
 const v=codificarAtributosHistoria(a.atributos);assert.deepEqual(decodificarAtributosHistoria(v),a.atributos);
 assert.equal(calcularOvrPerfilHistoria(perfilAtletaHistoria({...p,ovr:72,atributosHistoria:v}).atributos,'MC'),72);
});
