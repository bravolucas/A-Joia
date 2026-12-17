import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarElencoHistoria} from '../src/treinador/planejamentoElencoHistoria.js';
test('planejamento identifica veterano sem sucessor e contrato a vencer',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'Londrina',ano:2026,formacao:'4-4-2'};
 const elenco=[{id:1,nome:'Veterano',posicao:'ATA',idade:35,ovr:80,contrato:1}];
 const linha=planejarElencoHistoria(t,elenco).necessidades.find(p=>p.posicao==='ATA');
 assert.equal(linha.riscoSucessao,true);
 assert.ok(linha.recomendacoes.includes('avaliar-renovacao'));
 assert.ok(linha.recomendacoes.includes('buscar-base-ou-mercado'));
 assert.ok(linha.recomendacoes.includes('repor-imediatamente'));
});

test('renovações excluem empréstimos e contratos longos',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,clube:'Londrina',ano:2026,formacao:'4-4-2'};
 const elenco=[{id:1,posicao:'ATA',idade:35,ovr:80,contrato:1},{id:2,posicao:'ATA',idade:21,ovr:70,contrato:3},{id:3,posicao:'ZAG',idade:28,ovr:75,contrato:1,emprestimo:{dono:'Outro'}}];
 assert.deepEqual(planejarElencoHistoria(t,elenco).renovacoes.map(p=>p.id),['1']);
});
