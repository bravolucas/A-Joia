import test from 'node:test';
import assert from 'node:assert/strict';
import {clubesParaRastreioF8} from '../src/treinador/rastreioElencosVulneraveisF8.js';

test('F8: rastreia déficit de 21 atletas mesmo quando não há clube abaixo de 11',()=>{
 const atuais=[
  {clube:'A',profissionais:21,carenciaPosicional:0},
  {clube:'B',profissionais:26,carenciaPosicional:1},
  {clube:'C',profissionais:26,carenciaPosicional:0},
  {clube:'Humano',profissionais:28,carenciaPosicional:0,controlado:true},
 ];
 const resultado=clubesParaRastreioF8(atuais,[],[]);
 assert.deepEqual([...resultado].sort(),['A','B','Humano']);
 assert.equal(atuais[0].profissionais,21);
});

test('F8: inclui clubes vulneráveis na fotografia anterior para explicar recuperação ou queda',()=>{
 const atuais=[{clube:'A',profissionais:27,carenciaPosicional:0}];
 const anteriores=[{clube:'A',profissionais:10,carenciaPosicional:5},{clube:'D',profissionais:23,carenciaPosicional:1}];
 const congelado=JSON.stringify({atuais,anteriores});
 const resultado=clubesParaRastreioF8(atuais,anteriores,['CSA','Confiança','CSA']);
 assert.deepEqual([...resultado].sort(),['A','CSA','Confiança','D']);
 assert.equal(JSON.stringify({atuais,anteriores}),congelado);
});

test('F8: entradas inválidas ou clubes saudáveis não criam rastreios falsos',()=>{
 const atual=[null,{}, {clube:'',profissionais:2},{clube:'OK',profissionais:22,carenciaPosicional:0}];
 const resultado=clubesParaRastreioF8(atual,null,[]);
 assert.equal(resultado.size,0);
});
