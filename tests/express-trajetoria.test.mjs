import test from 'node:test';
import assert from 'node:assert/strict';
import {resumoTrajetoriaExpress} from '../src/jogador/express/trajetoria.js';
test('histórico separa clube e seleção e mantém total sem duplicar',()=>{
 const anos=[{ano:2026,idade:16,clube:'A',jogos:30,gols:12,assist:5,porCompeticao:[{nome:'Liga',jogos:25,gols:10,assist:4},{nome:'Copa do Mundo',jogos:5,gols:2,assist:1}],selecao:{nome:'Copa do Mundo'},titulos:[{tipo:'liga',nome:'Liga'},{tipo:'selecao',nome:'Copa do Mundo'}]},{ano:2027,idade:17,clube:'B',jogos:20,gols:4,assist:3}];
 const r=resumoTrajetoriaExpress(anos);
 assert.equal(r.total.jogos,50);assert.equal(r.total.gols,16);assert.equal(r.total.assist,8);
 assert.equal(r.linhas[0].jogos,25);assert.equal(r.clubes[0].jogos,25);assert.equal(r.clubes[1].jogos,20);
 assert.equal(r.selecao.jogos,5);assert.equal(r.selecao.gols,2);
 assert.equal(r.selecao.titulos.length,1);assert.equal(r.clubes[0].titulos.length,1);
 assert.deepEqual(resumoTrajetoriaExpress(JSON.parse(JSON.stringify(anos))),r);
});
