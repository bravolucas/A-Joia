import test from 'node:test';
import assert from 'node:assert/strict';
import {criarCronologiaPartida} from '../src/comum/cronologiaPartida.js';
const jogo={casa:'A',fora:'B',golsCasa:3,golsFora:2,prorrogacao:{golsCasa:1,golsFora:0}};
test('H6 cronologia preserva placares regulamentar e final, com ou sem participação',()=>{
 for(let i=0;i<200;i++)for(const l of [{jogou:false,periodosH6:true},{jogou:true,titular:true,minutos:120,periodosH6:true,eventos:[{tipo:'gol',minuto:110}]}]){
  const c=criarCronologiaPartida(jogo,'A',l,String(i)),reg=c.filter(e=>e.minuto<=90);
  assert.equal(reg.at(-1).golsCasa,2);assert.equal(reg.at(-1).golsFora,2);
  assert.equal(c.at(-1).golsCasa,3);assert.equal(c.at(-1).golsFora,2);
  assert.equal(c.filter(e=>e.minuto>90&&e.tipo==='gol').length,1);
 }
});
test('H6 cronologia rejeita contribuição excedente na prorrogação',()=>{
 assert.equal(criarCronologiaPartida(jogo,'A',{jogou:true,titular:true,minutos:120,periodosH6:true,eventos:[{tipo:'gol',minuto:100},{tipo:'assistencia',minuto:110}]},'x'),null);
});
