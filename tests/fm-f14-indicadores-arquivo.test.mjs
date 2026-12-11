import test from 'node:test';
import assert from 'node:assert/strict';
import {indicadoresArquivoF14,ordenarArquivoF14,filtrarAmostraArquivoF14} from '../src/treinador/indicadoresArquivoF14.js';
test('F14: taxas usam partidas registradas, preservam zeros e não inventam ausências',()=>{
 const atletas=[{id:'a',nome:'Alfa',posicao:'ATA',jogos:10,gols:5,assist:0},{id:'b',nome:'Beta',posicao:'GOL',jogos:4,gols:0,assist:null,defesas:20},{id:'c',nome:'Caio',posicao:'MC',jogos:0,gols:0,assist:0},{id:'d',nome:'Davi',posicao:'ATA',jogos:2,gols:2,assist:1}];
 const antes=structuredClone(atletas),r=indicadoresArquivoF14(atletas);
 assert.equal(r[0].golsPorJogo,.5);assert.equal(r[0].assistenciasPorJogo,0);assert.equal(r[0].defesasPorJogo,null);
 assert.equal(r[1].defesasPorJogo,5);assert.equal(r[1].participacoes,null);assert.equal(r[2].golsPorJogo,null);
 assert.deepEqual(ordenarArquivoF14(r,'golsPorJogo').map(p=>p.id),['d','a','b','c']);assert.deepEqual(atletas,antes);
 assert.equal(ordenarArquivoF14(r,'defesasPorJogo')[0].id,'b');
});

test('F14: filtro de partidas mantém os dados originais e distingue ausência de zero',()=>{
 const a=[{id:'a',jogos:20},{id:'b',jogos:5},{id:'c',jogos:0},{id:'d',jogos:null}];
 const antes=structuredClone(a);assert.deepEqual(filtrarAmostraArquivoF14(a,10).map(p=>p.id),['a']);assert.deepEqual(filtrarAmostraArquivoF14(a,5).map(p=>p.id),['a','b']);assert.deepEqual(filtrarAmostraArquivoF14(a,0),a);assert.deepEqual(filtrarAmostraArquivoF14(a,99),a);assert.deepEqual(a,antes);
});
