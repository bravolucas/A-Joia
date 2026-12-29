import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dadosMeuClube,jogadoresDoClube} from '../src/jogador/meuClubeSignature.js';
test('projeção do clube atual usa somente registros reais, sem duplicar o próprio atleta',()=>{
 const c={clubeNome:'Santos',mundoId:'me',emprestimo:{destino:'Milan'},mundo:{jogadores:[{id:'a',nome:'A',clubeNome:'Milan',ovr:70},{id:'a',nome:'A',clubeNome:'Milan',ovr:70},{id:'me',nome:'Eu',clubeNome:'Milan'},{id:'b',nome:'B',clubeNome:'Santos'},{id:'c',nome:'C',clubeNome:'Milan',aposentado:true},{id:'d',nome:'D',clubeNome:'Milan',ovr:80}]},universo:{tecnicos:{Milan:{clube:'Milan',nome:'Treinador'}}},temporadas:[{clube:'Santos',ano:2026},{clube:'Milan',ano:2027}]};
 const antes=JSON.stringify(c),d=dadosMeuClube(c);
 assert.equal(d.nome,'Milan');assert.deepEqual(d.elenco.map(p=>p.id),['d','a']);assert.equal(d.tecnico.nome,'Treinador');assert.equal(d.temporadas.length,1);assert.equal(JSON.stringify(c),antes);
});
test('save legado sem mundo não inventa jogadores a partir de camisas',()=>{
 const c={clubeNome:'Santos',camisas:{clubes:{Santos:{elenco:[{nome:'não é atleta'}]}}}};
 assert.deepEqual(jogadoresDoClube(c),[]);assert.equal(dadosMeuClube(c).tecnico,null);
});
