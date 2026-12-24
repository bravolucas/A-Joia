import test from 'node:test';
import assert from 'node:assert/strict';
import {indexarEntidades,buscarNoIndice,normalizarBusca} from '../src/historia/buscaGlobal.js';

const c={mundo:{jogadores:[{id:1,nome:'João Silva',posicao:'ATA',clubeNome:'Santos'},{id:2,nome:'João Silva',posicao:'ZAG',clubeNome:'Grêmio'},{id:3,nome:'Ana Joaquina',posicao:'MC',clubeNome:'Bahia'},{id:9,nome:'Você',voce:true}]},
 universo:{atletas:{a:{id:1,nome:'João Silva'},b:{id:44,nome:'Joãozinho',posicao:'PE',aposentado:true}}}};
const indice=indexarEntidades(c,{clubes:['São Paulo','Santos','Santos'],selecoes:['Brasil']});

test('F10.3: índice por ID, sem duplicar arquivo e mundo, sem o próprio atleta',()=>{
 const jog=indice.filter(x=>x.tipo==='jogador');
 assert.deepEqual(jog.map(x=>x.id).sort(),['1','2','3','44']);
 assert.equal(indice.filter(x=>x.tipo==='clube'&&x.nome==='Santos').length,1);
 assert.equal(normalizarBusca('  São PAULO '),'sao paulo');
});
test('F10.3: busca sem acento, homônimos separados e ordem por relevância',()=>{
 const r=buscarNoIndice(indice,'joao');
 assert.deepEqual(r.filter(x=>x.nome==='João Silva').map(x=>x.detalhe).sort(),['ATA · Santos','ZAG · Grêmio']);
 assert.ok(r.some(x=>x.id==='44'&&x.detalhe==='PE · aposentado'));
 assert.equal(buscarNoIndice(indice,'santos')[0].tipo,'clube');
 assert.equal(buscarNoIndice(indice,'sao')[0].nome,'São Paulo');
 assert.deepEqual(buscarNoIndice(indice,'j'),[],'mínimo de 2 letras');
 assert.equal(buscarNoIndice(indice,'a',3).length,0);
 assert.ok(buscarNoIndice(indice,'quina').some(x=>x.nome==='Ana Joaquina'));
 assert.equal(buscarNoIndice(indice,'o',99).length<=20,true);
});
test('F10.3: arquivo separado não é lido nesta tela',()=>{
 const sep=indexarEntidades({universo:{arquivoSeparado:'x'},mundo:{jogadores:[]}},{});
 assert.deepEqual(sep,[]);
});
