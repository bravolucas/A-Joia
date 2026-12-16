import test from 'node:test';
import assert from 'node:assert/strict';
import {formatarVerbaRapida} from '../src/treinador/pretemporadaRapida.js';
test('F11 valores ausentes de carteira antiga não derrubam a interface',()=>{
 for(const x of [undefined,null,NaN,Infinity,'120'])assert.equal(formatarVerbaRapida(x),'—');
 assert.equal(formatarVerbaRapida(0),'€ 0 mil');assert.equal(formatarVerbaRapida(120),'€ 120 mil');assert.equal(formatarVerbaRapida(1500),'€ 1,5 mi');
});
