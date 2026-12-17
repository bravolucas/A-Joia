import test from 'node:test';
import assert from 'node:assert/strict';
import {criarMercadoTecnicosIA,avancarMercadoTecnicosIA,projetarTecnicosMundoV2} from '../src/treinador/mercadoTecnicosIA.js';
import {registrarSelecoesDoAno} from '../src/simulacao/selecoesAtletas.js';
const clubes=[{nome:'A',liga:'franca',forca:80},{nome:'B',liga:'franca',forca:70}];
test('histórico do treinador usa o ocupante da temporada e título real',()=>{
 const m=criarMercadoTecnicosIA({clubes,ano:2030,seed:'arquivo'}),id=m.postos.A.tecnicoId;m.tecnicos[id].idade=74;
 const n=avancarMercadoTecnicosIA({mercado:m,clubes,ano:2030,ranking:{franca:['A','B']},titulosPorClube:{A:['Ligue 1','Coupe de France']}});
 const p=projetarTecnicosMundoV2(n);
 assert.equal(p.temporada.A.id,id);assert.ok(p.temporada.A.aposentado);assert.notEqual(p.tecnicos.A?.id,id);
 assert.deepEqual(p.temporada.A.titulos.map(t=>t.nome),['Ligue 1','Coupe de France']);
 assert.equal(avancarMercadoTecnicosIA({mercado:n,clubes,ano:2030}),n);
});
test('registro nacional usa convocação da temporada, não jogadores do ano seguinte',()=>{
 const p={id:'atleta-antigo',nome:'Atleta',posicao:'ATA',ovr:80,nac:'BRA'};
 const snapshot={selecoes:{BRA:{nome:'Brasil',convocados:[p]},ARG:{nome:'Argentina',convocados:[]}}};
 const a={ano:2030,torneios:[{nome:'Copa do Mundo',tipo:'copaMundo',campeao:'Brasil',fases:[{fase:'Final',jogos:[{casa:'Brasil',fora:'Argentina',golsCasa:1,golsFora:0,vencedor:'Brasil'}]}]}]};
 const r=registrarSelecoesDoAno({},a,[{...p,id:'novo'}],'teste',snapshot);
 assert.equal(r.Brasil.atletas[p.id].jogos,1);assert.equal(r.Brasil.atletas[p.id].gols,1);assert.equal(r.Brasil.atletas[p.id].titulos.length,1);assert.equal(r.Brasil.atletas.novo,undefined);
});
