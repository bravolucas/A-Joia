import test from 'node:test';
import assert from 'node:assert/strict';
import {podeVenderPosicionalmenteF8} from '../src/treinador/protecoesMercadoF8.js';
test('F8: limites de venda voluntária preservam clube humano e posições carentes',()=>{
 const ocupacao=new Map([['A',21],['B',22],['C',11],['D',12],['H',30]]);
 assert.equal(podeVenderPosicionalmenteF8('A',ocupacao,'H',false),false);
 assert.equal(podeVenderPosicionalmenteF8('A',ocupacao,'H',true),true);
 assert.equal(podeVenderPosicionalmenteF8('B',ocupacao,'H',false),true);
 assert.equal(podeVenderPosicionalmenteF8('C',ocupacao,'H',true),false);
 assert.equal(podeVenderPosicionalmenteF8('D',ocupacao,'H',false),false);
 assert.equal(podeVenderPosicionalmenteF8('D',ocupacao,'H',true),true);
 assert.equal(podeVenderPosicionalmenteF8('H',ocupacao,'H',true),false);
 assert.equal(podeVenderPosicionalmenteF8('ausente',ocupacao,'H',true),false);
 assert.equal(podeVenderPosicionalmenteF8(null,ocupacao,'H',false),true);
 assert.equal(ocupacao.get('A'),21);
});
