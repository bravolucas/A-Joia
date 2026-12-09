import test from 'node:test';
import assert from 'node:assert/strict';
import {atualizarGestaoAnual} from '../src/treinador/mercadoTecnico.js';
const g={versao:1,ano:2026,cadastroUnificado:true,clube:'Clube teste',elenco:[],movimentos:[],comissao:[],financasAno:2070,saldo:100,tetoSalarial:25,orcamentoInicial:100};
test('cadastro unificado História V2 aceita retorno a clube após 45 anos sem duplicar economia já processada',()=>{
 const antes=JSON.stringify(g),n=atualizarGestaoAnual(g,2071,{historiaV2:true});
 assert.equal(n.ano,2071);assert.equal(n.saldo,g.saldo);assert.equal(n.tetoSalarial,g.tetoSalarial);assert.deepEqual(n.movimentos,[]);
 assert.deepEqual(atualizarGestaoAnual(n,2071,{historiaV2:true}),n);assert.equal(JSON.stringify(g),antes);
 assert.throws(()=>atualizarGestaoAnual(g,2071),/Intervalo/);
 assert.throws(()=>atualizarGestaoAnual({...g,cadastroUnificado:false},2071,{historiaV2:true}),/Intervalo/);
 assert.throws(()=>atualizarGestaoAnual(g,2077,{historiaV2:true}),/Intervalo/);
});
