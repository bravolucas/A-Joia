import test from 'node:test';
import assert from 'node:assert/strict';
import {VISOES_MERCADO_F8,filtrosVisaoMercadoF8,selecionarVisaoMercadoF8} from '../src/treinador/visoesMercadoF8.js';
const linhas=[{id:'1',clube:null,contrato:0,observado:true},{id:'2',clube:null,contrato:1},{id:'3',clube:'A',contrato:1},{id:'4',clube:'A',contrato:1,emprestado:true},{id:'5',clube:'B',contrato:3,observado:true},{id:'6',clube:null,contrato:null}];
test('F8 atalhos não ativam filtros contraditórios',()=>{
 assert.equal(new Set(VISOES_MERCADO_F8.map(v=>v.id)).size,5);
 for(const v of VISOES_MERCADO_F8)assert.ok(Object.values(filtrosVisaoMercadoF8(v.id)).filter(Boolean).length<=1);
 assert.equal(filtrosVisaoMercadoF8('emprestimos').somenteEmprestaveis,true);
 assert.equal(filtrosVisaoMercadoF8('livres').somenteLivres,true);
 assert.equal(filtrosVisaoMercadoF8('observados').apenasObservados,true);
});
test('F8 separa livres confirmados, vencimentos e observados sem expor OVR',()=>{
 const antes=JSON.stringify(linhas);
 assert.deepEqual(selecionarVisaoMercadoF8(linhas,'livres').map(x=>x.id),['1']);
 assert.deepEqual(selecionarVisaoMercadoF8(linhas,'vencimentos').map(x=>x.id),['3']);
 assert.deepEqual(selecionarVisaoMercadoF8(linhas,'observados').map(x=>x.id),['1','5']);
 assert.deepEqual(selecionarVisaoMercadoF8(linhas,'todos'),linhas);assert.equal(JSON.stringify(linhas),antes);
});
