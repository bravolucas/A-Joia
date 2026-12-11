import test from 'node:test';
import assert from 'node:assert/strict';
import {perfilAtletaHistoria,capacidadeHistoria,calcularOvrPerfilHistoria,potencialObservadoHistoria,GRUPOS_ATRIBUTOS_HISTORIA,capacidadeEscala200Historia,atributoEscala20Historia,capacidadeInternaF1} from '../src/simulacao/perfilAtletaHistoria.js';
const pos=['GOL','LD','LE','ZAG','VOL','MC','MEI','PD','PE','ATA'];
test('5.940 perfis por nível e posição preservam OVR canônico e limites',()=>{
 for(const posicao of pos)for(let ovr=1;ovr<=99;ovr++)for(let i=0;i<6;i++){const p={id:i,posicao,ovr,potencial:95},r=perfilAtletaHistoria(p);assert.equal(calcularOvrPerfilHistoria(r.atributos,posicao),ovr);assert.equal(Object.keys(r.atributos).length,15);assert.ok(Object.values(r.atributos).every(x=>Number.isInteger(x)&&x>=1&&x<=99));assert.ok(r.capacidade.potencial>=ovr);}
});
test('identidade estável, sem mutação, troca de clube ou leitura de RNG',()=>{
 const p={id:123,nome:'Atleta',posicao:'ATA',ovr:70,potencial:88,profissionalismo:77,clubeNome:'A'},antes=JSON.stringify(p),r=perfilAtletaHistoria(p);
 assert.deepEqual(perfilAtletaHistoria({...p,clubeNome:'B',idade:27,nome:'Outro'}),r);assert.equal(JSON.stringify(p),antes);
 assert.equal(r.personalidade.profissionalismo,77);assert.deepEqual(perfilAtletaHistoria({...p,id:'legado',mundoId:123}),r);
 assert.notDeepEqual(perfilAtletaHistoria({...p,id:124}).atributos,r.atributos);
});
test('posições diferentes favorecem atributos próprios e não inventam potencial ausente',()=>{
 const g=perfilAtletaHistoria({id:1,posicao:'GOL',ovr:70}),a=perfilAtletaHistoria({id:1,posicao:'ATA',ovr:70});
 assert.ok(g.atributos.reflexos>a.atributos.reflexos);assert.ok(a.atributos.finalizacao>g.atributos.finalizacao);
 assert.equal(capacidadeHistoria({ovr:70}).potencial,null);assert.equal(potencialObservadoHistoria({ovr:70}),'Não avaliado');
 assert.equal(perfilAtletaHistoria({id:1,posicao:'?',ovr:70}),null);assert.equal(perfilAtletaHistoria({posicao:'GOL',ovr:70}),null);
 assert.equal(Object.values(GRUPOS_ATRIBUTOS_HISTORIA).flat().length,15);
});


test('F1: escalas monotônicas e extremos completos, sem alterar OVR original',()=>{
 assert.equal(capacidadeEscala200Historia(35),1);assert.equal(capacidadeEscala200Historia(99),200);
 assert.equal(atributoEscala20Historia(1),1);assert.equal(atributoEscala20Historia(99),20);
 for(let i=36;i<=99;i++)assert.ok(capacidadeEscala200Historia(i)>capacidadeEscala200Historia(i-1));
 for(let i=2;i<=99;i++)assert.ok(atributoEscala20Historia(i)>=atributoEscala20Historia(i-1));
 assert.equal(capacidadeEscala200Historia(null),null);assert.equal(atributoEscala20Historia(NaN),null);
 assert.deepEqual(capacidadeInternaF1({ovr:70}),{ca:capacidadeEscala200Historia(70),pa:null});
 const p={id:7,posicao:'MC',ovr:78,potencial:90},antes=JSON.stringify(p),r=perfilAtletaHistoria(p);
 assert.equal(calcularOvrPerfilHistoria(r.atributos,'MC'),78);
 assert.equal(r.capacidadeInterna.pa,capacidadeEscala200Historia(90));
 assert.ok(Object.values(r.atributosEscala20).every(v=>Number.isInteger(v)&&v>=1&&v<=20));
 assert.equal(JSON.stringify(p),antes);
});
