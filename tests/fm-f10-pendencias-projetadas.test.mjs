import test from 'node:test';
import assert from 'node:assert/strict';
import {pendenciasPortalF10} from '../src/treinador/portalCarreiraF10.js';
const tecnico=(garantidos)=>({modalidade:'historia',motorTecnicoVersao:2,clube:'Santos',tipoEquipe:'clube',ano:2026,fase:'pretemporada',gestao:{clube:'Santos',ano:2026,elenco:Array.from({length:22},(_,id)=>({id,nome:'Atleta '+id,posicao:'MC',contrato:id<garantidos?3:1}))}});
test('portal informa risco de elenco futuro crítico sem modificar carreira',()=>{
 const t=tecnico(8),antes=structuredClone(t);
 const item=pendenciasPortalF10(t).find(p=>p.id==='elenco-projetado');
 assert.equal(item?.area,'transferencias');assert.equal(item?.prioridade,2);assert.match(item.titulo,/8 profissionais/);
 assert.deepEqual(t,antes);
 assert.ok(!pendenciasPortalF10(tecnico(11)).some(p=>p.id==='elenco-projetado'));
 assert.ok(!pendenciasPortalF10({...t,tipoEquipe:'selecao'}).some(p=>p.id==='elenco-projetado'));
});
