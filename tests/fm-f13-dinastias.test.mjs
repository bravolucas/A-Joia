import test from 'node:test';
import assert from 'node:assert/strict';
import {dinastiasF13} from '../src/simulacao/dinastiasF13.js';
const e=(ano,campeao,extra={})=>({ano,nome:'Liga',campeao,...extra});
test('F13.4: dinastia de títulos seguidos e era de domínio sem duplicar',()=>{
 const ed=[e(2020,'A'),e(2021,'A'),e(2022,'A'),e(2023,'B'),e(2030,'C'),e(2031,'D'),e(2032,'C'),e(2033,'C'),e(2034,'E'),e(2035,'C'),e(2030,'X',{nome:'Outra'})];
 const d=dinastiasF13(ed,'Liga');
 assert.deepEqual(d.dinastias,[{clube:'A',inicio:2020,fim:2022,titulos:3}]);
 assert.deepEqual(d.eras,[{clube:'C',inicio:2030,fim:2035,titulos:4}]);
 assert.equal(d.edicoes,10);
});
test('F13.4: lacuna de ano, edição pendente e registro divergente quebram a sequência',()=>{
 const d=dinastiasF13([e(2020,'A'),e(2021,'A'),e(2023,'A'),e(2024,'A'),e(2025,'A',{historicoIncompleto:true}),e(2026,'A'),e(2026,'B'),e(2027,null)],'Liga');
 assert.deepEqual(d.dinastias,[]);assert.deepEqual(d.conflitos,[2026]);assert.equal(d.edicoes,4);
});
