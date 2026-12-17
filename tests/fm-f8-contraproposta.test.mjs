import test from 'node:test';
import assert from 'node:assert/strict';
import {termosContrapropostaF8 as termos} from '../src/treinador/contrapropostaF8.js';
const o={tipo:'definitiva',valor:1000};
test('F8: contraproposta personalizada mantém valor exato e reduz chance com exigência maior',()=>{
 const a=termos(o,{valor:1173},{historia:true}),b=termos(o,{valor:1500},{historia:true});
 assert.equal(a.valor,1173);assert.ok(a.chance>b.chance);assert.equal(a.chave,b.chave);
 assert.ok(termos(o,{valor:1173},{historia:true,listado:true}).chance<a.chance);
 assert.deepEqual(o,{tipo:'definitiva',valor:1000});
});
test('F8: rejeita termos inválidos, empréstimo, repetição e modo legado',()=>{
 for(const valor of [0,1000,999,1000.5,NaN,Infinity,Number.MAX_SAFE_INTEGER+1,'1200'])assert.equal(termos(o,{valor},{historia:true}),null);
 assert.equal(termos(o,{valor:1200}),null);
 assert.equal(termos({...o,tipo:'emprestimo'},{valor:1200},{historia:true}),null);
 assert.equal(termos({...o,contraproposta:'aceita'},{valor:1200},{historia:true}),null);
});
test('F8: atalhos preservam preços, chances e chaves dos sorteios anteriores',()=>{
 assert.deepEqual(termos(o,1.15),{valor:1150,chance:.6,chave:1.15});
 assert.deepEqual(termos(o,1.3,{historia:true,listado:true}),{valor:1300,chance:.15,chave:1.3});
 assert.equal(termos(o,{valor:Number.MAX_SAFE_INTEGER},{historia:true}).chance,.01);
});
