import test from 'node:test';
import assert from 'node:assert/strict';
import {FUNCOES_HISTORIA,avaliarFuncaoHistoria,compararFuncaoHistoria} from '../src/simulacao/funcoesAtletaHistoria.js';
test('todas as funções retornam notas válidas e atributos relevantes',()=>{
 for(const [id,f] of Object.entries(FUNCOES_HISTORIA))for(const posicao of f.posicoes)for(const ovr of [40,70,99]){
 const p={id:'a',posicao,ovr},antes=JSON.stringify(p),r=avaliarFuncaoHistoria(p,id,posicao);
 assert.ok(r&&r.nota>=0&&r.nota<=100);assert.equal(r.principais.length,Object.keys(f.pesos).length);
 assert.ok(r.principais.every(x=>x.valor>=1&&x.valor<=20));assert.equal(JSON.stringify(p),antes);
 }
});
test('comparação simétrica e familiaridade, sem misturar goleiros e linha',()=>{
 const a={id:1,posicao:'PD',ovr:80,pe:'canhoto'},b={id:2,posicao:'PE',ovr:80,pe:'canhoto'};
 const r=compararFuncaoHistoria(a,b,'pontaInvertido','PD'),s=compararFuncaoHistoria(b,a,'pontaInvertido','PD');
 assert.equal(r.diferenca,-s.diferenca);assert.equal(r.primeiro.penalidade,0);
 assert.ok(r.segundo.penalidade>0&&r.segundo.penalidade<.05);
 assert.equal(avaliarFuncaoHistoria({...b,familiaridadePosicionalHistoria:{PD:100}},'pontaInvertido','PD').penalidade,0);
 assert.equal(avaliarFuncaoHistoria({id:3,posicao:'GOL',ovr:80},'atacante','ATA'),null);
 assert.equal(avaliarFuncaoHistoria(a,'ponta','GOL'),null);
 assert.equal(compararFuncaoHistoria(a,b,'inexistente','PD'),null);
});
