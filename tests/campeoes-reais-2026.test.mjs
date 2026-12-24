import test from 'node:test';
import assert from 'node:assert/strict';
import {galeriaCompeticao} from '../src/historia/competicoesHistoricas.js';
import {galeriaClube} from '../src/historia/historiaFutebol.js';

const campeoes=[
 ['Brasileirão','Flamengo'],['Libertadores','Palmeiras'],
 ['Copa do Brasil','Palmeiras'],['Copa Argentina','Boca Juniors'],
 ['Copa Intercontinental FIFA','PSG']
];
for(const [competicao,clube] of campeoes)test(competicao+' 2026: acervo, ranking, vitrine, sem inventar edição seguinte',()=>{
 const g=galeriaCompeticao({},competicao), t=galeriaClube({},clube).tacas.find(t=>t.nome===competicao);
 assert.deepEqual(g.historicas[0].campeoes,[{clube,quantidade:1}]);
 assert.equal(g.historicas[0].ano,2026);
 assert.equal(g.edicoes.length,0);
 assert.equal(g.ultima.historica,true);
 assert.equal(g.ranking.find(r=>r.clube===clube).inicial,t.inicial);
 assert.ok(t.anosHistoricos.includes(2026));
 assert.ok(!g.historicas.some(e=>e.ano>2026));
});
test('save que já simulou 2026 mantém seu campeão e o resultado real fica separado',()=>{
 const c={temporadas:[{ano:2026,clube:'Corinthians',torneios:[{nome:'Libertadores',campeao:'Corinthians',tipo:'continental'}]}]};
 const antes=structuredClone(c),g=galeriaCompeticao(c,'Libertadores');
 assert.equal(g.edicoes[0].clube,'Corinthians');
 assert.equal(g.historicas[0].campeoes[0].clube,'Palmeiras');
 assert.equal(g.ranking.find(r=>r.clube==='Palmeiras').simulacao,0);
 assert.deepEqual(c,antes);
});
