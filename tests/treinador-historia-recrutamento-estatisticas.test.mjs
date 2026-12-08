import test from 'node:test';
import assert from 'node:assert/strict';
import {estatisticasDasPartidas} from '../src/simulacao/estatisticasMundo.js';
import {lerHistoricoTemporadas,registrarHistoricoTemporada} from '../src/simulacao/historicoJogadorMundo.js';
test('História agrega atuações de dois clubes sem duplicar totais nem títulos',()=>{
 const p={id:1,nome:'Atleta',clubeNome:'B',liga:'teste',idade:23,ovr:70,posicao:'ATA',carreira:{jogos:10,gols:4,assist:2}};
 const antes={jogadores:[p]},atual={...p,historicoTemporadas:[[1,2030,'B','teste',23,70,70,0,0,0,0]]};
 const ficha={ids:['1'],gols:[['1',null]],goleiro:null};
 const jogos=[{casa:'A',fora:'C',golsCasa:1,golsFora:0,lancesAtletas:[ficha,null]},{casa:'B',fora:'C',golsCasa:1,golsFora:0,lancesAtletas:[ficha,null]}];
 const card={ano:2030,clube:'X',classificacoesMundo:{teste:{jogos}},campeoesCalendarioMundo:[{nome:'teste',clube:'A',ano:2030,tipo:'liga'},{nome:'teste',clube:'C',ano:2030,tipo:'liga'}]};
 const r=estatisticasDasPartidas({temporada:1,jogadores:[atual]},antes,card,'teste',{separarClubesHistoria:true}).jogadores[0];
 assert.equal(r.jogos,2);assert.equal(r.gols,2);assert.equal(r.carreira.jogos,12);assert.equal(r.carreira.gols,6);assert.equal(r.porCompeticao.length,1);
 assert.deepEqual(r.porClubeTemporada,[['A',1,1,0],['B',1,1,0]]);
 assert.equal(r.titulosConquistados.length,1);assert.equal(r.titulosConquistados[0][4],'A');
 const historico=lerHistoricoTemporadas(JSON.parse(JSON.stringify(r)));assert.equal(historico.length,1);assert.equal(historico[0].clubes.length,2);
 const normal=registrarHistoricoTemporada({...r,porClubeTemporada:undefined},{temporada:2,ano:2031,clube:'B'});assert.equal(normal[1].length,11);
});
