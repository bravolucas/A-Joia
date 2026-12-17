import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarTetoSalarialHistoria,podeAlterarFolhaHistoria} from '../src/treinador/tetoSalarialHistoria.js';
test('dívida desconhecida não financia expansão salarial',()=>{
 const base={meta:100,folha:100,saldo:1000};
 assert.equal(planejarTetoSalarialHistoria({...base,divida:NaN}).margemContingencia,0);
 assert.equal(planejarTetoSalarialHistoria({...base,divida:2000}).margemContingencia,0);
 assert.equal(planejarTetoSalarialHistoria({...base,divida:0}).margemContingencia,15);
 assert.equal(podeAlterarFolhaHistoria(120,115,100),true);
 assert.equal(podeAlterarFolhaHistoria(120,121,100),false);
});
