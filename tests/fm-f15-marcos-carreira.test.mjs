import test from 'node:test';
import assert from 'node:assert/strict';
import {marcosCarreiraF15} from '../src/treinador/marcosCarreiraF15.js';
test('F15: marcos de campanhas reais, deduplicação e dados incompletos',()=>{
 const t={modalidade:'historia',motorTecnicoVersao:2,temporadas:[{ano:2025,clube:'A',vitorias:15,empates:5,derrotas:10},{ano:2026,clube:'B',jogos:20,vitorias:12},{ano:2026,clube:'B',jogos:20,vitorias:14},{ano:2027,clube:'C',vitorias:80,jogos:100,avaliacaoDiretoria:{pendente:true}},{ano:2028,clube:'D',vitorias:90}]};
 const antes=structuredClone(t),r=marcosCarreiraF15(t);
 assert.equal(r.campanhas,3);assert.equal(r.comResultados,2);
 assert.equal(r.maisVitorias.clube,'A');assert.equal(r.maiorTaxaVitorias.clube,'B');assert.equal(r.maiorTaxaVitorias.aproveitamentoVitorias,.7);
 assert.deepEqual(t,antes);assert.equal(marcosCarreiraF15({...t,modalidade:'express'}),null);
});
