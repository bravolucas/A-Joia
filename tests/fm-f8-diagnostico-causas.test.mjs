import test from 'node:test';
import assert from 'node:assert/strict';
import {resumirCausasRastreioF8} from '../src/treinador/diagnosticoCausasRastreioF8.js';
const saida=(id,de,causa,posicao,para=null)=>({id,de,causa,posicao,para});
test('F8: agrega por clube, causa, posição e ano sem mutar o relatório',()=>{
 const relatorio={fotografias:[
  {etapa:'inicio',ano:2025,rastreio:[saida('ignorar','A','transferencia','GOL')]},
  {etapa:'pretemporada',ano:2026,rastreio:[saida(1,'A','transferencia','GOL','B'),saida(1,'A','transferencia','GOL','B'),saida(2,'A','aposentadoria','ZAG','A')]},
  {etapa:'fechamento',ano:2026,rastreio:[saida(3,'B','fim-contrato','MEI'),saida(4,'A','sem-movimento-confirmado','ATA')]}
 ]};
 const antes=JSON.stringify(relatorio),r=resumirCausasRastreioF8(relatorio);
 assert.equal(JSON.stringify(relatorio),antes);
 assert.equal(r.total,4);assert.equal(r.semRegistro,1);
 assert.deepEqual(r.porPosicao,{GOL:1,ZAG:1,MEI:1,ATA:1});
 assert.equal(r.porCausa.transferencia,1);
 assert.equal(r.porCausa.aposentadoria,1);
 assert.equal(r.porCausa['fim-contrato'],1);
 assert.equal(r.porAno['2026'],4);
 assert.deepEqual(r.clubes.map(c=>[c.clube,c.total]),[['A',3],['B',1]]);
});
test('F8: mantém rastreio de mesmo atleta quando há saída real em etapa posterior',()=>{
 const x=saida('id','Clube','transferencia','VOL','Outro');
 const r=resumirCausasRastreioF8({fotografias:[{etapa:'pretemporada',ano:2030,rastreio:[x]},{etapa:'fechamento',ano:2030,rastreio:[x]}]});
 assert.equal(r.total,2);
});
test('F8: ignora entradas inválidas e mantém limites previsíveis',()=>{
 const r=resumirCausasRastreioF8({fotografias:[{etapa:'fechamento',ano:2030,rastreio:[null,{id:null,de:'A'},{id:1,de:''},saida('a','B','registro-ausente','GOL')]}]},{limiteClubes:0});
 assert.equal(r.total,1);assert.equal(r.semRegistro,1);assert.equal(r.clubes.length,0);assert.equal(r.clubesObservados,1);
 assert.equal(resumirCausasRastreioF8(null).total,0);
});
