import test from 'node:test';
import assert from 'node:assert/strict';
import {auditarEmergenciaAnoHistoria} from '../src/simulacao/auditoriaEmergenciaHistoria.js';
import {compactarJogos} from '../src/simulacao/mundoVivo.js';
test('auditoria distingue placar normal de W.O., equipe reduzida e arquivo sem evidência',()=>{
 const jogos=[
  {casa:'A',fora:'B',golsCasa:0,golsFora:3},
  {casa:'C',fora:'D',golsCasa:0,golsFora:3,sumula:[{titulares:6,woInicialHistoria:true,minutos:[]},{titulares:11,minutos:[]}]},
  {casa:'E',fora:'F',golsCasa:2,golsFora:1,sumula:[{titulares:8,minutos:['e',90]},{titulares:11,minutos:['f',90]}]},
  {casa:'G',fora:'H',golsCasa:0,golsFora:0,sumula:[{titulares:4,woInicialHistoria:true,minutos:[]},{titulares:6,woInicialHistoria:true,minutos:[]}]}
 ];
 const u={edicoes:[{ano:2030,nome:'Liga',jogos:compactarJogos(jogos,{arquivarSumulas:true})},{ano:2029,nome:'Liga',jogos}]};
 const r=auditarEmergenciaAnoHistoria(u,2030);
 assert.equal(r.jogos,4);assert.equal(r.comEvidencia,3);assert.equal(r.semEvidencia,1);assert.equal(r.woInicial,2);assert.equal(r.woBilateral,1);assert.equal(r.equipeReduzida,1);assert.deepEqual(r.porClube,{C:1,G:1,H:1});assert.deepEqual(r.violacoes,[]);
});
test('auditoria denuncia W.O. indevido e minutos fictícios',()=>{
 const jogos=[{casa:'A',fora:'B',golsCasa:0,golsFora:3,sumula:[{titulares:7,woInicialHistoria:true,minutos:['a',90]},null]}];
 const r=auditarEmergenciaAnoHistoria({edicoes:[{ano:2030,nome:'Liga',jogos}]},2030);
 assert.equal(r.violacoes.length,2);
});