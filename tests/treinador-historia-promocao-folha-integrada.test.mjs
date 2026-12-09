import test from 'node:test';import assert from 'node:assert/strict';
import {selecionarPromocaoComFolhaHistoria as escolher,promoverJovemBaseV2} from '../src/treinador/baseFormacaoV2.js';
import {salarioMensalEuro} from '../src/simulacao/economia.js';
const clube={nome:'Teste',liga:'brasileirao'},jovens=[{id:'a',ovr:75,potencial:90,idade:18},{id:'b',ovr:65,potencial:80,idade:18},{id:'c',ovr:50,potencial:70,idade:17}];
test('promoção prioriza qualidade dentro da margem e preserva cobertura se não houver margem',()=>{
 const s=p=>salarioMensalEuro({...p,liga:clube.liga}),antes=JSON.stringify(jovens);
 assert.equal(escolher(jovens,clube,undefined).id,'a');
 assert.equal(escolher(jovens,clube,s(jovens[1])).id,'b');
 assert.equal(escolher(jovens,clube,-1).id,'c');
 assert.equal(escolher([],clube,0),undefined);
 assert.equal(promoverJovemBaseV2(escolher(jovens,clube,-1),2030,clube).salario,s(jovens[2]));
 assert.equal(JSON.stringify(jovens),antes);
 assert.equal(escolher([...jovens].reverse(),clube,s(jovens[1])).id,'b');
});

import {potencialNewgenHistoria,potencialNewgenV2} from '../src/treinador/baseFormacaoV2.js';
test('distribuição mantém limites de destaque e excepcional e amplia faixa útil',()=>{
 for(const estrutura of [30,55,95]){
  const f=(estrutura-30)/65,raro=.003+.007*f,destaque=.03+.045*f;
  const gerar=r=>{let i=0;return potencialNewgenHistoria(()=>i++===0?r:0,estrutura);};
  assert.equal(gerar(raro/2),92);
  assert.equal(gerar(raro+destaque/2),82);
  assert.equal(gerar(raro+destaque+1e-7),71);
  assert.equal(gerar(.999),44);
  assert.equal(gerar(raro+destaque+.13+.13*f+.001),71);
  assert.ok(potencialNewgenV2(()=>.5,estrutura)<=99);
 }
});
