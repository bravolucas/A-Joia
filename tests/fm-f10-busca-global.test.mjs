import test from 'node:test';
import assert from 'node:assert/strict';
import {buscaGlobalF10} from '../src/historia/buscaGlobalF10.js';
const c={mundo:{jogadores:[{id:1,nome:'Gabriel Barbosa',posicao:'ATA',clubeNome:'Santos'},{id:2,nome:'João Gabriel',posicao:'MC'},{id:'voce',nome:'Gabriel Usuário',voce:true}]},
 tecnico:{universo:{atletas:{1:{nome:'Gabriel Barbosa'},9:{nome:'Gabriel Antigo',aposentado:true}}}}};
test('F10.3: busca por atletas sem acento, por ID e sem duplicar ativos do arquivo',()=>{
 const antes=JSON.stringify(c),r=buscaGlobalF10(c,'GABRI');
 assert.deepEqual(r.grupos.atletas.map(x=>x.id),['9','1','2']);
 assert.equal(r.grupos.atletas.find(x=>x.id==='1').detalhe,'ATA · Santos');
 assert.equal(JSON.stringify(c),antes);
 assert.equal(buscaGlobalF10(c,'joao').grupos.atletas[0].id,'2');
});
test('F10.3: clubes, seleções e competições; termo curto não busca',()=>{
 assert.equal(buscaGlobalF10(c,'sao paulo').grupos.clubes[0].nome,'São Paulo');
 assert.equal(buscaGlobalF10(c,'brasil').grupos.selecoes[0].nome,'Brasil');
 assert.ok(buscaGlobalF10(c,'libert').grupos.competicoes.some(x=>x.nome==='Libertadores'));
 assert.equal(buscaGlobalF10(c,'g'),null);assert.equal(buscaGlobalF10(null,'ab').grupos.atletas.length,0);
 assert.ok(buscaGlobalF10(c,'a',{}) === null);
});
