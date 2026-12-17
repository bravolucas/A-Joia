import test from 'node:test';
import assert from 'node:assert/strict';
import {idEstadioIlustrativoDiamond} from '../src/comum/diamond/estadiosDiamond.js';
test('V08: direção artística por liga, sem atribuir capacidade a clube',()=>{
 assert.equal(idEstadioIlustrativoDiamond('serieC'),'r09-estadio-menor');
 assert.equal(idEstadioIlustrativoDiamond('serieD'),'r09-estadio-menor');
 assert.equal(idEstadioIlustrativoDiamond('brasileirao'),'r10-estadio-grande');
 for(const id of [undefined,null,'liga','serieB','inglaterra2','desconhecida'])assert.equal(idEstadioIlustrativoDiamond(id),null);
});
