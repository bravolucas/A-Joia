import test from 'node:test';
import assert from 'node:assert/strict';
import {pressaoPorPeriodoHistoria} from '../src/simulacao/finalizacoesHistoria.js';
test('pressão por período soma o xG de cada time em blocos de 15 minutos',()=>{
 const jogo={casa:'A',fora:'B',finalizacoes:[{minuto:3,time:'A',xg:.2},{minuto:14,time:'B',xg:.1},{minuto:80,time:'B',xg:.4},{minuto:93,time:'A',xg:.3}]};
 const p=pressaoPorPeriodoHistoria(jogo);
 assert.equal(p.length,7);assert.deepEqual(p.map(b=>b.inicio),[1,16,31,46,61,76,91]);
 assert.equal(p[0].casa,.2);assert.equal(p[0].fora,.1);assert.ok(Math.abs(p[0].partCasa-2/3)<1e-9);
 assert.equal(p[1].partCasa,.5);assert.equal(p[5].partCasa,0);assert.equal(p[6].fim,93);
 assert.equal(pressaoPorPeriodoHistoria({casa:'A',fora:'B'}),null);
 assert.equal(pressaoPorPeriodoHistoria({casa:'A',fora:'B',finalizacoes:[{minuto:50,time:'A',xg:.1}]}).length,6);
});
